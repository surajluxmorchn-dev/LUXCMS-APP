import os

from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import PyMongoError

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://127.0.0.1:27017/")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "patient_auth_db")

client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=5000,
    tz_aware=True,
)

db = client[MONGO_DB_NAME]
nurses_collection = db["nurses"]


def test_mongodb_connection():
    try:
        client.admin.command("ping")
        return True
    except PyMongoError:
        return False
