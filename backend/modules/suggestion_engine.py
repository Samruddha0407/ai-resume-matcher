"""
suggestion_engine.py
--------------------
Suggestion Generator with Q-Learning (Reinforcement Learning).
Uses MongoDB (rl_weights collection) instead of a JSON file.
"""

from typing import List, Dict
from modules.db import get_db

# ─── Learning rate for Q-Learning ────────────────────────────────────────────
ALPHA = 0.1

# ─── Default suggestion pool with initial weights ────────────────────────────
DEFAULT_SUGGESTIONS = [
    {
        "id": "s1",
        "text": "Quantify your achievements — add numbers, percentages or results.",
        "weight": 1.0,
        "skill": None,
    },
    {
        "id": "s2",
        "text": "Use strong action verbs like 'Led', 'Developed', 'Optimized', 'Architected'.",
        "weight": 1.0,
        "skill": None,
    },
    {
        "id": "s3",
        "text": "Tailor your professional summary to exactly match the job description keywords.",
        "weight": 1.0,
        "skill": None,
    },
    {
        "id": "s4",
        "text": "Ensure your resume passes ATS filters — use a clean, single-column layout.",
        "weight": 1.0,
        "skill": None,
    },
    {
        "id": "s5",
        "text": "Include relevant certifications (AWS, Google, Microsoft) to boost credibility.",
        "weight": 1.0,
        "skill": None,
    },
    {
        "id": "s6",
        "text": "Showcase soft skills through concrete project examples, not just bullet points.",
        "weight": 1.0,
        "skill": None,
    },
    {
        "id": "s7",
        "text": "Keep your resume concise — ideally 1–2 pages for early/mid career.",
        "weight": 1.0,
        "skill": None,
    },
    {
        "id": "s8",
        "text": "Proofread carefully — spelling and grammar errors are instant red flags.",
        "weight": 1.0,
        "skill": None,
    },
]

# ─── Skill → Suggestion templates ─────────────────────────────────────────────
SKILL_SUGGESTIONS = {
    "python":            "Learn Python: complete a project on Kaggle or build a REST API with Flask/FastAPI.",
    "javascript":        "Add JavaScript: build a small web app or contribute to an open-source JS project.",
    "react":             "Learn React: build a portfolio site or complete the official React tutorial.",
    "sql":               "Strengthen SQL: practice on LeetCode SQL or earn a SQL certification.",
    "machine learning":  "Add Machine Learning: complete Andrew Ng's ML course on Coursera.",
    "docker":            "Learn Docker: containerize one of your existing projects and publish it.",
    "aws":               "Get AWS Certified: start with AWS Cloud Practitioner (free study materials available).",
    "git":               "Improve Git skills: contribute to open-source GitHub projects.",
    "agile":             "Learn Agile: get Scrum Master certified or join a team using sprints.",
    "node.js":           "Add Node.js: build a REST API or real-time app using Express or Fastify.",
    "typescript":        "Learn TypeScript: convert an existing JavaScript project to TypeScript.",
    "kubernetes":        "Study Kubernetes: complete the CKA certification or deploy a mini cluster.",
    "data science":      "Deepen Data Science skills: complete a Kaggle competition.",
    "nlp":               "Build NLP skills: use HuggingFace Transformers on a text classification project.",
    "deep learning":     "Study Deep Learning: build a neural network with PyTorch or TensorFlow.",
    "figma":             "Learn Figma: redesign an app UI and add it to your portfolio.",
    "communication":     "Improve communication: join Toastmasters or take a public speaking course.",
    "testing":           "Add Testing: write unit and integration tests for one of your existing projects.",
    "ci/cd":             "Learn CI/CD: set up a GitHub Actions pipeline for an existing project.",
    "graphql":           "Learn GraphQL: build a GraphQL API and compare it with your REST experience.",
}


def load_weights() -> List[Dict]:
    """Load Q-weights from MongoDB, or init defaults if collection is empty."""
    db = get_db()
    if db is None:
        return [s.copy() for s in DEFAULT_SUGGESTIONS]
        
    weights_col = db.rl_weights
    
    # Check if collection is empty
    count = weights_col.count_documents({})
    
    if count == 0:
        # Initialize defaults
        weights_col.insert_many([s.copy() for s in DEFAULT_SUGGESTIONS])
    
    docs = list(weights_col.find({}, {"_id": 0}))
    return docs


def apply_q_learning(suggestion_id: str, feedback: str) -> bool:
    """
    Apply Q-Learning update rule based on user feedback.

    Q_new = Q_old + alpha * (reward - Q_old)

    Args:
        suggestion_id: The ID of the suggestion.
        feedback:      'yes' (accepted) or 'no' (rejected).

    Returns:
        True if weight was updated, False if suggestion not found.
    """
    reward = 1.0 if feedback == "yes" else -1.0
    
    db = get_db()
    if db is None:
        return False
        
    weights_col = db.rl_weights
    
    # Check if we need to load/init defaults
    if weights_col.count_documents({}) == 0:
        load_weights()

    s = weights_col.find_one({"id": suggestion_id})
    if not s:
        return False
        
    q_old = s.get("weight", 1.0)
    q_new = q_old + ALPHA * (reward - q_old)
    new_weight = round(max(0.1, min(2.0, q_new)), 4)
    
    weights_col.update_one(
        {"id": suggestion_id},
        {"$set": {"weight": new_weight}}
    )
    
    print(f"[Q-Learning] {suggestion_id}: {q_old:.4f} → {new_weight:.4f} (reward={reward})")
    return True


def generate_suggestions(missing_skills: List[str], top_n: int = 5) -> List[Dict]:
    """
    Generate ranked suggestions based on missing skills + Q-learning weights.

    Strategy:
      1. Create skill-specific suggestions for missing skills (if templates exist).
      2. Fill remaining slots from the general suggestion pool, sorted by weight.

    Args:
        missing_skills: Skills found in JD but absent from resume.
        top_n:          Number of suggestions to return.

    Returns:
        List of suggestion dicts [{id, text, weight}]
    """
    suggestions = []
    used_ids = set()

    # 1. Skill-specific suggestions first
    for skill in missing_skills:
        key = skill.lower()
        if key in SKILL_SUGGESTIONS:
            sid = f"skill_{key.replace(' ', '_')}"
            suggestions.append({
                "id": sid,
                "text": SKILL_SUGGESTIONS[key],
                "weight": 1.5,  # Boost skill-specific ones
            })
            used_ids.add(sid)
        if len(suggestions) >= top_n:
            break

    # 2. Fill with general suggestions sorted by Q-weight
    if len(suggestions) < top_n:
        pool = load_weights()
        pool_sorted = sorted(pool, key=lambda x: x.get("weight", 1.0), reverse=True)
        for s in pool_sorted:
            if len(suggestions) >= top_n:
                break
            if s["id"] not in used_ids:
                suggestions.append({"id": s["id"], "text": s["text"], "weight": s.get("weight", 1.0)})

    return suggestions[:top_n]
