"""
test_db.py
----------
Test file to verify MongoDB connection and collections.
"""

import os
import sys

# Add backend directory to path so modules can be imported
sys.path.insert(0, os.path.dirname(__file__))

from modules.db import get_db

def test_connection():
    print("Testing MongoDB Connection...")
    db = get_db()
    
    if db is not None:
        print("✅ Connection acquired successfully!")
        try:
            # Create a test document to ensure a collection is created
            print("\nInserting sample document into 'test_collection'...")
            result = db.test_collection.insert_one({"test_key": "test_value", "message": "MongoDB is working!"})
            print(f"✅ Document inserted with ID: {result.inserted_id}")
            
            # Print available collections
            print("\nFetching available collections in 'resume_checker':")
            collections = db.list_collection_names()
            if not collections:
                print("⚠️ No collections found.")
            else:
                for col in collections:
                    print(f" - {col}")
                    
            # Clean up the test collection
            db.test_collection.drop()
            print("\n🧹 Cleaned up 'test_collection'.")
            
        except Exception as e:
            print(f"❌ MongoDB Error during query: {e}")
    else:
        print("❌ Failed to get a database connection.")

if __name__ == "__main__":
    test_connection()
