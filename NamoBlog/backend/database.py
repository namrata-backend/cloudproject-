import motor.motor_asyncio
from dotenv import load_dotenv
import os

# Load environment variables from .env file
load_dotenv()

# Read MongoDB URL and DB name from .env
MONGO_URL = os.getenv("MONGO_URL")
DB_NAME = os.getenv("DB_NAME")

# Create async MongoDB client using Motor
# Motor is like pymongo but async — works perfectly with FastAPI
client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URL)

# Select our database
database = client[DB_NAME]

# Collections — like tables in SQL
# We'll use these throughout the app
user_collection = database.get_collection("users")
post_collection = database.get_collection("posts")

