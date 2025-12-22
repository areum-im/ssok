# schemas.py
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

# Java DTO: BuildingInfo와 매칭
class BuildingInfo(BaseModel):
    floor: int
    isElevatorAvailable: bool
    isParkingAvailable: bool
    requiredStairsWork: bool

# Java DTO: LayoutAnalysisResult와 매칭 (트럭 적재량 결과)
class LayoutAnalysisResult(BaseModel):
    totalVolume: float
    estimatedTrucks: str

# Java DTO: GeminiRequestAnalysisResult와 매칭 (난이도 분석 결과)
class GeminiRequestAnalysisResult(BaseModel):
    classifiedTags: List[str]
    summarizedRequests: str
    furnitureAnalysis: Optional[Dict[str, Any]] = None  # 가구 분석 결과
    difficultyLevel: Optional[str] = None  # 난이도 레벨: high, medium, low
    difficultyScore: Optional[int] = None  # 난이도 점수: 0-100
    recommendations: Optional[List[str]] = None  # AI 추천사항 (최대 4개)

# -----------------------------------------------------------
# API 요청 모델 (Request Payloads)
# -----------------------------------------------------------

# 1. 트럭 적재량 분석 요청 (analyzeLayout)
class LogisticsAnalysisRequest(BaseModel):
    layoutId: str
    rawLayoutData: Dict[str, Any] # 3D 씬 JSON 데이터
    additionalVolume: Optional[float] = 0.0 # 추가 짐 부피 (박스 등)

# 2. 난이도 분석 요청 (analyzeRequestComplexity)
class ComplexityAnalysisRequest(BaseModel):
    additionalRequests: Optional[str] = ""
    volumeInfo: str
    moveType: str  # 이사 유형 추가
    fromBuildingInfo: BuildingInfo
    toBuildingInfo: BuildingInfo
    furnitureList: Optional[List[Dict[str, Any]]] = []  # 가구 목록 추가

# 3. 가격 적정성 분석 요청 (analyzePriceAdequacy)
class PriceAnalysisRequest(BaseModel):
    quotePrice: int
    totalVolume: float
    distanceKm: float
    classifiedTags: List[str]

# 4. 슬로건 최적화 요청 (optimizeSlogan)
class SloganOptimizationRequest(BaseModel):
    originalSlogan: str
    description: str