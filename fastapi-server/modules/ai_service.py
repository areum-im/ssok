# modules/ai_service.py
import os
import json
import math
from typing import Dict, Any, List

# 💡 Gemini SDK 임포트
import google.generativeai as genai

from config import settings
from schemas import *

# Gemini Client 초기화
# 💡 settings.GEMINI_API_KEY를 자동으로 읽어옵니다.
api_key = settings.GEMINI_API_KEY
if api_key and len(api_key) > 10:
    print(f"✅ Gemini API Key 로드 성공: {api_key[:10]}...{api_key[-4:]}")
    genai.configure(api_key=api_key)
else:
    print(f"❌ Gemini API Key 로드 실패! 키 길이: {len(api_key) if api_key else 0}")
    
MODEL = 'gemini-1.5-flash-latest'  # Gemini 1.5 Flash (일일 1,500 요청 무료)



 


# --------------------------------------------------------------------------
# 트럭 용량 상수 정의 (참고: 실제 용량은 적재 효율에 따라 다름)
# --------------------------------------------------------------------------
TRUCK_CAPACITIES = {
    "5톤 트럭": 25.0,  # 25 m³ (가장 큼)
    "2.5톤 트럭": 12.0, # 12 m³
    "1톤 트럭": 5.0    # 5 m³ (가장 작음)
}
# 트럭 종류를 큰 순서대로 정렬 (휴리스틱: 가장 큰 트럭부터 할당)
TRUCK_TYPES_SORTED = sorted(TRUCK_CAPACITIES.items(), key=lambda item: item[1], reverse=True)


# --------------------------------------------------------------------------
# 1. 트럭 적재량 분석 (FastApiClient.analyzeLayout에 대응) - [실제 로직 구현]
# --------------------------------------------------------------------------
def calculate_truck_volume(layout_data: Dict[str, Any], additional_volume: float = 0.0) -> LayoutAnalysisResult:
    """
    3D 레이아웃 데이터를 기반으로 이사 짐의 총 부피와 최적 트럭 조합을 계산합니다.
    (휴리스틱 알고리즘 적용)
    """
    
   # 💡 1단계: additional_volume이 None인 경우 0.0으로 강제 변환
    safe_additional_volume = additional_volume if additional_volume is not None else 0.0
    
    # 2. 짐의 총 부피 계산 (레이아웃 부피 + 추가 부피)
    # total_volume = calculate_total_volume(layout_data) + additional_volume  <-- 이전 코드
    total_volume = calculate_total_volume(layout_data) + safe_additional_volume # <-- 수정된 코드
    
    # 3. 최적 트럭 할당 (휴리스틱 로직)
    estimated_trucks_str = assign_trucks_by_volume(total_volume)
    
    # 4. 결과 반환
    return LayoutAnalysisResult(
        totalVolume=round(total_volume, 2), # 소수점 둘째 자리까지 반올림
        estimatedTrucks=estimated_trucks_str
    )


def calculate_total_volume(layout_data: Dict[str, Any]) -> float:
    """
    가정된 3D 씬 JSON 구조에서 아이템의 부피를 계산합니다.
    'objects', 'children', 'items' 등 다양한 키를 탐색하거나 재귀적으로 찾습니다.
    """
    total_volume = 0.0
    
    # 중첩된 구조 탐색을 위한 헬퍼 함수
    def traverse(node):
        nonlocal total_volume
        if isinstance(node, dict):
            # 1. 현재 노드가 아이템인지 확인 (dims/dimensions 속성 존재 여부)
            dims = node.get('dims') or node.get('dimensions')
            if dims and isinstance(dims, list) and len(dims) == 3:
                count = node.get('count', 1)
                # 치수 단위 확인 (보통 미터 단위로 가정하지만, 너무 크면 mm일 수 있음)
                # 여기서는 미터 단위로 가정 (API 스펙)
                w, h, d = dims[0], dims[1], dims[2]
                
                # 안전장치: 0 이하 값 처리
                if w > 0 and h > 0 and d > 0:
                   item_vol = w * h * d * count
                   total_volume += item_vol
            
            # 2. 하위 노드 탐색 (dict의 모든 value)
            for key, value in node.items():
                if isinstance(value, (dict, list)):
                    traverse(value)
                    
        elif isinstance(node, list):
            # 리스트 내부의 각 항목 탐색
            for item in node:
                traverse(item)

    if layout_data:
        traverse(layout_data)
        
    print(f"[DEBUG] Layout Data Keys: {layout_data.keys() if isinstance(layout_data, dict) else 'Not Dict'}")
    print(f"[DEBUG] Calculated Layout Volume: {total_volume}")

    return total_volume


def assign_trucks_by_volume(total_volume: float) -> str:
    """
    총 부피를 기준으로 가장 효율적인 트럭 조합을 계산하는 탐욕 알고리즘 (Greedy Heuristic).
    """
    if total_volume <= 0.01:
        return "짐 없음"
        
    remaining_volume = total_volume
    truck_counts = {}
    
    # 큰 트럭부터 채우는 그리디 방식으로 할당
    for truck_name, capacity in TRUCK_TYPES_SORTED:
        if remaining_volume >= capacity:
            # 트럭을 채울 수 있는 만큼의 대수를 구함 (내림)
            num_trucks = math.floor(remaining_volume / capacity)
            truck_counts[truck_name] = num_trucks
            remaining_volume -= num_trucks * capacity
            
    # 남아있는 부피를 가장 작은 트럭(1톤)에 할당
    if remaining_volume > 0:
        # 1톤 트럭 (TRUCK_TYPES_SORTED의 마지막 요소)
        smallest_truck_name, smallest_capacity = TRUCK_TYPES_SORTED[-1]
        
        # 남은 부피를 수용하기 위해 필요한 트럭 대수 (올림)
        num_needed = math.ceil(remaining_volume / smallest_capacity)
        
        truck_counts[smallest_truck_name] = truck_counts.get(smallest_truck_name, 0) + num_needed
        # remaining_volume은 모두 할당 완료된 것으로 간주

    # 결과 문자열 포맷팅 (5톤 -> 2.5톤 -> 1톤 순서)
    final_result_parts = []
    for truck_name, _ in TRUCK_TYPES_SORTED:
        if truck_name in truck_counts and truck_counts[truck_name] > 0:
            final_result_parts.append(f"{truck_name} {truck_counts[truck_name]}대")
            
    return ", ".join(final_result_parts) if final_result_parts else "짐이 매우 적음 (컨테이너/차량 불필요)"


# --------------------------------------------------------------------------
# 2. Gemini AI: 난이도 분석 (GeminiClient.analyzeRequest에 대응) - [기존 로직 유지]
# --------------------------------------------------------------------------
def analyze_request_complexity(request_data: ComplexityAnalysisRequest) -> GeminiRequestAnalysisResult:
    """
    이사 요청 정보를 분석하여 난이도 태그와 요약 정보를 생성합니다.
    """
    
    # 가구 목록 정보 포맷팅
    furniture_info = ""
    if request_data.furnitureList:
        furniture_info = "\n6. 가구 목록:\n"
        for idx, furniture in enumerate(request_data.furnitureList, 1):
            f_type = furniture.get('type', '가구')
            dimensions = furniture.get('dimensions', {})
            width = dimensions.get('width', 0)
            depth = dimensions.get('depth', 0)
            height = dimensions.get('height', 0)
            volume = width * depth * height
            memo = furniture.get('memo', '')
            
            furniture_info += f"   {idx}. {f_type} (크기: {width:.1f}m × {depth:.1f}m × {height:.1f}m, 부피: {volume:.2f}m³"
            if memo:
                furniture_info += f", 메모: {memo}"
            furniture_info += ")\n"
    
    # 프롬프트 구성 (Java 코드의 프롬프트를 Python 포맷으로 재현)
    prompt = f"""
    당신은 숙련된 이사 전문가입니다. 고객의 이사 요청 정보를 분석하여 
    1. 이사 난이도 태그 목록 (classifiedTags, 최대 5개)
    2. 기타 요청사항 요약 (summarizedRequests, 50자 이내)
    3. 가구 분석 결과 (furnitureAnalysis)
    4. 전체 난이도 레벨 (difficultyLevel: high/medium/low)
    5. 난이도 점수 (difficultyScore: 0-100)
    다섯 가지 정보를 JSON 형식으로 생성하세요.

    --- 요청 정보 ---
    1. 이사 유형: {request_data.moveType}
    2. 짐량 정보: {request_data.volumeInfo}
    3. 출발지 건물 정보: 층수 {request_data.fromBuildingInfo.floor}, 엘리베이터 {'있음' if request_data.fromBuildingInfo.isElevatorAvailable else '없음'}, 주차 {'가능' if request_data.fromBuildingInfo.isParkingAvailable else '불가'}, 사다리차 {'필요' if request_data.fromBuildingInfo.requiredStairsWork else '불필요'}
    4. 도착지 건물 정보: 층수 {request_data.toBuildingInfo.floor}, 엘리베이터 {'있음' if request_data.toBuildingInfo.isElevatorAvailable else '없음'}, 주차 {'가능' if request_data.toBuildingInfo.isParkingAvailable else '불가'}, 사다리차 {'필요' if request_data.toBuildingInfo.requiredStairsWork else '불필요'}
    5. 기타 요청사항: {request_data.additionalRequests}{furniture_info}

    --- 가구 분석 기준 ---
    - 대형 가구: 부피 1.0m³ 이상이거나 침대, 소파, 장롱, 피아노 등
    - 고가/파손주의품: 피아노, 유리제품, 골동품, 또는 메모에 "주의", "조심", "고가", "fragile" 등 포함
    - 분해조립 필요: 침대, 장롱, 책장, 또는 메모에 "분해", "조립" 포함

    --- 난이도 판단 기준 ---
    - high (상): 엘리베이터 없음, 고층, 대형/고가 가구 많음, 장거리, 사다리차 필요 등 → 점수 70-100
    - medium (중): 일부 어려운 조건 있음, 중간 규모 → 점수 40-69
    - low (하): 일반적인 조건, 소규모 이사 → 점수 0-39

    --- 추천사항 생성 기준 ---
    - 필요한 트럭 크기 (짐량 기준)
    - 권장 작업 인력 수
    - 예상 소요 시간
    - 특별히 주의할 사항 (대형 가구, 고가품, 계단 작업 등)
    최대 4개의 구체적이고 실용적인 추천사항을 생성하세요.

    난이도 태그 예시: [원룸이사], [투룸이사], [아파트이사], [계단작업], [장거리이동], [고가품주의], [대형가구], [급한이사], [분해/조립필요], [엘리베이터없음], [주차협소]
    
    --- 응답 JSON 형식 ---
    {{
      "classifiedTags": ["태그1", "태그2", ...],
      "summarizedRequests": "요청사항 요약 내용",
      "furnitureAnalysis": {{
        "hasLargeFurniture": true/false,
        "hasFragileItems": true/false,
        "needsDisassembly": true/false,
        "details": "가구 분석 상세 설명 (한 줄)"
      }},
      "difficultyLevel": "high" or "medium" or "low",
      "difficultyScore": 85,
      "recommendations": [
        "5톤 트럭 준비 권장",
        "작업 인력 4명 배치 필요",
        "예상 소요 시간 6-8시간",
        "피아노 전문 운반 장비 필수"
      ]
    }}
    """
    
    try:
        model = genai.GenerativeModel(MODEL)
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"} # JSON Mode 사용
        )

        # JSON 응답 파싱 및 Pydantic 모델로 변환
        response_data = json.loads(response.text)
        print(f"✅ Gemini AI 분석 성공: {response_data}")
        return GeminiRequestAnalysisResult(**response_data)

    except Exception as e:
        print(f"❌ Gemini API Error: {type(e).__name__}")
        print(f"   Error Message: {str(e)}")
        import traceback
        traceback.print_exc()
        return GeminiRequestAnalysisResult(classifiedTags=["API 오류"], summarizedRequests="분석 시스템 오류")


# --------------------------------------------------------------------------
# 3. Gemini AI: 가격 적정성 분석 (GeminiClient.analyzePriceAdequacy에 대응) - [기존 로직 유지]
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
        model = genai.GenerativeModel(MODEL)
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return "견적 금액 적정성 분석에 실패했습니다."


# --------------------------------------------------------------------------
# 4. Gemini AI: 슬로건 최적화 (GeminiClient.optimizeSlogan에 대응) - [기존 로직 유지]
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
        model = genai.GenerativeModel(MODEL)
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return "슬로건 최적화에 실패했습니다."