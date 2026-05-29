"""
auth.py
-------
User Authentication Module with MongoDB Integration.
"""

import bcrypt
from flask import Blueprint, request, jsonify, session
from modules.db import get_db

auth_bp = Blueprint("auth", __name__)


def hash_password(password: str) -> str:
    """Hash a plain-text password using bcrypt."""
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, hashed: str) -> bool:
    """Verify a plain-text password against a bcrypt hash."""
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))


# ─── Routes ───────────────────────────────────────────────────────────────────

@auth_bp.route("/signup", methods=["POST"])
def signup():
    """
    Register a new user in the candidate_accounts collection.

    Body: { "username": str, "email": str, "password": str }
    Returns: { "message": str } or { "error": str }
    """
    data = request.get_json()
    username = (data.get("username") or "").strip()
    email    = (data.get("email") or "").strip()
    password = data.get("password") or ""

    if not username or not email or not password:
        return jsonify({"error": "Username, email and password are required."}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400

    db = get_db()
    if db is None:
        return jsonify({"error": "Database connection failed."}), 500

    accounts = db.candidate_accounts

    # Check if email or username already exists
    existing_user = accounts.find_one({"$or": [{"email": email}, {"username": username}]})
    
    if existing_user:
        if existing_user.get("email") == email:
            return jsonify({"error": "Email already exists. Please log in."}), 409
        else:
            return jsonify({"error": "Username already taken."}), 409

    # Hash password and insert
    hashed_pw = hash_password(password)
    
    new_user = {
        "username": username,
        "email": email,
        "password": hashed_pw
    }
    
    accounts.insert_one(new_user)

    # Auto-login after signup
    session["user"] = {"username": username, "email": email}
    return jsonify({"message": "Account created successfully!", "username": username}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    """
    Authenticate an existing user from candidate_accounts collection.

    Body: { "username": str, "password": str }
    Returns: { "message": str, "username": str, "email": str } or { "error": str }
    """
    data = request.get_json()
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not username or not password:
        return jsonify({"error": "Username and password are required."}), 400

    db = get_db()
    if db is None:
        return jsonify({"error": "Database connection failed."}), 500

    accounts = db.candidate_accounts
    
    user_doc = accounts.find_one({"username": username})

    if not user_doc:
        return jsonify({"error": "Invalid username or password."}), 401
    
    db_email = user_doc.get("email")
    db_password_hash = user_doc.get("password")

    if not verify_password(password, db_password_hash):
        return jsonify({"error": "Invalid username or password."}), 401

    session["user"] = {"username": username, "email": db_email}
    return jsonify({"message": "Login successful!", "username": username, "email": db_email}), 200


@auth_bp.route("/logout", methods=["POST"])
def logout():
    """Clear the user session."""
    session.pop("user", None)
    return jsonify({"message": "Logged out successfully."}), 200


@auth_bp.route("/me", methods=["GET"])
def me():
    """Return current logged-in user info."""
    user = session.get("user")
    if not user:
        return jsonify({"error": "Not authenticated."}), 401
    return jsonify(user), 200
