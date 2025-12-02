# config.py
import os
from pydantic_settings import BaseSettings, SettingsConfigDict

# 1. 이 config.py 파일의 절대 경로를 기준으로 BASE_DIR을 설정합니다.
BASE_DIR = os.path.abspath(os.path.dirname(__file__))

# HorizonNet 디렉토리 경로 (BASE_DIR 기준 상대 경로 정의)
HORIZONNET_DIR_REL = "horizonnet" 
HORIZONNET_DIR_ABS = os.path.join(BASE_DIR, HORIZONNET_DIR_REL)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", 
        env_file_encoding='utf-8', 
        extra='ignore' 
    )

    # --- Core Settings ---
    DEBUG: bool
    SECRET_KEY: str 
    INFERENCE_TIMEOUT: int

    # --- API Keys ---
    GEMINI_API_KEY: str 

    # --- MongoDB ---
    MONGO_URI: str 
    MONGO_DB_NAME: str = "ssok_db" 

    # --- 파일 및 경로 설정 (절대 경로로 자동 계산) ---
    UPLOAD_FOLDER: str = os.path.join(BASE_DIR, "static", "uploads")
    OUTPUT_FOLDER: str = os.path.join(BASE_DIR, "static", "output")

    HORIZONNET_INFERENCE_SCRIPT: str = os.path.join(HORIZONNET_DIR_ABS, "inference.py")
    HORIZONNET_MODEL_PATH: str = os.path.join(HORIZONNET_DIR_ABS, "pretrained", "resnet50_rnn__st3d.pth")


# Settings 인스턴스 생성
settings = Settings()

# UPLOAD/OUTPUT 폴더가 없으면 생성 (서버 시작 전에 준비)
os.makedirs(settings.UPLOAD_FOLDER, exist_ok=True)
os.makedirs(settings.OUTPUT_FOLDER, exist_ok=True)