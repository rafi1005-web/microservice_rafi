import os
from flask import Flask, jsonify, request
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure
from dotenv import load_dotenv
import requests

load_dotenv()

app = Flask(__name__)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://review-db:27017/")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "reviewdb")
PRODUCT_SERVICE_URL = os.getenv("PRODUCT_SERVICE_URL", "http://product-service:3000")

try:
    client = MongoClient(MONGO_URI)
    db = client[MONGO_DB_NAME]
    reviews_collection = db["reviews"]
except Exception as e:
    print(f"Error connecting to MongoDB: {e}")

@app.route("/health", methods=["GET"])
def health_check():
    try:
        client.admin.command('ping')
        mongo_status = "healthy"
    except ConnectionFailure:
        mongo_status = "unhealthy"
    
    return jsonify({
        "service": "review-service",
        "status": "running",
        "mongo_db": mongo_status
    }), 200

@app.route("/reviews", methods=["GET"])
def get_reviews():
    reviews = list(reviews_collection.find({}, {"_id": 0}))
    return jsonify(reviews), 200

@app.route("/reviews", methods=["POST"])
def add_review():
    data = request.get_json()
    product_id = data.get("product_id")
    rating = data.get("rating")
    comment = data.get("comment")

    if not product_id or not rating:
        return jsonify({"error": "product_id and rating are required"}), 400

    try:
        response = requests.get(f"{PRODUCT_SERVICE_URL}/products/{product_id}")
        if response.status_code != 200:
            return jsonify({"error": "Product not found in Product Service"}), 404
    except requests.exceptions.RequestException as e:
        return jsonify({"error": f"Could not connect to Product Service: {str(e)}"}), 503

    review_item = {
        "product_id": product_id,
        "rating": rating,
        "comment": comment
    }
    
    reviews_collection.insert_one(review_item)
    return jsonify({"message": "Review added successfully", "review": review_item}), 201

if __name__ == "__main__":
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 3002))
    debug = os.getenv("FLASK_DEBUG", "1") == "1"
    app.run(host=host, port=port, debug=debug)
