"""
db.py
-----
MongoDB Connection Module for AI Resume Checker.
"""

import os
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError

# --- MongoDB Configuration ---
# You can override these using environment variables if needed
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
DATABASE_NAME = os.getenv("MONGO_DB_NAME", "resume_checker")

# Global variables
client = None
db = None

def init_db():
    """
    Initialize the MongoDB connection.
    """
    global client, db
    try:
        if client is None:
            # We connect to MongoDB. Server selection timeout is 3s for fast failure feedback
            client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=3000)
            
            # This forces a call to the server to check if it's actually running
            client.admin.command('ping')
            
            db = client[DATABASE_NAME]
            print(f"✅ Successfully connected to MongoDB Database: '{DATABASE_NAME}'")
    except (ConnectionFailure, ServerSelectionTimeoutError) as e:
        print(f"❌ Failed to connect to MongoDB: {e}")
    except Exception as ex:
        print(f"❌ Unexpected error while connecting to MongoDB: {ex}")

def get_db():
    """
    Get the MongoDB database instance.
    Initializes the connection if it hasn't been created yet.
    """
    global db
    if db is None:
        init_db()
    return db

# Automatically attempt to connect to MongoDB when the module loads
init_db()
