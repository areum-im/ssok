# SSoK 시스템 아키텍처 문서

> 생성일: 2025-10-28
> 프로젝트: SSoK (3D 배치 기반 이사 견적 플랫폼 MVP)

## 목차

1. [시스템 개요](#시스템-개요)
2. [전체 아키텍처](#전체-아키텍처)
3. [프론트엔드 아키텍처](#프론트엔드-아키텍처)
4. [백엔드 아키텍처](#백엔드-아키텍처)
5. [데이터 흐름](#데이터-흐름)
6. [보안 아키텍처](#보안-아키텍처)
7. [배포 아키텍처](#배포-아키텍처)
8. [확장성 고려사항](#확장성-고려사항)

---

## 시스템 개요

### 아키텍처 패턴

- **프론트엔드:** SPA (Single Page Application) with SSR (Server-Side Rendering)
- **백엔드:** RESTful API (Layered Architecture)
- **데이터베이스:** NoSQL (Document-Oriented)
- **인증:** JWT 기반 Stateless 인증

### 핵심 원칙

1. **관심사의 분리** - 프론트/백/DB 완전 분리
2. **확장 가능성** - 모듈화된 구조로 기능 추가 용이
3. **보안 우선** - JWT 인증, HTTPS, CORS 설정
4. **성능 최적화** - Three.js LOD, 이미지 압축, 캐싱

---

## 전체 아키텍처

### 시스템 구성도

```
┌─────────────────────────────────────────────────────────────┐
│                        사용자 브라우저                          │
│  ┌─────────────────────────────────────────────────────┐   │
│  │          Next.js 프론트엔드 (React)                   │   │
│  │  ┌─────────────┐  ┌──────────────┐  ┌───────────┐  │   │
│  │  │ UI Layer    │  │ Three.js     │  │ API Layer │  │   │
│  │  │ (Components)│  │ (3D 렌더링)   │  │ (Axios)   │  │   │
│  │  └─────────────┘  └──────────────┘  └───────────┘  │   │
│  │         ↓                 ↓                ↓         │   │
│  │       State Management (React Hooks)                │   │
│  └─────────────────────────────────────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/HTTPS (axios)
                       │ Authorization: Bearer <JWT>
                       ↓
┌─────────────────────────────────────────────────────────────┐
│                   Spring Boot 백엔드 (Java 17)               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  Controller Layer                     │   │
│  │     (REST API Endpoints - @RestController)           │   │
│  └──────────────────────┬──────────────────────────────┘   │
│                         ↓                                    │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Security Filter Chain                    │   │
│  │   (JwtAuthenticationFilter → JWT 검증)               │   │
│  └──────────────────────┬──────────────────────────────┘   │
│                         ↓                                    │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  Service Layer                        │   │
│  │          (비즈니스 로직 - @Service)                    │   │
│  └──────────┬──────────────────────┬────────────────────┘   │
│             ↓                      ↓                         │
│  ┌──────────────────┐   ┌──────────────────────────────┐   │
│  │ Repository Layer │   │ ⭐ HorizonNet Python API      │   │
│  │ (MongoRepository)│   │   (HTTP 호출 또는 gRPC)       │   │
│  └────────┬─────────┘   └──────────┬───────────────────┘   │
└───────────┼────────────────────────┼───────────────────────┘
            │                        │
            │ MongoDB Driver         │ HTTP/gRPC
            ↓                        ↓
┌──────────────────────┐   ┌─────────────────────────────────┐
│ MongoDB (NoSQL DB)   │   │  ⭐ Python ML Server             │
│ ┌──────┐ ┌─────────┐│   │  ┌────────────────────────────┐ │
│ │users │ │layouts  ││   │  │ HorizonNet Model (PyTorch) │ │
│ └──────┘ └─────────┘│   │  │ - CNN (ResNet backbone)    │ │
│ ┌─────────────────┐ │   │  │ - 파노라마 → 좌표 변환      │ │
│ │estimate_requests│ │   │  │ - Flask/FastAPI 서버        │ │
│ └─────────────────┘ │   │  └────────────────────────────┘ │
└──────────────────────┘   └─────────────────────────────────┘
```

### 기술 스택 맵핑

| 계층                  | 기술                               | 역할                     |
| --------------------- | ---------------------------------- | ------------------------ |
| **Presentation**      | Next.js 15, React 19, Tailwind CSS | UI 렌더링, 라우팅        |
| **3D Rendering**      | Three.js 0.180                     | 3D 씬 렌더링, 객체 조작  |
| **AI/ML**             | **HorizonNet (CNN/ResNet)** ⭐      | 파노라마 → 방 구조 추출  |
| **Client Logic**      | TypeScript, React Hooks            | 상태 관리, 비즈니스 로직 |
| **API Communication** | Axios                              | HTTP 요청, JWT 관리      |
| **API Gateway**       | Spring Boot 3.5.6                  | RESTful API 엔드포인트   |
| **Security**          | Spring Security 6.x, JWT           | 인증/인가                |
| **Business Logic**    | Java 17, Spring Service            | 비즈니스 규칙 처리       |
| **ML Inference**      | **Python 3.10, PyTorch** ⭐         | HorizonNet 모델 실행     |
| **Data Access**       | Spring Data MongoDB                | CRUD 연산                |
| **Database**          | MongoDB 6.0/7.0                    | 문서 저장                |

---

## 프론트엔드 아키텍처

### 계층 구조

```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐│
│  │ Pages    │  │Components│  │ Modals   │  │ Layouts ││
│  │ (Routes) │  │ (UI)     │  │          │  │         ││
│  └──────────┘  └──────────┘  └──────────┘  └─────────┘│
└──────────────────────┬──────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────┐
│                  State Management Layer                  │
│  ┌───────────────────────────────────────────────────┐ │
│  │   React Hooks (useState, useEffect, Custom Hooks) │ │
│  │   - useEditorState (전역 상태)                     │ │
│  │   - useThreeSetup (Three.js 초기화)                │ │
│  │   - useObjectManager (객체 관리)                   │ │
│  └───────────────────────────────────────────────────┘ │
└──────────────────────┬──────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────┐
│                   API Service Layer                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │authService.ts│  │layoutService │  │captureService│ │
│  │              │  │.ts           │  │.ts           │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
└──────────────────────┬──────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────┐
│                  HTTP Client Layer                       │
│  ┌───────────────────────────────────────────────────┐ │
│  │         Axios Instance (authConfig.ts)            │ │
│  │  - Base URL: http://localhost:8080/api/v1         │ │
│  │  - Request Interceptor: JWT 자동 추가              │ │
│  │  - Response Interceptor: 401 처리                 │ │
│  └───────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### 디렉토리 구조 (핵심만)

```
src/
├── app/                        # Next.js App Router
│   ├── page.tsx                # 루트 페이지
│   ├── layout.tsx              # 루트 레이아웃
│   ├── editor/                 # 에디터 페이지 (핵심)
│   │   ├── page.tsx            # 에디터 메인
│   │   ├── components/         # 에디터 전용 컴포넌트
│   │   ├── hooks/              # 에디터 전용 Hooks
│   │   └── utils/              # 유틸리티
│   ├── login/                  # 로그인 페이지
│   ├── join/                   # 회원가입 페이지
│   └── api/                    # API 서비스 레이어 
│       ├── authConfig.ts       # Axios 설정 + JWT 인터셉터
│       ├── authService.ts      # 인증 API
│       └── layoutService.ts    # 레이아웃 API
├── types/                      # TypeScript 타입 정의
└── data/                       # 정적 데이터 (roomLayouts.json)
```

### 상태 관리 전략

**React Hooks 기반 (Redux 없이)**

1. **로컬 상태:** `useState` (컴포넌트 내부)
2. **전역 상태:** Custom Hooks (`useEditorState.ts`)
3. **부수 효과:** `useEffect` (API 호출, 이벤트 리스너)
4. **메모이제이션:** `useMemo`, `useCallback` (성능 최적화)

**예시: useEditorState.ts**

```tsx
export const useEditorState = () => {
  const [objects, setObjects] = useState<SceneObject[]>([]);
  const [selectedObjectId, setSelectedObjectId] = useState<number | null>(null);
  // ... 기타 상태

  // 객체 배치 함수
  const placeObject = (position, rotation, model) => {
    const newObject = { id: Date.now(), modelId, position, rotation, scale };
    setObjects(prev => [...prev, newObject]);
  };

  return { objects, selectedObjectId, placeObject, ... };
};
```

**장점:**

- 간단하고 학습 곡선이 낮음
- 불필요한 보일러플레이트 없음
- Next.js와 완벽하게 통합

---

## 백엔드 아키텍처

### 계층 구조 (Layered Architecture)

```
┌─────────────────────────────────────────────────────────┐
│                   Controller Layer                       │
│  @RestController, @RequestMapping                        │
│  - HTTP 요청 처리                                         │
│  - DTO 검증 (@Valid)                                     │
│  - 응답 반환 (ResponseEntity)                            │
└──────────────────────┬──────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────┐
│                    Service Layer                         │
│  @Service                                                │
│  - 비즈니스 로직                                          │
│  - 트랜잭션 관리 (@Transactional)                        │
│  - 도메인 객체 ↔ DTO 변환                                │
└──────────────────────┬──────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────┐
│                  Repository Layer                        │
│  MongoRepository<Entity, String>                         │
│  - CRUD 메서드 자동 생성                                  │
│  - 커스텀 쿼리 메서드 (findByUserId 등)                  │
└──────────────────────┬──────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────┐
│                   Domain Layer                           │
│  @Document (MongoDB Entity)                              │
│  - User, Layout, EstimateRequest, Quote                  │
└─────────────────────────────────────────────────────────┘
```

### 보안 필터 체인

```
HTTP 요청
  ↓
JwtAuthenticationFilter (Security Filter)
  ├─ Authorization 헤더에서 JWT 추출
  ├─ JwtTokenProvider로 토큰 검증
  ├─ 유효하면 SecurityContext에 User 저장
  └─ 유효하지 않으면 401 Unauthorized
  ↓
Controller (인증된 사용자 정보 접근)
  @AuthenticationPrincipal User user
```

### 패키지 구조

```
com.ssok.movequote.ssok/
├── config/                         # 설정 클래스
│   ├── authConfig.java             # Spring Security 설정
│   │   - SecurityFilterChain Bean
│   │   - PasswordEncoder (BCrypt)
│   │   - AuthenticationManager
│   ├── MongoAuditingConfig.java    # Auditing (@CreatedDate 활성화)
│   └── OpenApiConfig.java          # Swagger 설정
│
├── controller/                     # REST API 컨트롤러
│   ├── UserController.java         # 회원가입/로그인
│   ├── LayoutController.java       # 레이아웃 CRUD
│   ├── EstimateRequestController.java  # 견적 요청 CRUD
│   └── VendorController.java       # 업체 관련 (미구현)
│
├── service/                        # 비즈니스 로직
│   ├── UserService.java
│   ├── CustomUserDetailsService.java  # Spring Security UserDetailsService 구현
│   ├── LayoutService.java
│   └── EstimateRequestService.java
│
├── repository/                     # MongoDB Repository
│   ├── UserRepository.java
│   │   extends MongoRepository<User, String>
│   ├── LayoutRepository.java
│   ├── EstimateRequestRepository.java
│   └── QuoteRepository.java
│
├── domain/                         # 도메인 엔티티
│   ├── User.java (@Document, implements UserDetails)
│   ├── Layout.java (@Document)
│   ├── EstimateRequest.java (@Document)
│   └── Quote.java (@Document)
│
├── dto/                            # 데이터 전송 객체
│   ├── UserSignUpRequest.java
│   ├── UserLoginRequest.java
│   ├── UserLoginResponse.java
│   ├── LayoutSaveRequest.java
│   └── LayoutResponse.java
│
├── security/                       # JWT 보안
│   ├── JwtTokenProvider.java       # JWT 생성/검증
│   ├── JwtAuthenticationFilter.java  # JWT 필터
│   └── JwtAuthenticationEntryPoint.java  # 401 에러 처리
│
└── exception/                      # 예외 처리
    └── GlobalExceptionHandler.java  # @RestControllerAdvice
```

### 의존성 주입 (DI) 패턴

**Spring의 @RequiredArgsConstructor (Lombok) 사용**

```java
@RestController
@RequiredArgsConstructor  // final 필드 자동 주입
public class LayoutController {
  private final LayoutService layoutService;  // 생성자 주입

  @PostMapping("/api/v1/layouts")
  public ResponseEntity<LayoutResponse> saveLayout(...) {
    return layoutService.saveLayout(request, userId);
  }
}
```

**장점:**

- 불변성 보장 (final)
- 테스트 용이 (Mock 주입 가능)
- 순환 참조 방지

---

## 데이터 흐름

### 1. 로그인 흐름

```
사용자 입력 (이메일, 비밀번호)
  ↓
프론트엔드: login({ email, password })
  ↓
Axios: POST /api/v1/users/login (Authorization 헤더 없음)
  ↓
백엔드: UserController.login()
  ├─ AuthenticationManager.authenticate()
  │   └─ CustomUserDetailsService.loadUserByUsername()
  │       └─ UserRepository.findByEmail()
  │           └─ MongoDB users collection 조회
  ├─ 비밀번호 검증 (BCryptPasswordEncoder)
  ├─ JwtTokenProvider.generateToken(user)
  │   └─ JWT 생성 (HS256, 만료 시간 24시간)
  └─ UserLoginResponse 반환 { token, email, role }
  ↓
프론트엔드: localStorage.setItem("jwtToken", token)
  ↓
이후 모든 API 요청에 JWT 포함
```

### 2. 레이아웃 저장 흐름

```
에디터에서 객체 배치
  ↓
useEditorState.handleSaveLayout()
  ├─ objects 배열을 JSON.stringify()
  └─ layoutService.saveLayout({ name, layoutData })
  ↓
Axios: POST /api/v1/layouts
  Headers: { Authorization: "Bearer <JWT>" }
  Body: { name, layoutData, description }
  ↓
백엔드: JwtAuthenticationFilter
  ├─ JWT 추출 및 검증
  ├─ User 객체를 SecurityContext에 저장
  └─ 다음 필터로 전달
  ↓
LayoutController.saveLayout(@AuthenticationPrincipal User user)
  ├─ user.getId()로 userId 추출
  └─ layoutService.saveLayout(request, userId)
  ↓
LayoutService.saveLayout()
  ├─ Layout 엔티티 생성
  │   - userId 설정
  │   - layoutData (JSON String) 저장
  │   - @CreatedDate, @LastModifiedDate 자동 설정
  └─ layoutRepository.save(layout)
  ↓
MongoDB: layouts collection에 Document 저장
  {
    "_id": ObjectId("..."),
    "userId": "507f...",
    "name": "우리집 배치도",
    "layoutData": "[{\"id\":1, ...}]",
    "createdAt": ISODate("2025-10-28T..."),
    "updatedAt": ISODate("2025-10-28T...")
  }
  ↓
LayoutResponse 반환
  ↓
프론트엔드: alert("저장 완료!")
```

### 3. 파노라마 업로드 → HorizonNet 처리 흐름 ⭐ 핵심

```
사용자가 360도 파노라마 사진 선택
  ↓
EditorToolbar: <input type="file" accept="image/*" onChange={handleFileChange} />
  ↓
FileReader.readAsDataURL(file) (이미지 → Base64)
  ↓
axios.post('/api/v1/panorama/process', { image: base64 })
  ↓
백엔드: PanoramaController.processPanorama()
  ├─ 이미지 저장 (임시 파일 또는 S3)
  ├─ HorizonNet 모델 호출
  │   ├─ CNN (ResNet backbone) 실행
  │   ├─ 파노라마 → 방 구조 분석
  │   │   - 벽/천장/바닥 경계선 검출
  │   │   - Depth estimation
  │   └─ 2D 좌표 추출 (JSON)
  └─ RoomLayoutResponse 반환
      {
        "layoutId": "pano_1730123456",
        "floorPoints": [[x1,z1], [x2,z2], ...],
        "walls": [
          { "from": [x1,z1], "to": [x2,z2], "height": 2.8 },
          ...
        ],
        "roomDimensions": { "width": 4.5, "depth": 3.2, "height": 2.8 }
      }
  ↓
프론트엔드: useEditorState.handlePanoramaResult(layoutData)
  ↓
새 레이아웃 생성
  ├─ layouts[layoutId] = { floorPoints, walls, roomDimensions }
  └─ setCurrentLayoutId(layoutId)
  ↓
useThreeSetup (layoutId 변화 감지)
  ├─ 기존 벽 제거
  ├─ 새 벽 Mesh 생성 (BoxGeometry)
  │   - wall.from, wall.to 좌표로 length, angle 계산
  │   - position, rotation 설정
  │   - height = wall.height
  └─ scene.add(wallMesh)
  ↓
3D 씬에 벽 자동 렌더링 완료!
  ↓
사용자가 가구/짐 배치 시작
```

**HorizonNet 모델 처리 단계**:
1. **Input**: 360도 파노라마 이미지 (512x256 또는 1024x512)
2. **CNN Processing**:
   - ResNet 기반 Encoder
   - 천장/바닥 경계선 예측 (ceiling-wall, floor-wall)
   - 각 픽셀의 depth 추정
3. **Output**:
   - Corner coordinates (방 모서리 좌표)
   - Wall segments (벽 구간 좌표)
   - Room dimensions (방 크기)

---

## 보안 아키텍처

### JWT 구조

```
Header:
{
  "alg": "HS256",
  "typ": "JWT"
}

Payload:
{
  "sub": "user@example.com",  // 이메일 (subject)
  "role": "USER",             // 역할 (USER | VENDOR)
  "exp": 1730209456,          // 만료 시간 (Unix timestamp)
  "iat": 1730123056           // 발급 시간
}

Signature:
HMACSHA256(
  base64UrlEncode(header) + "." +
  base64UrlEncode(payload),
  secret_key  // application.properties의 app.jwt.secret
)
```

### 보안 필터 체인 (Spring Security)

```java
@Configuration
public class authConfig {
  @Bean
  public SecurityFilterChain filterChain(HttpSecurity http) {
    return http
      .csrf(csrf -> csrf.disable())  // JWT 사용으로 CSRF 불필요
      .sessionManagement(session ->
        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)  // 세션 없음
      )
      .authorizeHttpRequests(auth -> auth
        .requestMatchers("/api/v1/users/signup", "/api/v1/users/login").permitAll()  // 인증 불필요
        .anyRequest().authenticated()  // 나머지는 인증 필요
      )
      .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
      .build();
  }
}
```

### CORS 설정 (프로덕션 시)

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
  @Override
  public void addCorsMappings(CorsRegistry registry) {
    registry.addMapping("/api/**")
      .allowedOrigins("https://ssok.com")  // 프론트엔드 도메인
      .allowedMethods("GET", "POST", "PUT", "DELETE")
      .allowedHeaders("*")
      .allowCredentials(true);
  }
}
```

### 비밀번호 암호화

```java
@Bean
public PasswordEncoder passwordEncoder() {
  return new BCryptPasswordEncoder();  // BCrypt 해시 사용
}

// 회원가입 시
String encodedPassword = passwordEncoder.encode(request.getPassword());
user.setPassword(encodedPassword);

// 로그인 시 (Spring Security가 자동 검증)
passwordEncoder.matches(rawPassword, encodedPassword);
```

---

## 배포 아키텍처

### 로컬 개발 환경

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Next.js Dev    │────→│  Spring Boot    │────→│  MongoDB        │
│  localhost:3000 │     │  localhost:8080 │     │  localhost:27017│
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

**실행 방법:**

```bash
# 프론트엔드
cd C:\workspace\ssok
npm run dev  # localhost:3000

# 백엔드
cd C:\workspace\ssok\ssok_back
./gradlew bootRun  # localhost:8080

# MongoDB
mongod --dbpath C:\data\db  # localhost:27017
```

### 프로덕션 환경 (AWS 예시)

```
┌─────────────────────────────────────────────────────────┐
│                    CloudFront CDN                        │
│               (정적 리소스 캐싱)                          │
└──────────────────────┬──────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────┐
│                   Application Load Balancer             │
│                   (HTTPS, SSL/TLS)                      │
└──────────────┬───────────────────────┬──────────────────┘
               ↓                       ↓
┌─────────────────────┐       ┌─────────────────────┐
│  EC2 Instance       │       │  EC2 Instance       │
│  (Next.js Server)   │       │  (Spring Boot)      │
│  Port 3000          │       │  Port 8080          │
└─────────────────────┘       └──────────┬──────────┘
                                         ↓
                              ┌─────────────────────┐
                              │  MongoDB Atlas      │
                              │  (Managed DB)       │
                              └─────────────────────┘
```

**배포 체크리스트:**

- [ ] 환경 변수 설정 (JWT Secret, MongoDB URI)
- [ ] HTTPS 인증서 (Let's Encrypt)
- [ ] CORS 설정 (프론트엔드 도메인 허용)
- [ ] 로그 모니터링 (CloudWatch, Elastic Stack)
- [ ] 백업 설정 (MongoDB Backup)

---

## 확장성 고려사항

### 1. 성능 최적화

#### 프론트엔드

- **Three.js LOD (Level of Detail):** 카메라 거리에 따라 저해상도 모델 표시
- **Lazy Loading:** Next.js의 `next/dynamic`으로 컴포넌트 지연 로딩
- **이미지 최적화:** `next/image`로 자동 압축 및 WebP 변환
- **Code Splitting:** 페이지별 자동 번들 분리

#### 백엔드

- **MongoDB 인덱싱:** `@Indexed(unique = true)` 사용
- **Pagination:** 레이아웃 목록 조회 시 페이지네이션 추가
- **Caching:** Redis로 자주 조회되는 데이터 캐싱

### 2. 확장 가능한 기능

#### 추가 예정 기능

1. **실시간 견적 채팅** - WebSocket 또는 Socket.IO
2. **이미지 업로드** - AWS S3 연동
3. **결제 시스템** - PG사 연동 (Iamport, Toss Payments)
4. **푸시 알림** - Firebase Cloud Messaging
5. **다중 선택** - Shift + 클릭으로 여러 객체 선택

#### 아키텍처 변경

- **Microservices:** 견적, 결제, 알림 서비스 분리
- **Message Queue:** RabbitMQ 또는 Kafka로 비동기 처리
- **API Gateway:** Spring Cloud Gateway 도입

### 3. 보안 강화

- **Refresh Token:** JWT 갱신 토큰 추가
- **Rate Limiting:** API 호출 횟수 제한 (Spring Cloud Gateway)
- **SQL Injection 방지:** MongoDB는 NoSQL이지만 입력 검증 강화
- **XSS 방지:** 사용자 입력 HTML 이스케이프

---

## 데이터베이스 스키마

### MongoDB Collections

#### users

```json
{
  "_id": ObjectId("507f1f77bcf86cd799439011"),
  "email": "user@example.com",
  "password": "$2a$10$...",  // BCrypt 해시
  "name": "홍길동",
  "contact": "010-1234-5678",
  "role": "USER",  // USER | VENDOR
  "companyName": null,  // VENDOR만
  "businessRegistrationNumber": null,
  "businessLicenseUrl": null,
  "serviceAreas": []
}
```

#### layouts

```json
{
  "_id": ObjectId("507f1f77bcf86cd799439012"),
  "userId": "507f1f77bcf86cd799439011",
  "name": "우리집 배치도",
  "layoutData": "[{\"id\":1,\"modelId\":\"bed\",\"position\":{\"x\":0,\"y\":0,\"z\":0}}]",
  "description": "완성!",
  "createdAt": ISODate("2025-10-28T12:34:56.789Z"),
  "updatedAt": ISODate("2025-10-28T12:34:56.789Z")
}
```

#### estimate_requests

```json
{
  "_id": ObjectId("507f1f77bcf86cd799439020"),
  "userId": "507f1f77bcf86cd799439011",
  "layoutId": "507f1f77bcf86cd799439012",
  "sourceAddress": "서울특별시 강남구 테헤란로 123",
  "destinationAddress": "경기도 성남시 분당구 판교역로 456",
  "movingDate": ISODate("2025-11-15"),
  "sourceBuilding": {
    "floor": 5,
    "hasElevator": true,
    "parkingAvailable": false
  },
  "destinationBuilding": {
    "floor": 3,
    "hasElevator": true,
    "parkingAvailable": true
  },
  "additionalRequests": "깨지기 쉬운 물건 많음",
  "status": "PENDING",
  "createdAt": ISODate("2025-10-28T12:34:56.789Z")
}
```

---

**이 아키텍처 문서는 시스템 설계 및 기술 결정의 근거가 됩니다.**
