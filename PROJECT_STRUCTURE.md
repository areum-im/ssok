# SSoK 프로젝트 구조 문서

> 생성일: 2025-10-28
> 프로젝트: SSoK (3D 배치 기반 이사 견적 플랫폼 MVP)

## 목차
1. [프로젝트 개요](#프로젝트-개요)
2. [전체 폴더 구조](#전체-폴더-구조)
3. [프론트엔드 구조](#프론트엔드-구조)
4. [백엔드 구조](#백엔드-구조)
5. [주요 설정 파일](#주요-설정-파일)

---

## 프로젝트 개요

**프로젝트명:** SSoK (쏙)
**목표:** 3D 배치 기반 직관적 사용자 경험과 2D 도면 PDF 출력을 통한 효율적인 이사 견적 플랫폼 MVP 완성
**개발 기간:** 8주 (2025년 10월 16일 ~ 12월 15일)
**팀 구성:** 백엔드 1명, 프론트엔드 3명 (총 4명)

### 기술 스택

| 영역 | 기술 |
|------|------|
| 프론트엔드 | Next.js 15.5.6 (React 19.1.0), TypeScript |
| 3D 렌더링 | Three.js (v0.180.0) |
| 백엔드 | Spring Boot 3.5.6, Java 17 |
| 데이터베이스 | MongoDB 로컬 (localhost:27017) |
| 인증 | JWT (Spring Security 6.x) |
| 스타일링 | Tailwind CSS 4.1.14 |
| DXF 파싱 | dxf-parser ^1.1.2 |
| PDF 생성 | html2canvas ^1.4.1, jsPDF ^3.0.3 |

---

## 전체 폴더 구조

```
C:\workspace\ssok\
├── src/                          # 프론트엔드 소스 코드
│   ├── app/                      # Next.js App Router
│   │   ├── editor/               # 3D 에디터 (핵심 기능)
│   │   ├── main/                 # 메인 페이지
│   │   ├── login/                # 로그인
│   │   ├── join/                 # 회원가입
│   │   ├── request/              # 견적 요청
│   │   ├── result/               # 견적 결과
│   │   ├── resultList/           # 견적 목록
│   │   ├── partner/              # 파트너 상세
│   │   ├── partnerMyPage/        # 파트너 마이페이지
│   │   ├── userMyPage/           # 사용자 마이페이지
│   │   ├── review/               # 리뷰
│   │   ├── api/                  # API 서비스 레이어
│   │   ├── layout.tsx            # 루트 레이아웃
│   │   └── page.tsx              # 루트 페이지
│   ├── types/                    # TypeScript 타입 정의
│   └── data/                     # 정적 데이터 (roomLayouts.json)
│
├── public/                       # 정적 리소스
│   ├── models/                   # 3D GLB 모델 파일 (가구)
│   └── dxf_samples/              # DXF 샘플 파일
│
├── ssok_back/                    # 백엔드 (Spring Boot)
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/ssok/movequote/ssok/
│   │   │   │   ├── config/       # 설정 (Security, MongoDB, OpenAPI)
│   │   │   │   ├── controller/   # REST API 컨트롤러
│   │   │   │   ├── domain/       # 도메인 엔티티 (User, Layout, etc.)
│   │   │   │   ├── dto/          # 데이터 전송 객체
│   │   │   │   ├── repository/   # MongoDB Repository
│   │   │   │   ├── security/     # JWT 관련 클래스
│   │   │   │   ├── service/      # 비즈니스 로직
│   │   │   │   └── exception/    # 예외 처리
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   ├── build.gradle              # Gradle 의존성
│   └── settings.gradle
│
├── package.json                  # Node.js 의존성
├── tsconfig.json                 # TypeScript 설정
├── tailwind.config.ts            # Tailwind CSS 설정
├── next.config.ts                # Next.js 설정
└── README.md                     # 프로젝트 기획서
```

---

## 프론트엔드 구조

### 1. Next.js App Router (`src/app/`)

Next.js 15의 App Router를 사용하며, 각 폴더가 라우트가 됩니다.

#### 주요 페이지

| 경로 | 설명 | 주요 파일 |
|------|------|-----------|
| `/` | 루트 페이지 | `src/app/page.tsx` |
| `/main` | 메인 페이지 | `src/app/main/page.tsx` |
| `/editor` | **3D 에디터 (핵심)** | `src/app/editor/page.tsx` |
| `/login` | 로그인 | `src/app/login/page.tsx` |
| `/join` | 회원가입 | `src/app/join/page.tsx` |
| `/request` | 견적 요청 폼 | `src/app/request/page.tsx` |
| `/result` | 견적 결과 상세 | `src/app/result/page.tsx` |
| `/resultList` | 견적 목록 | `src/app/resultList/page.tsx` |
| `/userMyPage` | 사용자 마이페이지 | `src/app/userMyPage/page.tsx` |
| `/partnerMyPage` | 파트너 마이페이지 | `src/app/partnerMyPage/page.tsx` |
| `/partner` | 파트너 상세 | `src/app/partner/page.tsx` |
| `/review` | 리뷰 목록 | `src/app/review/page.tsx` |

### 2. 에디터 폴더 구조 (`src/app/editor/`)

3D 에디터는 프로젝트의 핵심 기능입니다.

```
src/app/editor/
├── page.tsx                           # 에디터 메인 페이지
├── components/
│   ├── threeDCanvas/
│   │   └── ThreeDCanvas.tsx           # Three.js 캔버스 컴포넌트
│   ├── editorToolbar/
│   │   └── EditorToolbar.tsx          # 상단 툴바 (저장, 다운로드)
│   ├── objectLibrary/
│   │   └── ObjectLibrary.tsx          # 좌측 가구 라이브러리
│   ├── propertiesPanel/
│   │   └── PropertiesPanel.tsx        # 우측 속성 패널
│   ├── RoomSelectionModal.tsx         # 방 선택 모달
│   └── CustomFurnitureModal.tsx       # 커스텀 가구 추가 모달
├── hooks/
│   ├── useEditorState.ts              # 에디터 전역 상태 관리
│   ├── useThreeSetup.ts               # Three.js 씬 초기화
│   ├── useModelLoader.ts              # 3D 모델 로딩
│   ├── useObjectManager.ts            # 객체 생명주기 관리
│   ├── useInteractionManager.ts       # 마우스/키보드 인터랙션
│   ├── usePlacement.ts                # 객체 배치 로직
│   └── usePlacementManager.ts         # 배치 모드 관리
└── utils/
    └── exportUtils.ts                 # PNG/PDF 내보내기
```

### 3. API 서비스 레이어 (`src/app/api/`)

백엔드와 통신하는 API 호출 함수들이 정의되어 있습니다.

```
src/app/api/
├── authConfig.ts           # Axios 인스턴스 + JWT 인터셉터
├── authService.ts          # 인증 관련 API (login, signup)
├── layoutService.ts        # 레이아웃 관련 API (save, get)
├── captureService.ts       # 캡처 이미지 저장 API
└── gemini/
    └── route.js            # Gemini AI API 라우트
```

**주요 설정:**
- Base URL: `http://localhost:8080/api/v1`
- JWT 토큰은 `localStorage`에 저장
- 모든 요청에 자동으로 `Authorization: Bearer <token>` 헤더 추가

### 4. 타입 정의 (`src/types/`)

```
src/types/
├── index.ts                # 주요 타입 정의
│   ├── SceneObject         # 3D 씬 객체
│   ├── LayoutSaveRequest   # 레이아웃 저장 요청
│   ├── LayoutResponse      # 레이아웃 응답
│   ├── UserLoginRequest    # 로그인 요청
│   └── ...
└── dxf-parser.d.ts         # DXF 파서 타입 선언
```

### 5. 정적 데이터 (`src/data/`)

```
src/data/
└── roomLayouts.json        # 기본 방 템플릿 (5평, 10평 등)
```

### 6. 3D 모델 (`public/models/`)

GLB 형식의 3D 가구 모델들:
- `bed.glb` - 침대
- `chair.glb` - 의자
- `table.glb` - 테이블
- `refrigerator.glb` - 냉장고
- `laptop.glb` - 노트북

---

## 백엔드 구조

### 1. Java 패키지 구조

```
com.ssok.movequote.ssok/
├── config/                         # 설정 클래스
│   ├── authConfig.java             # Spring Security 설정
│   ├── MongoAuditingConfig.java    # MongoDB Auditing
│   └── OpenApiConfig.java          # Swagger/OpenAPI 설정
│
├── controller/                     # REST API 컨트롤러
│   ├── UserController.java         # 회원가입/로그인
│   ├── LayoutController.java       # 레이아웃 CRUD
│   ├── EstimateRequestController.java  # 견적 요청
│   └── VendorController.java       # 업체 관련
│
├── domain/                         # 도메인 엔티티
│   ├── User.java                   # 사용자 (UserDetails 구현)
│   ├── Layout.java                 # 3D 레이아웃
│   ├── EstimateRequest.java        # 견적 요청
│   ├── Quote.java                  # 견적 응답
│   └── embeddable/
│       └── BuildingInfo.java       # 건물 정보 (내장 타입)
│
├── dto/                            # 데이터 전송 객체
│   ├── UserSignUpRequest.java
│   ├── UserLoginRequest.java
│   ├── UserLoginResponse.java
│   ├── LayoutSaveRequest.java
│   ├── LayoutResponse.java
│   ├── EstimateRequestSaveRequest.java
│   └── EstimateRequestResponse.java
│
├── repository/                     # MongoDB Repository
│   ├── UserRepository.java
│   ├── LayoutRepository.java
│   ├── EstimateRequestRepository.java
│   └── QuoteRepository.java
│
├── security/                       # JWT 보안
│   ├── JwtTokenProvider.java       # JWT 토큰 생성/검증
│   ├── JwtAuthenticationFilter.java  # JWT 필터
│   └── JwtAuthenticationEntryPoint.java
│
├── service/                        # 비즈니스 로직
│   ├── UserService.java
│   ├── CustomUserDetailsService.java  # Spring Security 연동
│   ├── LayoutService.java
│   ├── EstimateRequestService.java
│   └── VendorService.java
│
└── exception/                      # 예외 처리
    └── GlobalExceptionHandler.java
```

### 2. 주요 도메인 엔티티

#### User (사용자)
```java
@Document(collection = "users")
- id: String (MongoDB ObjectId)
- email: String (unique, indexed)
- password: String (BCrypt 암호화)
- name: String
- contact: String
- role: Role (USER | VENDOR)
- companyName: String (업체 전용)
- businessRegistrationNumber: String (업체 전용)
- serviceAreas: List<String> (업체 전용)
```

#### Layout (3D 배치도)
```java
@Document(collection = "layouts")
- id: String
- userId: String
- name: String
- layoutData: String (JSON 형식)
- description: String
- createdAt: LocalDateTime
- updatedAt: LocalDateTime
```

#### EstimateRequest (견적 요청)
```java
@Document(collection = "estimate_requests")
- id: String
- userId: String
- layoutId: String
- sourceAddress: String
- destinationAddress: String
- movingDate: LocalDate
- additionalRequests: String
- status: String
- createdAt: LocalDateTime
```

### 3. API 엔드포인트

| 메서드 | 경로 | 설명 | 인증 |
|--------|------|------|------|
| POST | `/api/v1/users/signup` | 회원가입 | X |
| POST | `/api/v1/users/login` | 로그인 | X |
| POST | `/api/v1/layouts` | 레이아웃 저장 | O |
| GET | `/api/v1/layouts` | 내 레이아웃 목록 | O |
| GET | `/api/v1/layouts/{id}` | 레이아웃 조회 | O |
| DELETE | `/api/v1/layouts/{id}` | 레이아웃 삭제 | O |
| POST | `/api/v1/estimates` | 견적 요청 생성 | O |
| GET | `/api/v1/estimates` | 내 견적 요청 목록 | O |
| GET | `/api/v1/estimates/{id}` | 견적 요청 상세 | O |

---

## 주요 설정 파일

### 1. 프론트엔드

#### `package.json`
```json
{
  "name": "ssok",
  "version": "0.1.0",
  "dependencies": {
    "next": "15.5.6",
    "react": "19.1.0",
    "three": "^0.180.0",
    "axios": "^1.12.2",
    "dxf-parser": "^1.1.2",
    "html2canvas": "^1.4.1",
    "jspdf": "^3.0.3",
    "@google/generative-ai": "^0.24.1"
  }
}
```

#### `next.config.ts`
- Turbopack 활성화 (`--turbopack`)
- 빌드 최적화

#### `tsconfig.json`
- TypeScript 엄격 모드
- Path alias: `@/*` → `src/*`

### 2. 백엔드

#### `build.gradle`
```gradle
plugins {
  id 'org.springframework.boot' version '3.5.6'
  id 'java'
}

java {
  toolchain {
    languageVersion = JavaLanguageVersion.of(17)
  }
}

dependencies {
  implementation 'org.springframework.boot:spring-boot-starter-web'
  implementation 'org.springframework.boot:spring-boot-starter-security'
  implementation 'org.springframework.boot:spring-boot-starter-data-mongodb'
  implementation 'io.jsonwebtoken:jjwt-api:0.11.5'
  implementation 'org.springdoc:springdoc-openapi-starter-webmvc-ui:2.5.0'
}
```

#### `application.properties`
```properties
spring.application.name=ssok
spring.data.mongodb.host=localhost
spring.data.mongodb.port=27017
spring.data.mongodb.database=ssok_db
server.port=8080
app.jwt.secret=<BASE64_ENCODED_SECRET>
```

---

## 데이터 흐름

```
사용자 브라우저
    ↓
Next.js 프론트엔드 (localhost:3000)
    ↓ (Axios + JWT)
Spring Boot 백엔드 (localhost:8080)
    ↓
MongoDB (localhost:27017, ssok_db)
```

---

## 주요 기능별 파일 위치

### 3D 에디터
- **페이지:** `src/app/editor/page.tsx`
- **캔버스:** `src/app/editor/components/threeDCanvas/ThreeDCanvas.tsx`
- **상태 관리:** `src/app/editor/hooks/useEditorState.ts`
- **Three.js 초기화:** `src/app/editor/hooks/useThreeSetup.ts`

### 인증
- **프론트:** `src/app/login/page.tsx`, `src/app/api/authService.ts`
- **백엔드:** `UserController.java`, `JwtTokenProvider.java`

### 레이아웃 저장/불러오기
- **프론트:** `src/app/api/layoutService.ts`
- **백엔드:** `LayoutController.java`, `LayoutService.java`

### 견적 요청
- **프론트:** `src/app/request/page.tsx`
- **백엔드:** `EstimateRequestController.java`, `EstimateRequestService.java`

---

**이 문서는 팀원과 AI 어시스턴트(Claude)가 프로젝트를 빠르게 이해하기 위한 참조 자료입니다.**
