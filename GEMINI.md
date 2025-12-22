# 🧠 Gemini AI 분석 기능 연동 가이드 (gemini.md)

## 📱 최근 작업 (2025-12-22)

### ✅ 이사 완료 프로세스 구현 완료

**목표**: 파트너의 이사 완료 처리부터 유저의 잔금 결제까지 전체 흐름 완성

**구현 내용**:
1. **파트너 측**:
   - `sent_quotes_tab.dart`에 `CompletionButton` 추가
   - DEPOSIT_PAID 상태일 때 "이사 완료" 버튼 표시
   - 사진 업로드 및 완료 메시지 입력

2. **유저 측**:
   - `quotes_detail_page.dart`에서 MOVE_COMPLETED 상태 감지
   - 자동으로 `MoveCompletionPage`로 이동
   - 실제 견적 금액 표시 (하드코딩 제거)
   - 잔금 결제 후 중복 결제 방지
   - 결제 완료 후 목록으로 이동 + 성공 메시지

**변경 파일**:
- `ssok_app/lib/presentation/pages/partner_mypage/tabs/sent_quotes_tab.dart`
- `ssok_app/lib/presentation/pages/user_mypage/quotes_detail_page.dart`
- `ssok_app/lib/presentation/pages/user_mypage/move_completion_page.dart`

**효과**: 파트너와 유저 간 이사 완료 프로세스가 완전히 연결됨

---

### ✅ 앱 3D 도면 로딩 최적화 - 2D 폴백 UI 구현 완료

**문제**: 앱에서 3D 도면이 "로딩 중..."으로만 표시되고 렌더링되지 않음

**해결책**: 2D 이미지 폴백 UI 구현
1. API에서 썸네일 이미지(`imageUrl`) 가져오기
2. AppBar에 2D/3D 전환 토글 버튼 추가
3. 확대/축소 가능한 2D 이미지 뷰 위젯 구현
4. `_use3DView` 상태에 따른 뷰 전환 로직
5. 3D 로딩 실패 시 자동으로 2D로 전환
6. **네트워크 타임아웃 처리**: `ERR_CONNECTION_TIMED_OUT` 등의 에러 발생 시 자동 2D 전환
7. **UX 개선**: 에러 화면 대신 바로 2D 이미지 표시 + 상단 배너 알림
8. **Base64 이미지 지원**: `data:image/png;base64,...` 형식의 이미지 디코딩 및 표시
9. **네트워크 연결 개선**: Next.js 서버를 `0.0.0.0`에 바인딩, 앱에서 실제 네트워크 IP(`10.100.203.41`) 사용
10. **에러 핸들링 개선**: 사소한 리소스 에러는 무시하고 중요한 에러만 2D로 전환

**변경 파일**: `ssok_app/lib/presentation/pages/webview/layout_3d_view_page.dart`

**효과**: 사용자가 3D 로딩 실패 시에도 2D 이미지로 도면을 확인할 수 있음

---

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
