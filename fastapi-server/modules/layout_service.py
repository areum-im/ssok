# modules/layout_service.py
import os
import json
import base64
import subprocess
from datetime import datetime
from io import BytesIO
from typing import Optional, Dict, Any

from PIL import Image
from bson import ObjectId
from pymongo import MongoClient
from subprocess import CalledProcessError
import shutil # 파일 복사/이동을 위해 추가

# config.py와 settings.py를 임포트
from config import settings

# MongoDB setup (전역 클라이언트)
# 💡 서버 시작 시 한 번 초기화됩니다.
mongo_client = MongoClient(settings.MONGO_URI)
db = mongo_client.get_database(settings.MONGO_DB_NAME)
layouts_col = db["layouts"]

ALLOWED = {"jpg", "jpeg", "png"}


def allowed_file(filename: str) -> bool:
    """허용된 파일 확장자인지 확인합니다."""
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED


def encode_thumbnail(img_path: str) -> str:
    """이미지 파일 경로를 받아 JPEG 썸네일을 Base64 문자열로 인코딩합니다."""
    try:
        img = Image.open(img_path)
        img.thumbnail((256, 256))
        buffer = BytesIO()
        img.save(buffer, format="JPEG")
        return "data:image/jpeg;base64," + base64.b64encode(buffer.getvalue()).decode()
    except Exception as e:
        print(f"Error encoding thumbnail: {e}")
        return "" # 썸네일 생성 실패 시 빈 문자열 반환


def run_horizonnet(image_path: str, output_dir: str) -> Optional[str]:
    """HorizonNet 스크립트를 서브프로세스로 실행하고 결과 JSON 파일 경로를 반환합니다."""
    os.makedirs(output_dir, exist_ok=True)

    cmd = [
        "python", settings.HORIZONNET_INFERENCE_SCRIPT,
        "--pth", settings.HORIZONNET_MODEL_PATH,
        "--img_glob", image_path,
        "--output_dir", output_dir,
        "--no_cuda"
    ]

    print(f"Running HorizonNet command: {' '.join(cmd)}")
    
    # 실행 및 에러 처리
    process = subprocess.run(
        cmd, 
        check=False, # CalledProcessError를 직접 발생시키지 않음
        capture_output=True, 
        text=True,
        timeout=settings.INFERENCE_TIMEOUT # 설정된 타임아웃 적용
    )
    
    if process.returncode != 0:
        # 실행 실패 시 예외 발생
        print(f"HorizonNet STDOUT:\n{process.stdout}")
        print(f"HorizonNet STDERR:\n{process.stderr}")
        raise CalledProcessError(
            returncode=process.returncode, 
            cmd=cmd, 
            output=process.stdout, 
            stderr=process.stderr
        )

    # JSON 결과 파일 찾기
    for f in os.listdir(output_dir):
        if f.endswith(".json"):
            return os.path.join(output_dir, f)

    return None


def save_layout_to_db(user_id: str, filename: str, layout_json: Dict[str, Any], thumbnail: str, room_layout_id: Optional[str], description: Optional[str]) -> str:
    """레이아웃 분석 결과를 MongoDB에 저장하고 ObjectId를 문자열로 반환합니다."""
    layout_data_str = json.dumps(layout_json)
    doc = {
        "userId": user_id,
        "name": filename,
        "layoutData": layout_data_str,
        "thumbnailImage": thumbnail,
        "roomLayoutId": room_layout_id,
        "description": description,
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow(),
        "_class": "com.ssok.movequote.ssok.domain.Layout"
    }
    inserted = layouts_col.insert_one(doc)
    return str(inserted.inserted_id)


def get_layout_from_db(layout_id: str) -> Optional[Dict[str, Any]]:
    """MongoDB에서 레이아웃 ID로 문서를 조회하고 JSON 응답 형태로 변환합니다."""
    try:
        doc = layouts_col.find_one({"_id": ObjectId(layout_id)})
    except:
        return None # 유효하지 않은 ID 형식 처리
    
    if doc:
        # JSON 직렬화를 위해 MongoDB ObjectId와 datetime을 문자열로 변환
        doc["id"] = str(doc.pop("_id"))
        for key in ["createdAt", "updatedAt"]:
            if isinstance(doc.get(key), datetime):
                doc[key] = doc[key].isoformat()
        
        # 'layoutData'는 String 형태의 JSON이므로, 클라이언트를 위해 다시 JSON 객체로 변환할 수 있습니다.
        # 여기서는 저장된 문자열 그대로 반환하여 Spring Boot 클라이언트가 처리하도록 합니다.
        return doc
    return None