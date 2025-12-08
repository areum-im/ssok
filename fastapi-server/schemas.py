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