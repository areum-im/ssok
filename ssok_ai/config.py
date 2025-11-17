import os
BASE_DIR = os.path.abspath(os.path.dirname(__file__))

class Config:
    DEBUG = True
    SECRET_KEY = os.environ.get("SECRET_KEY", "ssok_flask_secret")

    # 디렉토리
    UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")
    OUTPUT_FOLDER = os.path.join(BASE_DIR, "static", "output")

    # HorizonNet
    HORIZONNET_DIR = os.path.join(BASE_DIR, "horizonnet")
    MODEL_PATH = os.path.join(HORIZONNET_DIR, "pretrained", "resnet50_rnn__st3d.pth")
    INFERENCE_SCRIPT = os.path.join(HORIZONNET_DIR, "inference.py")

    # MongoDB
    MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017/ssok_db")

    # 기타
    INFERENCE_TIMEOUT = int(os.environ.get("INFERENCE_TIMEOUT", "300"))
