import os

from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import PyMongoError

# Load environment variables
load_dotenv()

# MongoDB configuration
MONGO_URI = os.getenv("MONGO_URI")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME")

# Connect to MongoDB
client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=5000,
    tz_aware=True
)

# Select database and collection
db = client[MONGO_DB_NAME]
doctors_collection = db["doctors"]
password_reset_tokens_collection = db["doctor_password_reset_tokens"]


# Test MongoDB connection
def test_mongodb_connection():
    try:
        client.admin.command("ping")
        return True
    except PyMongoError:
        return False