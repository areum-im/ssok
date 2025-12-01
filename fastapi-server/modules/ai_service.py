# modules/ai_service.py
import os
import json
from typing import Dict, Any, List

# 💡 Gemini SDK 임포트
from google import genai
from google.genai.errors import APIError

from config import settings
from schemas import *

# Gemini Client 초기화
# 💡 settings.GEMINI_API_KEY를 자동으로 읽어옵니다.
client = genai.Client(api_key=settings.GEMINI_API_KEY)
MODEL = 'gemini-2.5-flash' 


# --------------------------------------------------------------------------
# 1. 트럭 적재량 분석 (FastApiClient.analyzeLayout에 대응)
# --------------------------------------------------------------------------
def calculate_truck_volume(layout_data: Dict[str, Any]) -> LayoutAnalysisResult:
    """
    3D 레이아웃 데이터를 기반으로 이사 짐의 총 부피와 최적 트럭 조합을 계산합니다.
    (현재는 더미 로직으로 구현되어 있으며, 실제 로직은 여기에 구현되어야 합니다.)
    """
    
    # --- 더미 구현 (로직 미구현 시 충돌 방지용) ---
    print("Executing complex volume calculation based on layout data (Dummy Logic)...")
    
    # JSON 데이터 크기를 기반으로 더미 부피 계산
    data_size_factor = len(json.dumps(layout_data)) / 1000.0
    dummy_volume = 15.5 + (data_size_factor % 5)
    
    if dummy_volume < 12:
        trucks = "1톤 트럭 2대"
    elif dummy_volume < 18:
        trucks = "5톤 트럭 1대"
    else:
        trucks = "5톤 트럭 1대, 1톤 트럭 1대"
        
    return LayoutAnalysisResult(totalVolume=round(dummy_volume, 2), estimatedTrucks=trucks)


# --------------------------------------------------------------------------
# 2. Gemini AI: 난이도 분석 (GeminiClient.analyzeRequest에 대응)
# --------------------------------------------------------------------------
def analyze_request_complexity(request_data: ComplexityAnalysisRequest) -> GeminiRequestAnalysisResult:
    """
    이사 요청 정보를 분석하여 난이도 태그와 요약 정보를 생성합니다.
    """
    
    # 프롬프트 구성 (Java 코드의 프롬프트를 Python 포맷으로 재현)
    prompt = f"""
    당신은 숙련된 이사 전문가입니다. 고객의 이사 요청 정보를 분석하여 
    1. 이사 난이도 태그 목록 (classifiedTags, 최대 3개)
    2. 기타 요청사항 요약 (summarizedRequests, 50자 이내)
    두 가지 정보를 JSON 형식으로 생성하세요.

    --- 요청 정보 ---
    1. 짐량 정보: {request_data.volumeInfo}
    2. 출발지 건물 정보: 층수 {request_data.fromBuildingInfo.floor}, 엘리베이터 {'있음' if request_data.fromBuildingInfo.elevatorAvailable else '없음'}, 유형 {request_data.fromBuildingInfo.buildingType}
    3. 도착지 건물 정보: 층수 {request_data.toBuildingInfo.floor}, 엘리베이터 {'있음' if request_data.toBuildingInfo.elevatorAvailable else '없음'}, 유형 {request_data.toBuildingInfo.buildingType}
    4. 기타 요청사항: {request_data.additionalRequests}

    난이도 태그 예시: [계단작업], [장거리이동], [고가품주의], [대형가구], [급한이사], [분해/조립필요]
    --- 응답 JSON 형식 ---
    {{
      "classifiedTags": ["태그1", "태그2", ...],
      "summarizedRequests": "요청사항 요약 내용"
    }}
    """
    
    try:
        response = client.models.generate_content(
            model=MODEL,
            contents=prompt,
            config={"response_mime_type": "application/json"} # JSON Mode 사용
        )
        
        # JSON 응답 파싱 및 Pydantic 모델로 변환
        response_data = json.loads(response.text)
        return GeminiRequestAnalysisResult(**response_data)
        
    except APIError as e:
        print(f"Gemini API Error: {e}")
        return GeminiRequestAnalysisResult(classifiedTags=["API 오류"], summarizedRequests="분석 시스템 오류")
    except Exception as e:
        print(f"Error during analysis: {e}")
        return GeminiRequestAnalysisResult(classifiedTags=["시스템 오류"], summarizedRequests="요청사항 요약 시스템 오류")


# --------------------------------------------------------------------------
# 3. Gemini AI: 가격 적정성 분석 (GeminiClient.analyzePriceAdequacy에 대응)
# --------------------------------------------------------------------------
def analyze_price_adequacy(request_data: PriceAnalysisRequest) -> str:
    """
    파트너가 제시한 견적 금액의 적정성을 판단하는 코멘트를 생성합니다.
    """
    prompt = f"""
    당신은 숙련된 이사 시장 분석가입니다. 아래 견적 요청 정보와 파트너가 제시한 금액을 바탕으로, 
    고객에게 전달할 '견적 금액 적정성 코멘트'를 50자 이내의 한국어 평문(Plain Text)으로 작성하세요.

    --- 분석 정보 ---
    1. 제시된 견적 금액: {request_data.quotePrice} 원
    2. 총 짐 부피: {request_data.totalVolume} m³
    3. 이동 거리: {request_data.distanceKm} km
    4. 난이도 태그: {', '.join(request_data.classifiedTags)}
    """
    
    try:
        response = client.models.generate_content(
            model=MODEL,
            contents=prompt
        )
        return response.text.strip()
    except APIError as e:
        print(f"Gemini API Error: {e}")
        return "견적 금액 적정성 분석에 실패했습니다."


# --------------------------------------------------------------------------
# 4. Gemini AI: 슬로건 최적화 (GeminiClient.optimizeSlogan에 대응)
# --------------------------------------------------------------------------
def optimize_slogan(request_data: SloganOptimizationRequest) -> str:
    """
    파트너의 슬로건을 개선합니다.
    """
    prompt = f"""
    당신은 숙련된 마케팅 문구 전문가입니다. 아래 파트너의 현재 슬로건과 상세 설명을 바탕으로, 
    새롭고 매력적인 슬로건(20자 이내)을 한국어 평문(Plain Text)으로 하나만 추천해 주세요.
    
    --- 정보 ---
    1. 현재 슬로건: {request_data.originalSlogan}
    2. 파트너 설명: {request_data.description}
    """
    
    try:
        response = client.models.generate_content(
            model=MODEL,
            contents=prompt
        )
        return response.text.strip()
    except APIError as e:
        print(f"Gemini API Error: {e}")
        return "슬로건 최적화에 실패했습니다."