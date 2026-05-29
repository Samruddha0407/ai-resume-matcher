"""
skill_matcher.py
----------------
Skill Extraction & Comparison Module.

Uses:
  - A predefined skill database (200+ skills)
  - TF-IDF (Term Frequency - Inverse Document Frequency)
  - Cosine Similarity for match percentage

Set operations:
  present_skills = Resume ∩ JD
  missing_skills = JD - Resume
"""

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from modules.preprocessor import preprocess_text

# ─── Comprehensive Skill Database ────────────────────────────────────────────
SKILL_DATABASE = [
    # Programming Languages
    "python", "javascript", "typescript", "java", "c++", "c#", "ruby", "php",
    "swift", "kotlin", "dart", "go", "rust", "scala", "perl", "r", "matlab",
    "haskell", "julia", "elixir", "clojure", "groovy", "lua", "powershell",
    # Web Frontend
    "react", "angular", "vue", "svelte", "next.js", "nuxt.js", "gatsby",
    "html", "css", "sass", "less", "tailwind", "bootstrap", "material ui",
    "redux", "mobx", "zustand", "webpack", "vite", "parcel", "babel",
    # Web Backend
    "node.js", "express", "flask", "django", "fastapi", "spring boot",
    "asp.net", "laravel", "rails", "nestjs", "koa", "hapi",
    # Databases
    "sql", "mysql", "postgresql", "sqlite", "oracle", "mssql",
    "mongodb", "firebase", "dynamodb", "cassandra", "redis", "elasticsearch",
    "neo4j", "couchdb", "influxdb",
    # DevOps & Cloud
    "aws", "azure", "gcp", "google cloud", "heroku", "vercel", "netlify",
    "docker", "kubernetes", "jenkins", "github actions", "gitlab ci",
    "terraform", "ansible", "puppet", "chef", "nginx", "apache",
    # Data Science & ML
    "machine learning", "deep learning", "nlp", "natural language processing",
    "computer vision", "data science", "data analysis", "data engineering",
    "tensorflow", "pytorch", "keras", "scikit-learn", "xgboost", "lightgbm",
    "pandas", "numpy", "matplotlib", "seaborn", "plotly", "opencv",
    "feature engineering", "model deployment", "mlflow",
    # Version Control
    "git", "github", "gitlab", "bitbucket", "svn",
    # Project Management
    "agile", "scrum", "kanban", "jira", "confluence", "trello", "asana",
    "project management", "product management", "roadmapping",
    # Testing
    "unit testing", "integration testing", "e2e testing", "tdd", "bdd",
    "jest", "mocha", "pytest", "selenium", "cypress", "playwright",
    # Design
    "ui/ux", "figma", "adobe xd", "photoshop", "illustrator", "sketch",
    "canva", "user research", "wireframing", "prototyping",
    # Soft Skills
    "communication", "teamwork", "leadership", "problem solving", "mentoring",
    "critical thinking", "time management", "adaptability", "creativity",
    "collaboration", "presentation", "public speaking",
    # Security
    "cybersecurity", "penetration testing", "owasp", "ssl", "oauth", "jwt",
    # Mobile
    "android", "ios", "react native", "flutter", "xamarin",
    # Blockchain
    "blockchain", "ethereum", "solidity", "web3",
    # Other
    "rest api", "graphql", "microservices", "serverless", "linux",
    "shell scripting", "ci/cd", "devops", "sre", "monitoring",
    "object oriented programming", "functional programming",
    "system design", "api design", "database design",
]


def extract_skills(text: str) -> list:
    """
    Extract skills from text by matching against the predefined database.

    Args:
        text: Raw or preprocessed text.

    Returns:
        List of skills found in the text.
    """
    if not text:
        return []

    text_lower = text.lower()
    found = []
    for skill in SKILL_DATABASE:
        # Build a safe pattern — handle special chars in skill names
        import re
        escaped = re.escape(skill)
        # Word boundary at start/end if skill starts/ends with word char
        sb = r"\b" if re.match(r"\w", skill) else ""
        eb = r"\b" if re.search(r"\w$", skill) else ""
        pattern = f"{sb}{escaped}{eb}"
        if re.search(pattern, text_lower):
            found.append(skill)
    return found


def calculate_match(resume_text: str, jd_text: str) -> dict:
    """
    Calculate match percentage and skill analysis between resume and JD.

    Steps:
      1. Preprocess both texts.
      2. Compute TF-IDF cosine similarity → match percentage.
      3. Extract skills from both raw texts.
      4. Compute set operations for present/missing skills.

    Args:
        resume_text: Raw resume text.
        jd_text:    Raw job description text.

    Returns:
        dict with keys:
          - match_percentage (int)
          - present_skills   (list)
          - missing_skills   (list)
          - resume_skills    (list)
          - jd_skills        (list)
    """
    # 1. Preprocess
    processed_resume = preprocess_text(resume_text)
    processed_jd = preprocess_text(jd_text)

    # 2. Skill extraction from raw text
    resume_skills = set(extract_skills(resume_text))
    jd_skills = set(extract_skills(jd_text))

    # 3. Set operations
    present_skills = sorted(resume_skills & jd_skills)   # Intersection
    missing_skills = sorted(jd_skills - resume_skills)    # JD - Resume

    # 4. TF-IDF + Cosine Similarity
    match_percentage = 0
    if processed_resume and processed_jd:
        try:
            vectorizer = TfidfVectorizer()
            tfidf_matrix = vectorizer.fit_transform([processed_resume, processed_jd])
            similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
            match_percentage = round(float(similarity) * 100)
        except Exception as e:
            print(f"[SkillMatcher] TF-IDF error: {e}")
            # Fallback if TF-IDF fails (e.g. empty vocabulary)
            if jd_skills:
                match_percentage = round((len(present_skills) / len(jd_skills)) * 100)
            else:
                match_percentage = 0

    return {
        "match_percentage": match_percentage,
        "present_skills": present_skills,
        "missing_skills": missing_skills,
        "resume_skills": sorted(resume_skills),
        "jd_skills": sorted(jd_skills),
    }
