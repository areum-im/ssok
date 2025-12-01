# 프로젝트 컨텍스트 및 AI 작업 지침 (SSOK - 이사견적 3D 배치 서비스)

## 언어설정

한국어

## 1. 프로젝트 환경 및 기술 스택

- **프로젝트명:** SSOK (이사견적 3D 배치 서비스)
- **프론트엔드 스택:** Next.js (TypeScript), React, **React Three Fiber (R3F)**
- **백엔드 스택:** Spring Boot (Java), **FastAPI (AI 서버)**
- **데이터베이스:** MongoDB
- **백엔드 코드 경로 (수정 시):** `ssok/ssok_back/src/main/java/com/ssok/movequote/ssok/`
- **API 명세:** OpenAPI 3.0.1 스펙을 기반으로 하며, 아래 요약된 엔드포인트와 스키마를 준수해야 합니다.
- **인증:** 모든 API 호출 (로그인/회원가입 제외)은 **JWT Bearer Token**을 `Authorization` 헤더에 포함해야 합니다.
- **✅ 디자인 시스템 경로:** **`C:\workspace\ssok\src\components\design-system`** (모든 UI 컴포넌트의 유일한 출처. 해당 경로의 컴포넌트만 사용해야 함.)

---

## 2. 작업 우선순위 및 목표 (핵심 원칙)

1.  **최우선:** **프론트엔드 (Next.js/TypeScript/React) UI 기능 구현 및 개선**을 가장 먼저 다룹니다. (특히 Layout Editor).
2.  **작업 흐름:**
    - 새 기능 구현 시, **프론트엔드 컴포넌트, 로직, TypeScript 인터페이스**를 먼저 제안합니다.
    - 백엔드 (Spring Boot) 수정이 필요한 경우에만, 지정된 경로를 참고하여 **완전한 API 연결을 위한 백엔드 코드**를 제안합니다.
3.  **데이터 정확성:** 모든 작업은 BE 도메인 모델(`EstimateRequest.java`, `Layout.java`)에 정의된 **필드명 및 타입**을 정확히 준수해야 합니다.

---

## 3. 핵심 API 엔드포인트 요약 (AI 참조용)

| 기능                   | 경로                         | HTTP 메서드 | 요청/응답 스키마                             |
| :--------------------- | :--------------------------- | :---------- | :------------------------------------------- |
| **견적 요청 생성**     | `/api/v1/estimate`           | POST        | `EstimateRequestSaveRequest`                 |
| **도면 (Layout) 저장** | `/api/v1/layouts`            | POST/PUT    | `LayoutSaveRequest` / `LayoutResponse`       |
| **파트너 견적 제출**   | `/api/v1/vendors/quotes`     | POST        | `VendorQuoteSubmitRequest`                   |
| **포트폴리오 저장**    | `/api/v1/vendors/portfolios` | POST        | `PortfolioSaveRequest` / `PortfolioResponse` |

---

## 4. 💡 AI 핵심 임무 및 LLM Tasks

Gemini는 주로 **텍스트 분석 및 정보 가공**을 통해 견적 요청의 정성적 난이도 정보와 파트너 영업 문구 최적화를 담당합니다.

- **요청사항 분석:** 고객의 `additionalRequests` 텍스트를 분석하여 `EstimateRequest`의 **`summarizedRequests`** 및 **`classifiedTags`** 필드를 채우는 로직 구현 지원.
- **가격 적정성 코멘트:** 최종 견적 (`QuotePrice`)에 대하여 AI 분석 데이터(부피, 거리, 트럭)를 기반으로 **적정성 코멘트**를 생성하는 로직 구현 지원.

---

## 5. 💡 FE 핵심 과제: 통합 Layout Editor (Next.js/R3F) 구현 전략

AI가 프론트엔드 작업을 수행할 때 최우선으로 참조해야 할 **Layout Editor**의 핵심 기술 전략입니다.

### 5.1. 기술 스택 및 상태 관리

- **3D/2D 뷰:** **React Three Fiber (R3F)**와 **Drei**를 사용하여 구현합니다. 2D 뷰는 3D 씬의 카메라를 Orthographic 모드로 설정하여 구현하는 것을 목표로 합니다.
- **상태 관리:** **Zustand**를 사용하여 Layout 데이터를 전역으로 관리합니다. `walls: Wall[]`, `furnitureItems: FurnitureItem[]`가 핵심 상태입니다.
- **UI 컴포넌트:** 모든 2D UI 요소(패널, 버튼 등)는 **지정된 디자인 시스템 경로(`C:\workspace\ssok\src\components\design-system`)**의 컴포넌트만을 사용해야 합니다.
- **동기화:** **2D와 3D 뷰는 동일한 `useLayoutStore` 상태를 구독**하며, 한쪽에서 변경이 발생하면 다른 쪽 뷰에 실시간으로 반영되어야 합니다.

### 5.2. Autosave 로직 (BE 연동)

- **데이터 필드:** FE의 Zustand 상태(Layout JSON)는 BE의 `Layout.java` 도메인의 **`layoutData` (String)** 필드에 저장되는 SOT(Source of Truth)입니다.
- **트리거:** `useLayoutStore`의 핵심 데이터(가구, 벽) 변경 시 **`isDirty`** 플래그를 True로 설정해야 합니다.
- **API 호출:** `isDirty`가 True이고 **5초 디바운스(Debounce)**가 발생하면, `PUT /api/v1/layouts/{id}`를 호출하여 현재 Layout 상태를 직렬화된 JSON 문자열로 전송합니다.

### 5.3. FastAPI 연동을 위한 데이터 준비

- **FastAPI 입력:** 견적 요청 시, BE는 FE에서 받은 **`layoutData` JSON**을 FastAPI 서버로 전달합니다.
- **FE의 책임:** FE는 `furnitureItems` 배열에 포함된 모든 가구의 **정확한 크기 정보 (`dimensions: {w, d, h}`)**가 유효성 검사를 통과하도록 보장해야 합니다. 이 정보는 FastAPI의 **3D Bin Packing 알고리즘** 실행에 필수적입니다.

---

## 🤖 AI 작업 기록 (Agent Log)

**날짜:** 2025.12.01 09:16 KST
**작업 내용:** 사용자의 요청에 따라 `GEMINI.md` 파일의 **"1. 프로젝트 환경 및 기술 스택"** 및 **"5.1. 기술 스택 및 상태 관리"** 섹션에 **디자인 시스템 경로(`C:\workspace\ssok\src\components\design-system`)** 참조 의무를 명시적으로 추가함.

## **권장 조치:** 이 내용을 확인 후, `/docs/agent-log.md` 파일에 복사하여 이력을 남겨주세요.
