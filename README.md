# AI-Powered Resume & Job Match Checker

A full-stack intelligent resume analyzer with NLP, TF-IDF, Cosine Similarity, and Q-Learning feedback.

---

## 🗂️ Project Structure

```
├── backend/                  ← Python Flask API
│   ├── app.py                ← Main Flask app (all API routes)
│   ├── requirements.txt      ← Python dependencies
│   ├── data/
│   │   └── skill_weights.json  ← Q-Learning weights (auto-created)
│   └── modules/
│       ├── auth.py           ← Login / Signup / Session
│       ├── text_extractor.py ← PDF & DOCX text extraction
│       ├── preprocessor.py   ← NLP pipeline (lemmatize, stopwords…)
│       ├── skill_matcher.py  ← TF-IDF + Cosine Similarity + skills
│       └── suggestion_engine.py ← Q-Learning suggestion ranker
│
├── src/                      ← React + TypeScript frontend
│   ├── pages/
│   │   ├── HomePage.tsx      ← Page 1: Hero, features, CTA
│   │   ├── AuthPage.tsx      ← Page 2: Login / Signup
│   │   ├── UploadPage.tsx    ← Page 3: Resume + JD upload
│   │   ├── ResultsPage.tsx   ← Page 4: Match score + skills
│   │   └── FeedbackPage.tsx  ← Page 5: Q-Learning feedback
│   ├── components/
│   │   ├── Navbar.tsx
│   │   └── SkillBadge.tsx
│   ├── App.tsx               ← Client-side router
│   ├── main.tsx
│   └── index.css             ← Dark-mode design system
│
├── vite.config.ts            ← Vite + proxy to Flask :5000
└── package.json
```

---

## 🚀 Quick Start

### Step 1 — Run the Python Backend

```bash
cd backend

# Create virtual environment (first time only)
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start Flask server
python app.py
# → http://localhost:5000
```

### Step 2 — Run the React Frontend

Open a **new terminal** in the project root:

```bash
# Install Node dependencies (first time only)
npm install

# Start Vite dev server
npm run dev
# → http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## 🔌 API Endpoints

| Method | Endpoint        | Description                          |
|--------|-----------------|--------------------------------------|
| POST   | `/api/signup`   | Register new user                    |
| POST   | `/api/login`    | Login existing user                  |
| POST   | `/api/logout`   | Logout current user                  |
| GET    | `/api/me`       | Get current user info                |
| POST   | `/api/match`    | Analyze resume vs job description    |
| POST   | `/api/feedback` | Submit suggestion feedback (Q-learn) |
| GET    | `/api/health`   | Health check                         |

### Example: `/api/match` response

```json
{
  "match_percentage": 74,
  "present_skills": ["python", "react", "sql", "docker"],
  "missing_skills": ["kubernetes", "aws", "machine learning"],
  "resume_skills": ["python", "react", "sql", "docker", "git"],
  "jd_skills": ["python", "react", "sql", "docker", "kubernetes", "aws", "machine learning"],
  "suggestions": [
    {
      "id": "skill_kubernetes",
      "text": "Study Kubernetes: complete the CKA certification or deploy a mini cluster.",
      "weight": 1.5
    },
    {
      "id": "s1",
      "text": "Quantify your achievements — add numbers, percentages or results.",
      "weight": 1.0
    }
  ]
}
```

---

## 🧠 Algorithms Used

| Module              | Algorithm                          |
|---------------------|------------------------------------|
| Text Preprocessing  | Lowercase → Regex → NLTK Stopwords → WordNet Lemmatizer |
| Feature Extraction  | TF-IDF (scikit-learn)              |
| Similarity          | Cosine Similarity                  |
| Skill Matching      | Set intersection & difference      |
| Suggestions         | Q-Learning: `Q_new = Q_old + α(reward − Q_old)` |

---

## 📦 Python Dependencies

```
flask, flask-cors        ← Web framework + CORS
PyPDF2                   ← PDF text extraction
python-docx              ← DOCX text extraction
nltk                     ← NLP (stopwords, lemmatization)
scikit-learn             ← TF-IDF + cosine similarity
numpy                    ← Numerical ops
bcrypt                   ← Password hashing
```
