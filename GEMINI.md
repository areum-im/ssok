# 🧠 Gemini AI 분석 기능 연동 가이드 (gemini.md)

본 문서는 **Spring Boot 백엔드와 FastAPI AI 서버**를 연동하여  
프론트엔드에 **Gemini AI 기반 지능형 분석 기능**을 제공하기 위한 개발자 가이드입니다.

---

## 1. 🔗 시스템 아키텍처 및 데이터 흐름

Gemini AI 분석 기능은 **Three-Tier Architecture (3계층 구조)** 기반으로 구성됩니다.

### ✅ 전체 구조

```text
[ Frontend (Next.js) ]
        ↓
[ Backend (Spring Boot) ]
        ↓
[ AI Server (FastAPI + Gemini AI) ]

✅ 역할 분담
계층	설명
Frontend	사용자 요청 전송 및 결과 출력
Backend	API 중계, 데이터 가공, 보안
AI Server	Gemini AI 실행 및 분석 처리
✅ 서버별 주요 컴포넌트
서버	책임	주요 파일
FastAPI	AI 로직 처리	ai_service.py, router.py, schemas.py
Spring Boot	프론트엔드 중개	GeminiClient.java, WebClientConfig.java
2. 🧩 DTO / Pydantic 데이터 모델 계약

FastAPI 와 Spring Boot 간의 데이터 구조를 통일해야 합니다.

✅ 주요 모델
모델명	설명	핵심 필드
BuildingInfo	건물 정보	floor, elevatorAvailable, buildingType
LayoutAnalysisResult	물량 분석 결과	totalVolume, estimatedTrucks
GeminiRequestAnalysisResult	난이도 분석	classifiedTags, summarizedRequests
3. 📌 Gemini AI 엔드포인트 연동

모든 AI 기능은 Spring Boot 의 GeminiClient 인터페이스를 통해 호출됩니다.

3.1 📊 견적 요청 난이도 분석
🎯 목적

고객의 요청 내용과 건물 조건을 분석하여
작업 난이도 태그 및 요약 정보를 생성합니다.

✅ API 명세
항목	내용
Path	/api/analyze-request-complexity
Method	POST
Spring Boot	GeminiClient.analyzeRequest()
📥 요청 모델
class ComplexityAnalysisRequest(BaseModel):
    additionalRequests: str
    volumeInfo: str
    fromBuildingInfo: BuildingInfo
    toBuildingInfo: BuildingInfo

📤 응답 모델
class GeminiRequestAnalysisResult(BaseModel):
    classifiedTags: List[str]
    summarizedRequests: str

3.2 💰 견적 금액 적정성 분석
🎯 목적

파트너가 제시한 견적 금액이 합리적인지 분석 코멘트를 생성합니다.

✅ API 명세
항목	내용
Path	/api/analyze-price-adequacy
Method	POST
Spring Boot	GeminiClient.analyzePriceAdequacy()
📥 요청 모델
class PriceAnalysisRequest(BaseModel):
    quotePrice: int
    totalVolume: float
    distanceKm: float
    classifiedTags: List[str]

📤 응답 형식
{ "result": "가격이 합리적입니다." }

3.3 ✍️ 파트너 슬로건 최적화
🎯 목적

슬로건과 설명을 마케팅 문구로 변환합니다.

✅ API 명세
항목	내용
Path	/api/optimize-slogan
Method	POST
Spring Boot	GeminiClient.optimizeSlogan()
📥 요청 모델
class SloganOptimizationRequest(BaseModel):
    originalSlogan: str
    description: str

📤 응답 형식
{ "result": "음직임도 책임감도 최고" }

4. 🏢 공통 데이터 구조
✅ BuildingInfo
class BuildingInfo(BaseModel):
    buildingType: str
    floor: int
    elevatorAvailable: bool
    parkingAccess: bool

✅ 개발 원칙

Gemini AI는 FastAPI 서버에서만 호출

Spring Boot는 통신 허브 역할

프론트엔드에서 AI 직접 호출 금지

DTO 계약은 항상 통일 유지

AI 서버는 Stateless 구조 유지
```
