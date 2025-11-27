# 프로젝트 컨텍스트 및 AI 작업 지침 (SSOK - 이사견적 3D 배치 서비스)

## 1. 프로젝트 환경 및 기술 스택

* **프로젝트명:** SSOK (이사견적 3D 배치 서비스)
* **프론트엔드 스택:** Next.js (TypeScript), React
* **백엔드 스택:** Spring Boot (Java)
* **데이터베이스:** MongoDB
* **백엔드 코드 경로 (수정 시):** `ssok/ssok_back/src/main/java/com/ssok/movequote/ssok/`
* **API 명세:** OpenAPI 3.0.1 스펙을 기반으로 하며, 아래 요약된 엔드포인트와 스키마를 준수해야 합니다.
* **인증:** 모든 API 호출 (로그인/회원가입 제외)은 **JWT Bearer Token**을 `Authorization` 헤더에 포함해야 합니다.

---

## 2. 작업 우선순위 및 목표 (핵심 원칙)

1.  **최우선:** **프론트엔드 (Next.js/TypeScript/React) UI 기능 구현 및 개선**을 가장 먼저 다룹니다.
2.  **작업 흐름:**
    * 새 기능 구현 시, **프론트엔드 컴포넌트, 로직, TypeScript 인터페이스**를 먼저 제안합니다.
    * 백엔드 (Spring Boot) 수정이 필요한 경우에만, 지정된 경로를 참고하여 **완전한 API 연결을 위한 백엔드 코드 수정**을 제안합니다.
3.  **언어 및 스타일:** 프론트엔드 코드는 항상 **TypeScript**와 React Hooks 스타일을 사용해야 합니다.

---

## 3. 주요 API 엔드포인트 요약 및 스키마

Gemini는 이 정보를 바탕으로 TypeScript 인터페이스를 정의하고, API 호출 로직을 작성해야 합니다.

### 3.1. 사용자 및 인증 (`user-controller`)

| 기능 | 경로 | HTTP 메서드 | 요청/응답 스키마 |
| :--- | :--- | :--- | :--- |
| **로그인** | `/api/v1/users/login` | POST | `UserLoginRequest` / `UserLoginResponse` |
| **회원가입** | `/api/v1/users/signup` | POST | `UserSignUpRequest` / `User` |
| **내 프로필** | `/api/v1/users/my` | GET/PUT/DELETE | `User` / `UserUpdateRequest` |
| **프로필 이미지** | `/api/v1/users/my/profile-image` | POST | N/A (Binary) |

### 3.2. 견적 및 레이아웃 (`estimate-request-controller`, `layout-controller`)

| 기능 | 경로 | HTTP 메서드 | 요청/응답 스키마 |
| :--- | :--- | :--- | :--- |
| **견적 요청 생성** | `/api/v1/estimates` | POST | `EstimateRequestSaveRequest` / `EstimateRequestResponse` |
| **내 견적 요청 목록** | `/api/v1/estimates/my` | GET | `Array<EstimateRequestResponse>` |
| **견적 요청 상세** | `/api/v1/estimates/{id}` | GET | `EstimateRequestResponse` |
| **레이아웃 목록** | `/api/v1/layouts` | GET/POST | `Array<LayoutResponse>` / `LayoutSaveRequest` |
| **레이아웃 상세** | `/api/v1/layouts/{id}` | GET/PUT/DELETE | `LayoutResponse` / `LayoutSaveRequest` |

### 3.3. 협력업체 및 포트폴리오 (`vendor-controller`, `partner-controller`)

| 기능 | 경로 | HTTP 메서드 | 요청/응답 스키마 |
| :--- | :--- | :--- | :--- |
| **견적 제출** | `/api/v1/vendors/quotes` | POST | `VendorQuoteSubmitRequest` |
| **포트폴리오 저장** | `/api/v1/vendors/portfolios` | POST | `PortfolioSaveRequest` / `PortfolioResponse` |
| **파트너 목록** | `/api/v1/partners` | GET | `PartnerPageResponse` (쿼리 파라미터 다수) |
| **파트너 상세** | `/api/v1/partners/{vendorId}` | GET | `PartnerDetailResponse` |

### 3.4. 리뷰 관리 (`review-controller`)

| 기능 | 경로 | HTTP 메서드 | 요청/응답 스키마 |
| :--- | :--- | :--- | :--- |
| **리뷰 작성** | `/api/v1/reviews` | POST | `ReviewSaveRequest` / `ReviewResponse` |
| **리뷰 답글** | `/api/v1/reviews/{reviewId}/reply` | POST | `ReviewReplyRequest` / `ReviewResponse` |
| **내 리뷰 목록** | `/api/v1/reviews/my` | GET | `Array<ReviewResponse>` |

---

## 4. 응답 스타일 및 기타 규칙

* **요약 보고:** 모든 코드 생성/수정 작업이 완료되면, **3~5개의 불릿 포인트**로 최종 결과와 변경 사항의 핵심 목적을 요약하여 보고해야 합니다.
* **코드 블록:** 코드를 제안할 때는 반드시 언어 유형(예: `typescript`, `java`)을 명시한 마크다운 코드 블록을 사용합니다.
* **TypeScript 타입 정의:** 새로운 API 호출 기능을 구현할 경우, 요청 및 응답에 필요한 **TypeScript 인터페이스(`interface` 또는 `type`) 정의**를 함께 제공해야 합니다.