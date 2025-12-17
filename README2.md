# 🏠 SSoK (쏙) - 3D 기반 이사 견적 플랫폼

> **"3D로 짐을 정량화하고 AI 분석으로 가장 합리적인 서비스"**

[![Next.js](https://img.shields.io/badge/Next.js-15.5.6-black?logo=next.js)](https://nextjs.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-brightgreen?logo=springboot)](https://spring.io/projects/spring-boot)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-0.180.0-black?logo=three.js)](https://threejs.org/)

---

## 📋 목차

- [프로젝트 개요](#-프로젝트-개요)
- [핵심 기능](#-핵심-기능)
- [기술 스택](#%EF%B8%8F-기술-스택)
- [시스템 아키텍처](#-시스템-아키텍처)
- [프로젝트 구조](#-프로젝트-구조)
- [주요 페이지 및 기능](#-주요-페이지-및-기능)
- [API 엔드포인트](#-api-엔드포인트)
- [설치 및 실행](#-설치-및-실행)
- [개발 팀](#-개발-팀)

---

## 🎯 프로젝트 개요

### 배경 및 문제 인식

기존 이사 견적 서비스의 주요 문제점:
- 📦 **불명확한 물품 파악**: 전화/텍스트로만 설명하여 정확한 물품 파악 어려움
- 💰 **부정확한 견적**: 현장 방문 전까지 정확한 금액 산정 불가
- ⚖️ **정보 비대칭**: 고객과 업체 간 정보 불일치로 인한 분쟁 발생

### 솔루션

SSoK은 **3D 공간 시각화**와 **AI 기술**을 활용하여 이사 견적 프로세스를 혁신합니다:

1. **3D 배치도 에디터**: 사용자가 직접 가구를 3D로 배치
2. **AI 파노라마 분석**: 사진 한 장으로 공간을 자동으로 3D 변환 (HorizonNet)
3. **2D 도면 자동 생성**: 업체가 한눈에 파악할 수 있는 평면도 PDF 제공
4. **실시간 견적 매칭**: 정확한 정보를 바탕으로 한 투명한 견적 비교

### 개발 기간 및 팀 구성

- **기간**: 2024년 10월 16일 ~ 12월 15일 (8주)
- **팀 구성**: 백엔드 1명, 프론트엔드 3명 (총 4명)

---

## 🚀 핵심 기능

### 1️⃣ 3D 배치도 에디터

**Three.js 기반의 실시간 3D 공간 편집 도구**

- ✅ **드래그 앤 드롭 인터랙션**: 가구를 마우스로 자유롭게 배치
- ✅ **20+ 가구 라이브러리**: 침대, 소파, 책상, 옷장 등 필수 가구 제공
- ✅ **방 템플릿**: 정사각형, 직사각형 등 다양한 방 형태 지원
- ✅ **실제 크기 입력**: 정확한 공간 설계를 위한 실측 크기 입력
- ✅ **GLTF/GLB 모델 로딩**: 고품질 3D 모델 렌더링
- ✅ **객체 조작**: 이동, 회전, 크기 조절, 삭제 기능
- ✅ **저장 및 불러오기**: 배치도를 저장하고 나중에 재사용

**주요 기술:**
- `@react-three/fiber`: React와 Three.js 통합
- `@react-three/drei`: 3D 헬퍼 컴포넌트
- Zustand를 활용한 3D 에디터 상태 관리

**관련 파일:**
- `src/app/editor/new/floorplan/` - 3D 에디터 페이지
- `src/store/editorStore.ts` - 3D 에디터 상태 관리

---

### 2️⃣ AI 파노라마 공간 분석

**HorizonNet 딥러닝 모델을 활용한 자동 공간 분석**

- 🤖 **파노라마 → 3D 변환**: 360도 사진을 3D 공간으로 자동 변환
- 🤖 **FastAPI 서버**: Python 기반 AI 추론 서버 구축
- 🤖 **실시간 처리**: 사진 업로드 즉시 공간 분석 시작
- 🤖 **멀티파트 통신**: Next.js와 FastAPI 간 파일 전송 최적화

**플로우:**
```
사용자 파노라마 업로드
    ↓
Next.js API Route (/api/process-panorama)
    ↓
Spring Boot (/api/v1/layouts/upload)
    ↓
FastAPI (HorizonNet 추론)
    ↓
3D Layout 데이터 반환
```

**주요 기술:**
- `HorizonNet`: 파노라마 이미지에서 공간 구조 추출
- `FastAPI`: Python AI 모델 서빙
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  - `Undici FormData`: Node.js 환경에서 멀티파트 파일 전송

**관련 파일:**
- `src/app/api/process-panorama/route.ts` - Next.js API 라우트
- `src/app/api/panoramaService.ts` - 클라이언트 서비스

---

### 3️⃣ 견적 요청 및 매칭 시스템

**개인 회원과 업체 회원 간의 견적 매칭 플랫폼**

#### 개인 회원 기능:
- 📝 **3D 배치도 기반 견적 요청**: 저장한 배치도를 선택하여 견적 요청
- 📍 **주소 입력**: Daum 우편번호 API 연동 (출발지/도착지)
- 📅 **희망 날짜 선택**: 이사 예정일 지정
- 🏢 **건물 정보**: 엘리베이터 유무, 층수 등 상세 정보
- 💬 **추가 요청사항**: 특이사항 자유 기재

#### 업체 회원 기능:
- 📋 **요청 목록 대시보드**: 받은 견적 요청을 한눈에 확인
- 📄 **2D 도면 PDF 확인**: 자동 생성된 평면도로 물품 파악
- 💵 **견적 제출**: 금액 및 상세 조건 입력
- 🔔 **실시간 알림**: 새로운 견적 요청 즉시 알림

#### 견적 비교 및 선택:
- ⚖️ **정렬 기능**: 최신순, 가격 낮은순
- ⭐ **업체 정보**: 평점, 리뷰, 포트폴리오 확인
- 📞 **연락처 보기**: 선택한 업체와 직접 연락
- ✅ **견적 확정**: 최종 업체 선택

**관련 파일:**
- `src/app/request/page.tsx` - 견적 요청 폼
- `src/app/result/[id]/page.tsx` - 견적 결과 확인
- `src/app/partnerMyPage/` - 업체 대시보드

---

### 4️⃣ 2D 도면 PDF 자동 생성

**3D 배치도를 업체가 이해하기 쉬운 2D 평면도로 변환**

- 📐 **3D → 2D 변환**: Three.js 직교 카메라 활용
- 🖼️ **html2canvas**: 3D 뷰를 캔버스로 캡처
- 📄 **jsPDF**: 전문적인 PDF 문서 생성
- 📏 **정확한 치수 표기**: 실제 크기 정보 포함

**생성 과정:**
```
3D 씬 렌더링
    ↓
직교 카메라 시점 설정
    ↓
html2canvas로 캡처
    ↓
jsPDF로 문서 생성
    ↓
다운로드/저장
```

**관련 파일:**
- `src/app/api/captureService.ts` - 캡처 및 PDF 생성
- `src/app/api/layoutService.ts` - Layout 데이터 처리

---

### 5️⃣ 역할 기반 인증 시스템

**Spring Security + JWT를 활용한 안전한 인증/인가**

#### 회원 유형:
- 👤 **개인 회원 (USER)**: 견적 요청, 배치도 관리
- 🏢 **업체 회원 (VENDOR)**: 견적 제출, 포트폴리오 관리

#### 인증 플로우:
```
1. 로그인 (이메일 + 비밀번호)
    ↓
2. Spring Boot에서 JWT 토큰 발급
    ↓
3. localStorage에 "jwtToken" 저장
    ↓
4. 모든 API 요청 시 Authorization 헤더에 포함
    ↓
5. Spring Security에서 권한 검증
```

#### 주요 기능:
- 🔐 **JWT 토큰**: 무상태(stateless) 인증
- 👥 **역할 기반 권한**: `@AuthenticationPrincipal User user`
- 🔒 **API 보호**: 역할에 따른 엔드포인트 접근 제어
- 🚪 **자동 로그아웃**: 401 응답 시 토큰 제거

**관련 파일:**
- `src/app/api/authConfig.ts` - Axios 인증 설정
- `src/app/api/authService.ts` - 로그인/회원가입 API
- `src/context/AuthContext.tsx` - 인증 상태 관리

---

### 6️⃣ 실시간 알림 시스템 (NEW!)

**업체 회원 전용 견적 요청 알림**

- 🔔 **헤더 알림 벨**: 업체 로그인 시 우측 상단 표시
- 🔴 **읽지 않은 배지**: 새 알림 개수 실시간 표시
- 📱 **드롭다운 목록**: 알림 클릭 시 상세 내용 확인
- 🔄 **폴링 방식**: 30초마다 자동 갱신
- 📍 **페이지 이동**: 알림 클릭 시 관련 페이지로 이동

#### 알림 타입:
- 📬 `NEW_ESTIMATE_REQUEST`: 신규 견적 요청
- 👤 `DESIGNATED_REQUEST`: 파트너 지정 요청
- ✅ `QUOTE_SUCCESS`: 견적 낙찰
- ⭐ `NEW_REVIEW`: 새 리뷰 등록
- 👁️ `PORTFOLIO_VIEW_COUNT`: 포트폴리오 조회수 달성

**관련 파일:**
- `src/app/partnerMyPage/components/notifications/` - 알림 컴포넌트
- `src/store/notificationStore.ts` - Zustand 상태 관리
- `src/app/api/notificationService.ts` - 알림 API

---

### 7️⃣ 리뷰 및 평가 시스템

**서비스 품질 향상을 위한 피드백 시스템**

- ⭐ **별점 평가**: 1~5점 평점
- 💬 **상세 후기**: 텍스트 리뷰 작성
- 💭 **업체 답변**: 리뷰에 대한 업체 답글
- 📊 **평점 집계**: 업체별 평균 평점 및 리뷰 수
- 🔍 **필터링**: 별점별, 답변 여부별 필터

**관련 파일:**
- `src/app/review/` - 리뷰 페이지
- `src/app/api/reviewService.ts` - 리뷰 API

---

### 8️⃣ 포트폴리오 관리

**업체의 실적과 경쟁력을 보여주는 갤러리**

- 🖼️ **이미지 업로드**: 시공 사례 사진 등록
- 📝 **설명 추가**: 프로젝트 상세 설명
- 🗂️ **카테고리**: 이사, 인테리어 등 분류
- 👀 **조회수 트래킹**: 포트폴리오 인기도 측정

**관련 파일:**
- `src/app/partnerMyPage/components/PartnerPortfolio.tsx`

---

## 🛠️ 기술 스택

### Frontend

| 기술 | 버전 | 용도 |
|------|------|------|
| **Next.js** | 15.5.6 | React 프레임워크, SSR/SSG |
| **React** | 19.1.0 | UI 라이브러리 |
| **TypeScript** | 5.x | 타입 안전성 |
| **Three.js** | 0.180.0 | 3D 렌더링 |
| **@react-three/fiber** | 9.4.2 | React Three.js 통합 |
| **@react-three/drei** | 10.7.7 | Three.js 헬퍼 |
| **Zustand** | 5.0.9 | 경량 상태 관리 |
| **Tailwind CSS** | 4.1.14 | 유틸리티 CSS |
| **Framer Motion** | 12.23.25 | 애니메이션 |
| **Axios** | 1.12.2 | HTTP 클라이언트 |
| **html2canvas** | 1.4.1 | DOM → 캔버스 변환 |
| **jsPDF** | 3.0.3 | PDF 생성 |
| **Radix UI** | - | 접근성 높은 UI 컴포넌트 |
| **Lucide React** | 0.552.0 | 아이콘 |

### Backend

| 기술 | 버전 | 용도 |
|------|------|------|
| **Spring Boot** | 3.x | Java 백엔드 프레임워크 |
| **Java** | 17 (LTS) | 서버 언어 |
| **Spring Security** | 6.x | 인증/인가 |
| **JWT** | - | 토큰 기반 인증 |
| **MongoDB** | 6.0/7.0 | NoSQL 데이터베이스 |
| **Spring Data MongoDB** | - | MongoDB ORM |

### AI/ML

| 기술 | 버전 | 용도 |
|------|------|------|
| **FastAPI** | - | Python AI 서버 |
| **HorizonNet** | - | 파노라마 공간 분석 |
| **Python** | 3.x | AI 모델 추론 |

### DevOps & Tools

| 기술 | 용도 |
|------|------|
| **Yarn** | 패키지 관리 |
| **ESLint** | 코드 품질 |
| **Turbopack** | Next.js 빌드 도구 |
| **Git** | 버전 관리 |

---

## 🏗️ 시스템 아키텍처

```
┌─────────────────────────────────────────────────┐
│                   Frontend                       │
│  ┌──────────────────────────────────────────┐   │
│  │        Next.js 15 (TypeScript)           │   │
│  │  - Pages/App Router                      │   │
│  │  - SSR/SSG                               │   │
│  │  - Three.js 3D Editor                    │   │
│  └──────────────────────────────────────────┘   │
└─────────────────┬───────────────────────────────┘
                  │ REST API (Axios + JWT)
                  │
┌─────────────────▼───────────────────────────────┐
│              Spring Boot 3 (Java 17)             │
│  ┌──────────────────────────────────────────┐   │
│  │     Spring Security + JWT Auth           │   │
│  │  - UserController                        │   │
│  │  - LayoutController                      │   │
│  │  - EstimateRequestController             │   │
│  │  - VendorController                      │   │
│  │  - ReviewController                      │   │
│  │  - NotificationController                │   │
│  └──────────────────────────────────────────┘   │
└─────────────────┬───────────┬───────────────────┘
                  │           │
        ┌─────────▼──┐    ┌──▼────────────┐
        │  MongoDB   │    │   FastAPI     │
        │  (NoSQL)   │    │ (HorizonNet)  │
        │            │    │  AI Server    │
        └────────────┘    └───────────────┘
```

### 데이터 플로우

#### 1. 견적 요청 플로우
```
User → 3D 에디터로 배치도 작성
  ↓
Layout 저장 (MongoDB)
  ↓
견적 요청 폼 작성 (주소, 날짜, 조건)
  ↓
EstimateRequest 생성 (Spring Boot)
  ↓
Vendor에게 알림 발송 (Notification)
  ↓
Vendor가 요청 목록에서 확인
  ↓
2D PDF 도면 다운로드
  ↓
견적 제출 (Quote)
  ↓
User가 견적 비교 및 선택
```

#### 2. AI 파노라마 분석 플로우
```
User → 파노라마 이미지 업로드
  ↓
Next.js API Route (/api/process-panorama)
  ↓
Spring Boot (/api/v1/layouts/upload)
  ↓
FastAPI (HorizonNet 추론)
  ↓
3D Layout JSON 반환
  ↓
MongoDB 저장
  ↓
User의 3D 에디터에 자동 로드
```

---

## 📁 프로젝트 구조

```
ssok/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── api/                      # API 서비스 레이어
│   │   │   ├── authConfig.ts         # Axios + JWT 설정
│   │   │   ├── authService.ts        # 인증 API
│   │   │   ├── userService.ts        # 사용자 API
│   │   │   ├── layoutService.ts      # Layout API
│   │   │   ├── panoramaService.ts    # 파노라마 API
│   │   │   ├── requestService.ts     # 견적 요청 API
│   │   │   ├── quoteService.ts       # 견적 API
│   │   │   ├── reviewService.ts      # 리뷰 API
│   │   │   ├── vendorService.ts      # 업체 API
│   │   │   ├── partnerService.ts     # 파트너 API
│   │   │   ├── notificationService.ts # 알림 API
│   │   │   └── process-panorama/
│   │   │       └── route.ts          # 파노라마 처리 API Route
│   │   ├── editor/                   # 3D 에디터
│   │   │   ├── new/floorplan/        # 새 배치도
│   │   │   └── [layoutId]/           # 기존 배치도 편집
│   │   ├── request/                  # 견적 요청
│   │   ├── result/                   # 견적 결과
│   │   │   └── [id]/                 # 견적 상세
│   │   ├── partners/                 # 업체 목록
│   │   ├── partner_detail/[id]/      # 업체 상세
│   │   ├── partnerMyPage/            # 업체 마이페이지
│   │   │   └── components/
│   │   │       ├── PartnerOverview.tsx
│   │   │       ├── PartnerRequests.tsx
│   │   │       ├── PartnerSentQuotes.tsx
│   │   │       ├── PartnerReviews.tsx
│   │   │       ├── PartnerPortfolio.tsx
│   │   │       └── notifications/    # 알림 시스템 (NEW!)
│   │   │           ├── NotificationBell.tsx
│   │   │           ├── NotificationDropdown.tsx
│   │   │           └── NotificationItem.tsx
│   │   ├── userMyPage/               # 개인 마이페이지
│   │   ├── review/                   # 리뷰
│   │   │   ├── [id]/                 # 리뷰 상세/수정
│   │   │   └── write/                # 리뷰 작성
│   │   ├── login/                    # 로그인
│   │   ├── join/                     # 회원가입
│   │   ├── forgot-password/          # 비밀번호 찾기
│   │   ├── find-email/               # 이메일 찾기
│   │   └── page.tsx                  # 메인 페이지
│   ├── components/                   # 공통 컴포넌트
│   │   ├── Header.tsx                # 헤더 (알림 벨 포함)
│   │   ├── Footer.tsx                # 푸터
│   │   ├── Logo.tsx                  # 로고
│   │   ├── design-system/            # 디자인 시스템
│   │   │   ├── SSoKButton.tsx
│   │   │   ├── SSoKCard.tsx
│   │   │   ├── SSoKBadge.tsx
│   │   │   ├── SSoKInput.tsx
│   │   │   ├── SSoKSelect.tsx
│   │   │   └── ...
│   │   ├── ui/                       # Radix UI 래퍼
│   │   └── modals/                   # 모달 컴포넌트
│   ├── context/                      # React Context
│   │   └── AuthContext.tsx           # 인증 상태 관리
│   ├── store/                        # Zustand 스토어
│   │   ├── editorStore.ts            # 3D 에디터 상태
│   │   └── notificationStore.ts      # 알림 상태 (NEW!)
│   ├── types/                        # TypeScript 타입
│   │   ├── index.ts
│   │   ├── partner.ts
│   │   ├── request.ts
│   │   └── notification.ts           # 알림 타입 (NEW!)
│   └── utils/                        # 유틸리티
├── ssok_back/                        # Spring Boot 백엔드
│   └── src/main/java/com/ssok/movequote/ssok/
│       ├── controller/               # REST 컨트롤러
│       │   ├── UserController.java
│       │   ├── LayoutController.java
│       │   ├── EstimateRequestController.java
│       │   ├── VendorController.java
│       │   ├── ReviewController.java
│       │   ├── NotificationController.java
│       │   ├── PartnerController.java
│       │   └── FloorPlanController.java
│       ├── service/                  # 비즈니스 로직
│       ├── repository/               # MongoDB 리포지토리
│       ├── domain/                   # 도메인 모델
│       │   ├── User.java
│       │   ├── Layout.java
│       │   ├── EstimateRequest.java
│       │   ├── Quote.java
│       │   ├── Review.java
│       │   ├── Notification.java
│       │   ├── Partner.java
│       │   └── Portfolio.java
│       ├── dto/                      # 데이터 전송 객체
│       └── config/                   # 설정
│           ├── SecurityConfig.java   # Spring Security
│           └── WebSocketConfig.java
└── package.json
```

---

## 📱 주요 페이지 및 기능

### 1. 메인 페이지 (`/`)
- 서비스 소개 및 주요 기능 안내
- 3단계 이용 가이드
- 파트너 캐러셀
- 고객 후기 섹션

**파일**: `src/app/page.tsx`

---

### 2. 로그인/회원가입 (`/login`, `/join`)
- 이메일 기반 로그인
- 개인/업체 회원 선택
- JWT 토큰 발급 및 저장
- OAuth2 소셜 로그인 지원

**파일**:
- `src/app/login/page.tsx`
- `src/app/join/page.tsx`
- `src/app/api/authService.ts`

---

### 3. 3D 배치도 에디터 (`/editor/new/floorplan`)
- Three.js 기반 3D 씬
- 가구 드래그 앤 드롭
- 방 템플릿 선택
- 저장 및 불러오기

**주요 컴포넌트**:
- `src/app/editor/new/floorplan/page.tsx`
- `src/store/editorStore.ts`

---

### 4. 견적 요청 (`/request`)
- 3D 배치도 선택
- 출발지/도착지 주소 입력 (Daum Postcode API)
- 이사 희망 날짜
- 건물 정보 및 추가 요청사항

**파일**: `src/app/request/page.tsx`

---

### 5. 견적 결과 (`/result/[id]`)
- 받은 견적 목록
- 정렬 (최신순, 가격순)
- 업체 상세 정보
- 견적 선택 및 확정

**파일**: `src/app/result/[id]/page.tsx`

---

### 6. 업체 목록 (`/partners`)
- 필터링 (지역, 서비스 타입)
- 정렬
- 평점 및 리뷰 수 표시

**파일**: `src/app/partners/page.tsx`

---

### 7. 업체 상세 (`/partner_detail/[id]`)
- 업체 소개
- 포트폴리오
- 리뷰 목록
- 연락처 정보

**파일**: `src/app/partner_detail/[id]/page.tsx`

---

### 8. 업체 마이페이지 (`/partnerMyPage`)

**탭 구성**:
- **개요 (Overview)**: 통계 대시보드
- **받은 요청 (Requests)**: 견적 요청 목록
- **보낸 견적 (Sent Quotes)**: 제출한 견적 관리
- **리뷰 (Reviews)**: 받은 리뷰 및 답변
- **포트폴리오 (Portfolio)**: 시공 사례 관리
- **설정 (Settings)**: 업체 정보 수정

**주요 기능**:
- 📊 실시간 통계 (요청 수, 견적 수, 평점)
- 🔔 알림 시스템 (헤더 벨 아이콘)
- 📄 2D 도면 PDF 다운로드
- 💵 견적 제출 폼

**파일**:
- `src/app/partnerMyPage/page.tsx`
- `src/app/partnerMyPage/components/`

---

### 9. 개인 마이페이지 (`/userMyPage`)

**주요 기능**:
- 내 배치도 목록
- 견적 요청 내역
- 즐겨찾기 업체
- 프로필 수정

**파일**: `src/app/userMyPage/page.tsx`

---

### 10. 리뷰 (`/review`)

**기능**:
- 리뷰 목록 조회
- 리뷰 작성 (`/review/write`)
- 리뷰 상세 (`/review/[id]`)
- 리뷰 수정 (`/review/[id]/edit`)
- 별점 및 키워드 필터

**파일**: `src/app/review/`

---

## 🔌 API 엔드포인트

### Frontend API Services

| 서비스 | 파일 | 주요 함수 |
|--------|------|-----------|
| 인증 | `authService.ts` | `login()`, `signup()`, `logout()` |
| 사용자 | `userService.ts` | `getUserProfile()`, `updateProfile()` |
| 레이아웃 | `layoutService.ts` | `saveLayout()`, `getLayouts()`, `deleteLayout()` |
| 파노라마 | `panoramaService.ts` | `uploadPanorama()` |
| 견적 요청 | `requestService.ts` | `createEstimateRequest()`, `getMyRequests()` |
| 견적 | `quoteService.ts` | `submitQuote()`, `getQuotes()` |
| 리뷰 | `reviewService.ts` | `writeReview()`, `getReviews()` |
| 업체 | `vendorService.ts` | `getVendorDashboard()`, `getVendorEstimates()` |
| 파트너 | `partnerService.ts` | `getPartners()`, `getPartnerDetails()` |
| 알림 | `notificationService.ts` | `getUnreadNotificationCount()`, `getNotifications()` |

### Backend REST API

#### 인증 및 사용자
```
POST   /api/v1/users/signup          # 회원가입
POST   /api/v1/users/login           # 로그인
GET    /api/v1/users/me              # 내 정보 조회
PUT    /api/v1/users/me              # 내 정보 수정
```

#### 레이아웃
```
POST   /api/v1/layouts/upload        # 레이아웃 저장 (파노라마 포함)
GET    /api/v1/layouts                # 내 레이아웃 목록
GET    /api/v1/layouts/{id}           # 레이아웃 상세
DELETE /api/v1/layouts/{id}           # 레이아웃 삭제
```

#### 견적 요청
```
POST   /api/v1/estimate-requests      # 견적 요청 생성
GET    /api/v1/estimate-requests/my   # 내 견적 요청 목록
GET    /api/v1/estimate-requests/{id} # 견적 요청 상세
```

#### 견적 (업체)
```
POST   /api/v1/quotes                 # 견적 제출
GET    /api/v1/quotes/my              # 내가 보낸 견적
PUT    /api/v1/quotes/{id}            # 견적 수정
```

#### 업체
```
GET    /api/v1/vendors/dashboard      # 업체 대시보드
GET    /api/v1/vendors/estimates      # 받은 견적 요청 목록
GET    /api/v1/vendors/quotes         # 보낸 견적 목록
```

#### 파트너
```
GET    /api/v1/partners               # 파트너 목록
GET    /api/v1/partners/{id}          # 파트너 상세
```

#### 리뷰
```
POST   /api/v1/reviews                # 리뷰 작성
GET    /api/v1/reviews                # 리뷰 목록
GET    /api/v1/reviews/{id}           # 리뷰 상세
POST   /api/v1/reviews/{id}/reply     # 리뷰 답변
```

#### 알림
```
GET    /api/v1/notifications/unread/count  # 읽지 않은 알림 개수
GET    /api/v1/notifications               # 알림 목록 (자동 읽음 처리)
```

---

## 🚀 설치 및 실행

### 사전 요구사항

- **Node.js** 20.x 이상
- **Yarn** 1.22.x
- **Java** 17 (LTS)
- **MongoDB** 6.0 이상
- **Python** 3.x (FastAPI 서버용)

### Frontend 설치 및 실행

```bash
# 의존성 설치
yarn install

# 개발 서버 실행
yarn dev

# 빌드
yarn build

# 프로덕션 실행
yarn start
```

서버 실행 후: [http://localhost:3000](http://localhost:3000)

### Backend 설치 및 실행

```bash
cd ssok_back

# Gradle 빌드
./gradlew build

# Spring Boot 실행
./gradlew bootRun
```

서버 실행 후: [http://localhost:8080](http://localhost:8080)

### FastAPI (AI 서버) 실행

```bash
# 가상환경 생성
python -m venv venv

# 가상환경 활성화 (Windows)
venv\Scripts\activate

# 의존성 설치
pip install -r requirements.txt

# FastAPI 서버 실행
uvicorn main:app --reload --port 8000
```

서버 실행 후: [http://localhost:8000](http://localhost:8000)

---

## 🎨 디자인 시스템

SSoK은 일관된 사용자 경험을 위해 자체 디자인 시스템을 구축했습니다.

### 컴포넌트

- `SSoKButton`: 버튼
- `SSoKCard`: 카드
- `SSoKBadge`: 배지
- `SSoKInput`: 입력 필드
- `SSoKSelect`: 선택 박스
- `SSoKModal`: 모달
- `SSoKAlert`: 알림창
- `SSoKProgressBar`: 진행 바

### 색상 팔레트

```css
--primary: #6366F1      /* 보라 */
--success: #10B981      /* 초록 */
--warning: #F59E0B      /* 노랑 */
--error: #EF4444        /* 빨강 */
--info: #3B82F6         /* 파랑 */
```

---

## 👥 개발 팀

| 역할 | 담당 업무 |
|------|-----------|
| **백엔드** (1명) | Spring Boot API, JWT 인증, MongoDB 설계, FastAPI 연동 |
| **프론트엔드** (3명) | 3D 에디터, 견적 시스템, 마이페이지, 알림 시스템, 공통 컴포넌트 |

---

## 📊 프로젝트 통계

- **총 개발 기간**: 8주
- **총 커밋 수**: 100+ (추정)
- **Frontend 페이지**: 20+
- **Backend API 엔드포인트**: 30+
- **컴포넌트 수**: 50+
- **코드 라인 수**: 10,000+ (추정)

---

## 🔥 핵심 성과

✅ **End-to-End 견적 흐름 완성**
- 개인: 3D 배치 → 견적 요청
- 업체: 2D 도면 확인 → 견적 제출

✅ **실시간 알림 시스템 구현**
- Zustand + 폴링 방식
- 업체 회원 전용 헤더 알림

✅ **AI 파노라마 분석 통합**
- HorizonNet 딥러닝 모델
- FastAPI 마이크로서비스

✅ **역할 기반 인증 시스템**
- Spring Security + JWT
- 개인/업체 권한 분리

✅ **3D 에디터 성능 최적화**
- Three.js LOD
- React.memo 활용

---

## 🛠️ 기술적 챌린지와 해결

### Challenge 1: 3D 성능 최적화
**문제**: 많은 가구 객체 렌더링 시 성능 저하

**해결**:
- Three.js LOD (Level of Detail) 적용
- React.memo로 불필요한 리렌더링 방지
- Zustand로 전역 상태 최적화

---

### Challenge 2: Node.js FormData 멀티파트 통신
**문제**: Next.js API Route에서 Spring Boot로 파일 전송 시 Content-Type 깨짐

**해결**:
- `form-data` 패키지 시도 → 실패
- `Undici FormData` 사용으로 해결
- Blob 형식으로 파일 변환

**관련 파일**: `src/app/api/process-panorama/route.ts`

---

### Challenge 3: 실시간 알림 구현
**문제**: WebSocket 구현 복잡도 높음

**해결**:
- 폴링 방식 채택 (30초마다 갱신)
- Zustand로 알림 상태 관리
- 백엔드 Notification API 연동

**관련 파일**:
- `src/store/notificationStore.ts`
- `src/app/partnerMyPage/components/notifications/`

---

### Challenge 4: JWT 토큰 관리
**문제**: localStorage 키 불일치로 인증 실패

**해결**:
- `authConfig.ts`에서 `jwtToken` 키로 통일
- Axios interceptor로 모든 요청에 자동 추가
- 401 응답 시 자동 로그아웃

**관련 파일**: `src/app/api/authConfig.ts`

---

## 📝 라이선스

This project is private and proprietary.

---

## 📧 문의

프로젝트 관련 문의사항은 팀 리더에게 연락 바랍니다.

---

**Last Updated**: 2024년 12월 15일
