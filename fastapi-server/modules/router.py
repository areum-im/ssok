# modules/router.py
import shutil
import os
import json
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from fastapi.responses import JSONResponse
from subprocess import CalledProcessError

# 💡 서비스 및 설정, 스키마 임포트
from modules import layout_service, ai_service 
from config import settings
from schemas import *

router = APIRouter()


# --------------------------------------------------------------------------
# A. HorizonNet 및 Layout 엔드포인트
# --------------------------------------------------------------------------

@router.post("/infer-single")
async def infer_single_endpoint(
    # UploadFile 타입으로 파일 데이터 수신
    file: UploadFile = File(...), 
    # Form 타입으로 폼 데이터 수신
    user_id: str = Form(...),
    name: str = Form(...),  # ✅ Spring Boot가 보내는 name 필드 추가
    room_layout_id: Optional[str] = Form(None),
    description: Optional[str] = Form(None)
):
    """
    파노라마 이미지를 받아 HorizonNet을 실행하고, 분석 결과를 MongoDB에 저장합니다.
    """
    print(f"👉 [FastAPI] /infer-single 요청 수신!")
    print(f"   - 파일명: {file.filename}")
    print(f"   - user_id: {user_id}")
    print(f"   - name: {name}")
    print(f"   - room_layout_id: {room_layout_id}")
    print(f"   - description: {description}")
    
    if not layout_service.allowed_file(file.filename):
        raise HTTPException(status_code=400, detail="Invalid file type. Only JPG, JPEG, and PNG are allowed.")

    # 1. 파일 저장
    filename = file.filename
    # 파일명 충돌 방지를 위해 UUID와 파일명을 조합
    save_path = os.path.join(settings.UPLOAD_FOLDER, f"{os.urandom(8).hex()}_{filename}")
    try:
        # 비동기 파일 저장 (파일 스트림을 동기 함수로 복사)
        with open(save_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File save failed: {e}")

    timestamp = datetime.utcnow().strftime("%Y%m%dT%H%M%S%f")
    out_dir = os.path.join(settings.OUTPUT_FOLDER, f"out_{timestamp}")

    # 2. HorizonNet 실행
    try:
        json_path = layout_service.run_horizonnet(save_path, out_dir)
        if not json_path:
            raise HTTPException(status_code=500, detail="Inference failed: No JSON output found.")
    
    except CalledProcessError as e:
        # HorizonNet 실행 실패 시 상세 정보 반환
        error_detail = e.stderr or e.stdout or "Unknown inference failure."
        raise HTTPException(status_code=500, detail=f"HorizonNet inference failed: {error_detail}")
    
    # 3. JSON 읽기 및 썸네일 생성
    with open(json_path, "r", encoding="utf-8") as f:
        layout_json = json.load(f)

    thumbnail = layout_service.encode_thumbnail(save_path)

    # 4. MongoDB 저장
    inserted_id = layout_service.save_layout_to_db(user_id, filename, layout_json, thumbnail, room_layout_id, description)

    # 5. 응답
    return JSONResponse(content={
        "id": inserted_id, 
        "layoutData": json.dumps(layout_json),  # ✅ JSON 객체를 문자열로 변환
        "thumbnailImage": thumbnail
    })


@router.get("/layout/{id}")
async def get_layout_endpoint(id: str):
    """
    레이아웃 ID로 저장된 정보를 조회합니다.
    """
    doc = layout_service.get_layout_from_db(id)
    if not doc:
        raise HTTPException(status_code=404, detail="Layout not found or Invalid ID.")
    return JSONResponse(content=doc)


# --------------------------------------------------------------------------
# B. AI 분석 엔드포인트 (트럭/Gemini 통합)
# --------------------------------------------------------------------------

@router.post("/optimize-logistics", response_model=LayoutAnalysisResult)
async def analyze_layout_endpoint(request: LogisticsAnalysisRequest):
    """
    [FastApiClient.analyzeLayout] 짐 부피를 계산하고 최적 트럭 조합을 반환합니다.
    """
    result = ai_service.calculate_truck_volume(request.rawLayoutData, request.additionalVolume)
    return result


@router.post("/analyze-request-complexity", response_model=GeminiRequestAnalysisResult)
async def analyze_request_complexity_endpoint(request: ComplexityAnalysisRequest):
    """
    [GeminiClient.analyzeRequest] 견적 요청의 난이도 태그와 요약 정보를 생성합니다.
    """
    result = ai_service.analyze_request_complexity(request)
    return result


@router.post("/analyze-price-adequacy")
async def analyze_price_adequacy_endpoint(request: PriceAnalysisRequest):
    """
    [GeminiClient.analyzePriceAdequacy] 견적 금액의 적정성 코멘트를 생성합니다. (Plain Text 응답)
    """
    result_text = ai_service.analyze_price_adequacy(request)
    # Plain Text 응답을 위해 JSONResponse 사용
    return JSONResponse(content={"result": result_text}) 


@router.post("/optimize-slogan")
async def optimize_slogan_endpoint(request: SloganOptimizationRequest):
    """
    [GeminiClient.optimizeSlogan] 파트너의 슬로건을 개선합니다. (Plain Text 응답)
    """
    result_text = ai_service.optimize_slogan(request)
    # Plain Text 응답을 위해 JSONResponse 사용
    return JSONResponse(content={"result": result_text})