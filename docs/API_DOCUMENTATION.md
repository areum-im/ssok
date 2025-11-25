# SSoK API 문서

> 생성일: 2025-10-28
> Base URL: `http://localhost:8080/api/v1`

## 목차
1. [API 개요](#api-개요)
2. [인증 방식](#인증-방식)
3. [공통 응답 형식](#공통-응답-형식)
4. [User API](#user-api)
5. [Layout API](#layout-api)
6. [Estimate Request API](#estimate-request-api)
7. [프론트엔드 API 서비스](#프론트엔드-api-서비스)
8. [에러 코드](#에러-코드)
9. [사용 예시](#사용-예시)

---

## API 개요

### 서버 정보
- **백엔드 프레임워크:** Spring Boot 3.5.6
- **포트:** 8080
- **Base URL:** `http://localhost:8080/api/v1`
- **데이터베이스:** MongoDB (localhost:27017, `ssok_db`)

### 인증
- **방식:** JWT (JSON Web Token)
- **헤더:** `Authorization: Bearer <token>`
- **토큰 저장 위치:** 프론트엔드 `localStorage` (키: `jwtToken`)

### API 문서 (Swagger)
- **URL:** `http://localhost:8080/swagger-ui.html`
- **OpenAPI 3.0** 스펙 지원

---

## 인증 방식

### JWT 토큰 흐름

```
1. 사용자 로그인
   POST /api/v1/users/login
   → 응답: { token: "eyJhbGc...", email: "...", role: "USER" }

2. 프론트엔드: localStorage에 토큰 저장
   localStorage.setItem("jwtToken", token);

3. 이후 모든 API 요청에 토큰 포함
   Authorization: Bearer eyJhbGc...

4. 백엔드: JwtAuthenticationFilter가 토큰 검증
   → SecurityContext에 User 객체 저장
   → @AuthenticationPrincipal User user로 접근
```

### 프론트엔드 자동 설정

`src/app/api/authConfig.ts`에서 Axios 인터셉터가 자동으로 토큰을 헤더에 추가합니다:

```typescript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("jwtToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

## 공통 응답 형식

### 성공 응답
```json
{
  "id": "507f1f77bcf86cd799439011",
  "email": "user@example.com",
  "name": "홍길동",
  "role": "USER",
  "createdAt": "2025-10-28T12:34:56.789Z"
}
```

### 에러 응답
```json
{
  "timestamp": "2025-10-28T12:34:56.789Z",
  "status": 400,
  "error": "Bad Request",
  "message": "이메일이 이미 존재합니다.",
  "path": "/api/v1/users/signup"
}
```

---

## User API

### 1. 회원가입

**엔드포인트:** `POST /api/v1/users/signup`

**인증 필요:** ❌

**요청 본문:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123!",
  "name": "홍길동",
  "contact": "010-1234-5678",
  "role": "USER",  // "USER" 또는 "VENDOR"

  // VENDOR 전용 (선택)
  "companyName": "쏙이사업체",
  "businessRegistrationNumber": "123-45-67890",
  "businessLicenseUrl": "https://...",
  "serviceAreas": ["서울", "경기"]
}
```

**응답 (201 Created):**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "email": "user@example.com",
  "name": "홍길동",
  "role": "USER"
}
```

**프론트엔드 코드:**
```typescript
// src/app/api/authService.ts
import { api } from "./authConfig";

export async function signUp(request: UserSignUpRequest): Promise<UserResponse> {
  const response = await api.post<UserResponse>("/users/signup", request);
  return response.data;
}
```

**백엔드 코드:**
```java
// UserController.java
@PostMapping("/signup")
public ResponseEntity<UserSignupResponse> signUp(@Valid @RequestBody UserSignUpRequest request) {
  User newUser = userService.signUp(request);
  return ResponseEntity.status(HttpStatus.CREATED).body(UserSignupResponse.of(newUser));
}
```

---

### 2. 로그인

**엔드포인트:** `POST /api/v1/users/login`

**인증 필요:** ❌

**요청 본문:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123!"
}
```

**응답 (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "email": "user@example.com",
  "role": "USER"
}
```

**프론트엔드 코드:**
```typescript
export async function login(request: UserLoginRequest): Promise<UserLoginResponse> {
  const response = await api.post<UserLoginResponse>("/users/login", request);

  // 토큰 저장
  if (response.data.token) {
    setAuthToken(response.data.token);
  }

  return response.data;
}
```

**백엔드 코드:**
```java
// UserController.java
@PostMapping("/login")
public ResponseEntity<UserLoginResponse> login(@Valid @RequestBody UserLoginRequest request) {
  // Spring Security AuthenticationManager로 인증
  Authentication authentication = authenticationManager.authenticate(
    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
  );

  User authenticatedUser = (User) authentication.getPrincipal();
  String token = jwtTokenProvider.generateToken(authenticatedUser);

  return ResponseEntity.ok(UserLoginResponse.builder()
    .token(token)
    .email(authenticatedUser.getEmail())
    .role(authenticatedUser.getRole().name())
    .build());
}
```

**JWT 토큰 구조:**
```
Header: { "alg": "HS256", "typ": "JWT" }
Payload: { "sub": "user@example.com", "role": "USER", "exp": 1730123456 }
Signature: HMACSHA256(base64UrlEncode(header) + "." + base64UrlEncode(payload), secret)
```

---

## Layout API

### 1. 레이아웃 저장

**엔드포인트:** `POST /api/v1/layouts`

**인증 필요:** ✅ (JWT)

**요청 본문:**
```json
{
  "name": "우리집 3D 배치도",
  "layoutData": "[{\"id\":1730123456,\"modelId\":\"bed\",\"position\":{\"x\":0,\"y\":0,\"z\":0},\"rotation\":{\"x\":0,\"y\":0,\"z\":0},\"scale\":{\"x\":1,\"y\":1,\"z\":1}}]",
  "description": "침대와 책상 배치 완료"
}
```

**응답 (201 Created):**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439012",
  "name": "우리집 3D 배치도",
  "layoutData": "[...]",
  "description": "침대와 책상 배치 완료",
  "createdAt": "2025-10-28T12:34:56.789Z",
  "updatedAt": "2025-10-28T12:34:56.789Z"
}
```

**프론트엔드 코드:**
```typescript
// src/app/api/layoutService.ts
export async function saveLayout(request: LayoutSaveRequest): Promise<LayoutResponse> {
  const response = await api.post<LayoutResponse>("/layouts", request);
  return response.data;
}

// 사용 예시 (useEditorState.ts)
const handleSaveLayout = async () => {
  const layoutData = JSON.stringify(objects);  // objects 배열을 JSON으로

  await saveLayout({
    name: "내 배치도",
    layoutData,
    description: "완성!"
  });

  alert("저장 완료!");
};
```

**백엔드 코드:**
```java
// LayoutController.java
@PostMapping
public ResponseEntity<LayoutResponse> saveLayout(
  @Valid @RequestBody LayoutSaveRequest request,
  @AuthenticationPrincipal User user
) {
  LayoutResponse response = layoutService.saveLayout(request, user.getId());
  return ResponseEntity.status(HttpStatus.CREATED).body(response);
}
```

---

### 2. 내 레이아웃 목록 조회

**엔드포인트:** `GET /api/v1/layouts`

**인증 필요:** ✅ (JWT)

**요청 파라미터:** 없음

**응답 (200 OK):**
```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439012",
    "name": "우리집 3D 배치도",
    "layoutData": "[...]",
    "description": "침대와 책상 배치 완료",
    "createdAt": "2025-10-28T12:34:56.789Z",
    "updatedAt": "2025-10-28T12:34:56.789Z"
  },
  {
    "id": "507f1f77bcf86cd799439013",
    "name": "새 배치도",
    "layoutData": "[...]",
    "description": null,
    "createdAt": "2025-10-27T10:20:30.123Z",
    "updatedAt": "2025-10-27T10:20:30.123Z"
  }
]
```

**프론트엔드 코드:**
```typescript
export async function getLayouts(): Promise<LayoutResponse[]> {
  const response = await api.get<LayoutResponse[]>("/layouts");
  return response.data;
}

// 사용 예시
const [layouts, setLayouts] = useState<LayoutResponse[]>([]);

useEffect(() => {
  const fetchLayouts = async () => {
    const data = await getLayouts();
    setLayouts(data);
  };
  fetchLayouts();
}, []);
```

**백엔드 코드:**
```java
// LayoutController.java
@GetMapping
public ResponseEntity<List<LayoutResponse>> getMyLayouts(@AuthenticationPrincipal User user) {
  List<LayoutResponse> responses = layoutService.getMyLayouts(user.getId());
  return ResponseEntity.ok(responses);
}
```

---

### 3. 특정 레이아웃 조회

**엔드포인트:** `GET /api/v1/layouts/{id}`

**인증 필요:** ✅ (JWT)

**경로 파라미터:**
- `id` (String): 레이아웃 ID

**응답 (200 OK):**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "userId": "507f1f77bcf86cd799439012",
  "name": "우리집 3D 배치도",
  "layoutData": "[...]",
  "description": "침대와 책상 배치 완료",
  "createdAt": "2025-10-28T12:34:56.789Z",
  "updatedAt": "2025-10-28T12:34:56.789Z"
}
```

---

### 4. 레이아웃 삭제

**엔드포인트:** `DELETE /api/v1/layouts/{id}`

**인증 필요:** ✅ (JWT)

**경로 파라미터:**
- `id` (String): 레이아웃 ID

**응답 (204 No Content):** (응답 본문 없음)

**프론트엔드 코드:**
```typescript
const deleteLayout = async (id: string) => {
  await api.delete(`/layouts/${id}`);
  alert("삭제 완료!");
};
```

**백엔드 코드:**
```java
// LayoutController.java
@DeleteMapping("/{id}")
public ResponseEntity<Void> deleteLayout(
  @PathVariable String id,
  @AuthenticationPrincipal User user
) {
  layoutService.deleteLayout(id, user.getId());
  return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
}
```

---

## Estimate Request API

### 1. 견적 요청 생성

**엔드포인트:** `POST /api/v1/estimates`

**인증 필요:** ✅ (JWT)

**요청 본문:**
```json
{
  "layoutId": "507f1f77bcf86cd799439011",
  "sourceAddress": "서울특별시 강남구 테헤란로 123",
  "destinationAddress": "경기도 성남시 분당구 판교역로 456",
  "movingDate": "2025-11-15",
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
  "additionalRequests": "깨지기 쉬운 물건이 많아요. 조심해주세요!"
}
```

**응답 (201 Created):**
```json
{
  "id": "507f1f77bcf86cd799439020",
  "userId": "507f1f77bcf86cd799439012",
  "layoutId": "507f1f77bcf86cd799439011",
  "sourceAddress": "서울특별시 강남구 테헤란로 123",
  "destinationAddress": "경기도 성남시 분당구 판교역로 456",
  "movingDate": "2025-11-15",
  "status": "PENDING",
  "createdAt": "2025-10-28T12:34:56.789Z"
}
```

---

### 2. 내 견적 요청 목록

**엔드포인트:** `GET /api/v1/estimates`

**인증 필요:** ✅ (JWT)

**응답 (200 OK):**
```json
[
  {
    "id": "507f1f77bcf86cd799439020",
    "userId": "507f1f77bcf86cd799439012",
    "layoutId": "507f1f77bcf86cd799439011",
    "sourceAddress": "서울특별시 강남구 테헤란로 123",
    "destinationAddress": "경기도 성남시 분당구 판교역로 456",
    "movingDate": "2025-11-15",
    "status": "PENDING",
    "createdAt": "2025-10-28T12:34:56.789Z"
  }
]
```

---

### 3. 견적 요청 상세 조회

**엔드포인트:** `GET /api/v1/estimates/{id}`

**인증 필요:** ✅ (JWT)

**경로 파라미터:**
- `id` (String): 견적 요청 ID

**응답 (200 OK):**
```json
{
  "id": "507f1f77bcf86cd799439020",
  "userId": "507f1f77bcf86cd799439012",
  "layoutId": "507f1f77bcf86cd799439011",
  "sourceAddress": "서울특별시 강남구 테헤란로 123",
  "destinationAddress": "경기도 성남시 분당구 판교역로 456",
  "movingDate": "2025-11-15",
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
  "additionalRequests": "깨지기 쉬운 물건이 많아요. 조심해주세요!",
  "status": "PENDING",
  "createdAt": "2025-10-28T12:34:56.789Z"
}
```

---

## 프론트엔드 API 서비스

### 파일 구조

```
src/app/api/
├── authConfig.ts       # Axios 인스턴스 + JWT 인터셉터
├── authService.ts      # 인증 API (login, signup)
├── layoutService.ts    # 레이아웃 API (save, get)
└── captureService.ts   # 캡처 이미지 저장
```

### authConfig.ts (핵심)

```typescript
import axios from "axios";

const BASE_URL = "http://localhost:8080/api/v1";

// Axios 인스턴스 생성
export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" }
});

// 요청 인터셉터: 모든 요청에 JWT 토큰 자동 추가
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("jwtToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 응답 인터셉터: 401 에러 시 자동 로그아웃
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("jwtToken");
      // 로그인 페이지로 리디렉션
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// JWT 토큰 관리 함수
export function setAuthToken(token: string) {
  localStorage.setItem("jwtToken", token);
}

export function removeAuthToken() {
  localStorage.removeItem("jwtToken");
}

export function getAuthToken(): string | null {
  return localStorage.getItem("jwtToken");
}
```

---

## 에러 코드

### HTTP 상태 코드

| 코드 | 의미 | 설명 |
|------|------|------|
| 200 | OK | 성공적인 조회 |
| 201 | Created | 성공적인 생성 |
| 204 | No Content | 성공적인 삭제 (응답 본문 없음) |
| 400 | Bad Request | 잘못된 요청 (유효성 검증 실패) |
| 401 | Unauthorized | 인증 실패 (JWT 없음/만료) |
| 403 | Forbidden | 권한 없음 |
| 404 | Not Found | 리소스 없음 |
| 500 | Internal Server Error | 서버 에러 |

### 주요 에러 메시지

```json
// 이메일 중복
{
  "status": 400,
  "message": "이메일이 이미 존재합니다."
}

// 로그인 실패
{
  "status": 400,
  "message": "이메일 또는 비밀번호가 일치하지 않습니다."
}

// JWT 만료
{
  "status": 401,
  "message": "토큰이 만료되었습니다."
}

// 권한 없음
{
  "status": 403,
  "message": "해당 레이아웃에 접근 권한이 없습니다."
}

// 레이아웃 없음
{
  "status": 404,
  "message": "레이아웃을 찾을 수 없습니다."
}
```

---

## 사용 예시

### 전체 흐름: 회원가입 → 로그인 → 레이아웃 저장

```typescript
// 1. 회원가입
const signUpUser = async () => {
  try {
    const response = await signUp({
      email: "user@example.com",
      password: "password123!",
      name: "홍길동",
      contact: "010-1234-5678",
      role: "USER"
    });
    console.log("회원가입 성공:", response);
    alert("회원가입 완료! 로그인해주세요.");
  } catch (error) {
    alert("회원가입 실패: " + error.message);
  }
};

// 2. 로그인
const loginUser = async () => {
  try {
    const response = await login({
      email: "user@example.com",
      password: "password123!"
    });

    // 토큰 저장 (authService.ts에서 자동 처리)
    console.log("로그인 성공! 토큰:", response.token);
    alert("로그인 완료!");
  } catch (error) {
    alert("로그인 실패: " + error.message);
  }
};

// 3. 레이아웃 저장 (에디터에서)
const saveMyLayout = async () => {
  const objects = [
    {
      id: 1730123456,
      modelId: "bed",
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 }
    }
  ];

  try {
    const response = await saveLayout({
      name: "우리집 배치도",
      layoutData: JSON.stringify(objects),
      description: "완성!"
    });

    console.log("저장 성공! ID:", response.id);
    alert("레이아웃 저장 완료!");
  } catch (error) {
    alert("저장 실패: " + error.message);
  }
};

// 4. 레이아웃 목록 불러오기
const loadMyLayouts = async () => {
  try {
    const layouts = await getLayouts();
    console.log("내 레이아웃:", layouts);

    // 첫 번째 레이아웃 불러오기
    if (layouts.length > 0) {
      const firstLayout = layouts[0];
      const objects = JSON.parse(firstLayout.layoutData);
      console.log("첫 번째 레이아웃의 객체들:", objects);
    }
  } catch (error) {
    alert("불러오기 실패: " + error.message);
  }
};
```

---

## API 테스트 (cURL)

### 1. 회원가입
```bash
curl -X POST http://localhost:8080/api/v1/users/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123!",
    "name": "테스트",
    "contact": "010-1234-5678",
    "role": "USER"
  }'
```

### 2. 로그인
```bash
curl -X POST http://localhost:8080/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123!"
  }'
```

### 3. 레이아웃 저장 (JWT 포함)
```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X POST http://localhost:8080/api/v1/layouts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "name": "테스트 배치도",
    "layoutData": "[{\"id\":1,\"modelId\":\"bed\"}]",
    "description": "테스트"
  }'
```

---

**API 연동 시 이 문서를 참고하세요!**
