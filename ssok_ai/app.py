import os
import json
import base64
import subprocess
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
from PIL import Image
from io import BytesIO

from config import Config

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)

# Ensure folders exist
os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)
os.makedirs(app.config["OUTPUT_FOLDER"], exist_ok=True)

# MongoDB setup
mongo = MongoClient(app.config["MONGO_URI"])
db = mongo.get_database()
layouts_col = db["layouts"]

ALLOWED = {"jpg", "jpeg", "png"}


def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED


def encode_thumbnail(img_path):
    img = Image.open(img_path)
    img.thumbnail((256, 256))
    buffer = BytesIO()
    img.save(buffer, format="JPEG")
    return "data:image/jpeg;base64," + base64.b64encode(buffer.getvalue()).decode()


def run_horizonnet(image_path, output_dir):
    os.makedirs(output_dir, exist_ok=True)

    cmd = [
        "python", app.config["INFERENCE_SCRIPT"],
        "--pth", app.config["MODEL_PATH"],
        "--img_glob", image_path,
        "--output_dir", output_dir,
        "--no_cuda"
    ]

    # 실행
    subprocess.run(cmd, check=True, capture_output=True, text=True)

    # JSON 결과 파일 찾기
    for f in os.listdir(output_dir):
        if f.endswith(".json"):
            return os.path.join(output_dir, f)

    return None


@app.route("/infer_single", methods=["POST"])
def infer_single():
    if "file" not in request.files:
        return jsonify({"error": "no_file"}), 400

    file = request.files["file"]
    if not file or not allowed_file(file.filename):
        return jsonify({"error": "invalid_file"}), 400

    filename = file.filename
    save_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
    file.save(save_path)

    timestamp = datetime.utcnow().strftime("%Y%m%dT%H%M%S%f")
    out_dir = os.path.join(app.config["OUTPUT_FOLDER"], f"out_{timestamp}")

    # HorizonNet 실행
    try:
        json_path = run_horizonnet(save_path, out_dir)
        if not json_path:
            return jsonify({"error": "no_json"}), 500
    except subprocess.CalledProcessError as e:
        return jsonify({"error": "inference_failed", "detail": e.stderr or e.stdout}), 500

    # JSON 읽기
    with open(json_path, "r", encoding="utf-8") as f:
        layout_json = json.load(f)

    layout_data_str = json.dumps(layout_json)
    thumbnail = encode_thumbnail(save_path)

    # MongoDB 저장
    doc = {
    "userId": user_id,
    "name": filename,
    "layoutData": layout_data_str,
    "thumbnailImage": thumbnail,
    "roomLayoutId": room_layout_id,
    "description": "",
    "createdAt": datetime.utcnow(),
    "updatedAt": datetime.utcnow(),
    "_class": "com.ssok.movequote.ssok.domain.Layout"
    }

    inserted = layouts_col.insert_one(doc)

    return jsonify({
        "id": str(inserted.inserted_id),
        "layoutData": layout_json
    })


@app.route("/layout/<id>", methods=["GET"])
def get_layout(id):
    try:
        doc = layouts_col.find_one({"_id": ObjectId(id)})
    except:
        return jsonify({"error": "invalid_id"}), 400

    if not doc:
        return jsonify({"error": "not_found"}), 404

    doc["_id"] = str(doc["_id"])

    for key in ["createdAt", "updatedAt"]:
        if isinstance(doc.get(key), datetime):
            doc[key] = doc[key].isoformat()

    return jsonify(doc)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
