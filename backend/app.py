"""
app.py
------
Main Flask Application — AI-Powered Resume & Job Match Checker
"""

import os
import sys
from datetime import datetime

# Add backend directory to path so modules can be imported
sys.path.insert(0, os.path.dirname(__file__))

from flask import Flask, request, jsonify, session
from flask_cors import CORS

# Import the Authentication Blueprint
from modules.auth import auth_bp
from modules.text_extractor import extract_text
from modules.skill_matcher import calculate_match
from modules.suggestion_engine import generate_suggestions, apply_q_learning
# Importing db initializes the MongoDB connection
from modules.db import get_db

# ─── App Setup ────────────────────────────────────────────────────────────────
app = Flask(__name__)
app.secret_key = "resume-checker-secret-key-change-in-production"
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SESSION_COOKIE_SECURE"] = False  # Set True in HTTPS/production

# Enable CORS for frontend requests
CORS(app, supports_credentials=True, origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"])

# Register Authentication Blueprint
app.register_blueprint(auth_bp, url_prefix="/api")

# ─── Match Endpoint ────────────────────────────────────────────────────────────
@app.route("/api/match", methods=["POST"])
def match():
    resume_file = request.files.get("resume")
    jd_file     = request.files.get("jd_file")
    jd_text_raw = request.form.get("jd_text", "").strip()

    if not resume_file:
        return jsonify({"error": "Resume file is required."}), 400

    resume_bytes    = resume_file.read()
    resume_filename = resume_file.filename or "resume.pdf"
    resume_text     = extract_text(resume_bytes, resume_filename)

    if not resume_text:
        return jsonify({"error": "Could not extract text from resume. Please use PDF, DOCX, or TXT."}), 422

    jd_text = jd_text_raw
    if jd_file:
        jd_bytes    = jd_file.read()
        jd_filename = jd_file.filename or "jd.pdf"
        jd_text     = extract_text(jd_bytes, jd_filename)

    if not jd_text:
        return jsonify({"error": "Job description is required (paste text or upload file)."}), 400

    # Calculate match
    result = calculate_match(resume_text, jd_text)
    suggestions = generate_suggestions(result["missing_skills"], top_n=5)

    # Prepare response data
    response_data = {
        "match_percentage": result["match_percentage"],
        "present_skills":   result["present_skills"],
        "missing_skills":   result["missing_skills"],
        "resume_skills":    result["resume_skills"],
        "jd_skills":        result["jd_skills"],
        "suggestions":      suggestions,
    }

    # Store in MongoDB if connected
    db = get_db()
    if db is not None:
        try:
            # Get current user if logged in
            current_user = session.get("user", {}).get("username", "guest")
            
            # Store Resume
            resume_doc = {
                "username": current_user,
                "file_name": resume_filename,
                "extracted_text": resume_text,
                "uploaded_at": datetime.utcnow()
            }
            resume_insert = db.resumes.insert_one(resume_doc)
            resume_id = resume_insert.inserted_id

            # Store Job Description
            jd_doc = {
                "username": current_user,
                "job_title": "Uploaded JD",
                "jd_text": jd_text,
                "created_at": datetime.utcnow()
            }
            jd_insert = db.job_descriptions.insert_one(jd_doc)
            jd_id = jd_insert.inserted_id

            # Store Match Results
            match_doc = {
                "username": current_user,
                "resume_id": resume_id,
                "jd_id": jd_id,
                "match_percentage": result["match_percentage"],
                "present_skills": result["present_skills"],
                "missing_skills": result["missing_skills"],
                "suggestions": [s["text"] for s in suggestions],
                "created_at": datetime.utcnow()
            }
            db.match_results.insert_one(match_doc)
            
        except Exception as e:
            print(f"[App] Failed to save match results to MongoDB: {e}")

    return jsonify(response_data), 200

# ─── Feedback Endpoint ─────────────────────────────────────────────────────────
@app.route("/api/feedback", methods=["POST"])
def feedback():
    data          = request.get_json()
    suggestion_id = data.get("suggestion_id") or data.get("suggestionId")
    fb            = data.get("feedback")

    if not suggestion_id or fb not in ("yes", "no"):
        return jsonify({"error": "suggestion_id and feedback ('yes' or 'no') are required."}), 400

    # Save user feedback to DB
    db = get_db()
    if db is not None:
        try:
            current_user = session.get("user", {}).get("username", "guest")
            feedback_doc = {
                "username": current_user,
                "suggestion_id": suggestion_id,
                "feedback_type": fb,
                "feedback_date": datetime.utcnow()
            }
            db.feedback.insert_one(feedback_doc)
        except Exception as e:
            print(f"[App] Failed to save feedback to MongoDB: {e}")

    # Update RL weights
    updated = apply_q_learning(suggestion_id, fb)

    return jsonify({
        "success": True,
        "message": f"Feedback recorded. Q-weight {'updated' if updated else 'noted'} for {suggestion_id}.",
    }), 200

# ─── Health Check ─────────────────────────────────────────────────────────────
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "AI Resume Checker API"}), 200

# ─── Start Flask Server ───────────────────────────────────────────────────────
if __name__ == "__main__":
    print("=" * 60)
    print("  AI-Powered Resume & Job Match Checker — Flask API")
    print("  Running on: http://localhost:5000")
    print("=" * 60)
    app.run(host="0.0.0.0", port=5000, debug=True)
