from pymongo import MongoClient

MONGO_URI = "mongodb+srv://sanjana__12:sanjana12@cluster0.onar2ak.mongodb.net/?retryWrites=true&w=majority"

client = MongoClient(MONGO_URI)

db = client["csc_ai_copilot"]

applications_collection = db["applications"]

print("MongoDB connected successfully")