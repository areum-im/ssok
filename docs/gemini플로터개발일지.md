## 📱 Flutter 모바일 앱 개발 기록

### 2025-12-11: Flutter 색상 팔레트 업데이트

**작업 내용:**
- 웹 프로젝트(`globals.css`, `tailwind.config.ts`)와 Flutter `app_colors.dart`의 색상 불일치 문제 해결
- 웹과 100% 동일한 색상 체계로 업데이트하여 디자인 일관성 확보

**추가된 색상 (13개):**
1. `primaryHover` (#5558E3) - Primary 버튼 hover 상태
2. `primaryForeground` (#FFFFFF) - Primary 위의 텍스트
3. `secondary` (#3C3F81) - 보조 버튼, 텍스트
4. `cardLight` (#FFFFFF) - 카드, 입력 필드 배경
5. `border` (#A3B3C1) - 기본 border
6. `checkboxBorder` (#CBD5E1) - 체크박스 기본 border
7. `textMuted` (#94A3B8) - Placeholder, 비활성 텍스트
8. `accent` (#E2E8F0) - 강조 배경
9. `checkboxSelected` (#F0F9FF) - 체크박스 선택 배경

**수정된 색상 (4개):**
1. `backgroundLight`: #FFFFFF → #F8FAFC (웹과 일치)
2. `textPrimaryLight`: #131118 → #1E293B (웹과 일치)
3. `borderLight`: #F1F0F5 → #E2E8F0 (웹과 일치)
4. `textSecondaryLight`: #6B608A → #64748B (웹과 일치)

**영향:**
- 모바일 앱의 버튼, 텍스트, 배경색이 웹과 완전히 동일해짐
- 에디터 페이지와 견적 요청 페이지의 색상 일관성 확보
- 향후 UI 컴포넌트 개발 시 웹과 동일한 디자인 적용 가능

**참고 파일:**
- `ssok_app/lib/core/theme/app_colors.dart`
- `docs/플루터세팅.md`
- `docs/플루터개발일지.md`

---

### 2025-12-11: 백엔드 API DTO 모델 생성 (우선순위 1)

**🎯 작업 목표:**
- 웹 프로젝트의 TypeScript 타입 정의(`src/types/index.ts`)를 Flutter Dart 모델로 변환
- JSON 직렬화/역직렬화 자동 생성을 위한 `json_annotation` 사용
- 백엔드 API와 정확히 일치하는 필드 구조 유지

**✅ 생성된 모델 (3개):**

#### 1. `user.dart` - 사용자/인증 관련 모델
**클래스 목록:**
- `UserLoginRequest`: 로그인 요청 (POST /users/login)
- `UserLoginResponse`: 로그인 응답 (token, email, role)
- `UserSignUpRequest`: 회원가입 요청 (POST /users/signup)
- `UserResponse`: 사용자 정보 응답 (GET /users/my)
- `UserUpdateRequest`: 회원정보 수정 요청 (PUT /users/my)

**주요 필드:**
- 공통: email, password, name, nickname, contact, role (USER/VENDOR)
- VENDOR 전용: companyName, businessRegistrationNumber, serviceAreas, longDescription 등

#### 2. `layout.dart` - 레이아웃(배치도) 관련 모델
**클래스 목록:**
- `LayoutSaveRequest`: 레이아웃 저장 요청 (POST /api/v1/layouts)
- `LayoutResponse`: 레이아웃 조회/저장 응답 (GET /api/v1/layouts)

**주요 필드:**
- name: 레이아웃 이름
- layoutData: 3D 씬 JSON 데이터 (String)
- thumbnailImage: 썸네일 이미지 (Base64 PNG)
- pdfUrl, imageUrl: 도면 PDF/이미지 URL
- createdAt, updatedAt: 생성/수정일 (ISO Date String)

#### 3. `building_info.dart` - 건물 정보 모델
**클래스 목록:**
- `BuildingInfo`: 견적 요청 시 출발지/도착지 건물 정보

**주요 필드:**
- floor: 층수 (int)
- isElevatorAvailable: 엘리베이터 유무 (bool)
- isParkingAvailable: 주차 가능 여부 (bool)
- requiredStairsWork: 계단 작업 필요 여부 (bool)

**특징:**
- `BuildingInfo.empty()` factory 메서드 제공 (기본값 초기화)

**🔧 코드 생성:**
```bash
dart run build_runner build --delete-conflicting-outputs
```
- 결과: 3개의 `.g.dart` 파일 자동 생성 (user.g.dart, layout.g.dart, building_info.g.dart)
- 소요 시간: 21초
- 출력: 6개 파일 (3개 모델 + 3개 생성 파일)

**📂 파일 위치:**
```
ssok_app/lib/data/models/
├── user.dart
├── user.g.dart (자동 생성)
├── layout.dart
├── layout.g.dart (자동 생성)
├── building_info.dart
└── building_info.g.dart (자동 생성)
```

**🔄 웹 프로젝트와의 일치성:**
- ✅ 모든 필드명이 웹의 TypeScript 타입과 동일
- ✅ 선택적 필드(nullable)도 정확히 일치
- ✅ VENDOR 전용 필드도 모두 포함
- ✅ JSON 직렬화 자동 처리 (toJson, fromJson)

**🐛 Lint 경고 해결:**
- `@JsonSerializable(createFactory: false)` 옵션 추가
- 요청 모델(Request)은 `fromJson()` 불필요하므로 생성 방지
- TODO 주석 제거
- 총 5개 경고 제거 완료

**⏭️ 다음 작업 (우선순위 2):**
- [ ] Estimate 관련 모델 생성 (VendorEstimateListResponse, VendorQuoteSubmitRequest)
- [ ] Partner 관련 모델 생성 (PartnerResponse, PartnerDetail)
- [ ] HTTP 클라이언트 설정 (Dio)
- [ ] API 서비스 클래스 생성 (lib/data/repositories/)

**💡 AI 협업 참고사항:**
- 모든 모델은 `@JsonSerializable()` 어노테이션 사용
- `part` 지시어로 `.g.dart` 파일 연결
- 요청 모델은 `toJson()` 메서드만 필요
- 응답 모델은 `fromJson()` factory 메서드 필요
- 웹의 `src/types/index.ts` 파일이 원본 타입 정의
- `build_runner`로 코드 생성 후 `.g.dart` 파일이 자동 생성됨

---

### 2025-12-11: HTTP 클라이언트 설정 (Dio)

**🎯 작업 목표:**
- 백엔드 API와 통신하기 위한 HTTP 클라이언트 설정
- JWT 토큰 자동 포함 (인터셉터)
- 에러 핸들링 및 로깅
- 베이스 URL 및 엔드포인트 관리

**✅ 생성된 파일 (2개):**

#### 1. `api_constants.dart` - API 상수 관리
**주요 내용:**
- 베이스 URL: `http://10.0.2.2:8080` (Android 에뮬레이터용)
  - iOS 시뮬레이터: `http://localhost:8080`
  - 실제 배포: `https://api.ssok.com` (TODO)
- API 버전: `/api/v1`
- 타임아웃 설정: 30초 (연결/수신)

**엔드포인트 경로:**
- 인증: `/users/login`, `/users/signup`, `/users/logout`
- 사용자: `/users/my`
- 레이아웃: `/layouts`, `/layouts/{id}`
- 견적: `/estimates`, `/estimates/{id}`
- 파트너: `/partners`, `/partners/{id}`
- 리뷰: `/reviews`, `/reviews/{id}`

**헤더 설정:**
- Authorization: Bearer 토큰
- Content-Type: application/json
- Accept: application/json

#### 2. `dio_client.dart` - Dio HTTP 클라이언트
**주요 기능:**

**1) JWT 토큰 자동 포함 인터셉터:**
- SharedPreferences에서 `jwtToken` 읽기
- 모든 API 요청에 `Authorization: Bearer {token}` 헤더 자동 추가
- 401 Unauthorized 에러 시 토큰 자동 삭제

**2) 로깅 인터셉터:**
- 요청 정보 출력: 메서드, URL, 헤더, Body
- 응답 정보 출력: 상태 코드, 데이터
- 에러 정보 출력: 상태 코드, 메시지, 에러 데이터
- 개발 중 디버깅에 유용

**3) 에러 메시지 변환:**
- `getErrorMessage()` 메서드로 사용자 친화적인 메시지 제공
- 타임아웃, 연결 오류, HTTP 상태 코드별 메시지
- 400: 잘못된 요청
- 401: 인증 필요
- 403: 접근 권한 없음
- 404: 정보 없음
- 500: 서버 오류

**📂 파일 위치:**
```
ssok_app/lib/core/network/
├── api_constants.dart
└── dio_client.dart
```

**🔧 사용 방법:**
```dart
// 1. DioClient 인스턴스 생성
final dioClient = DioClient();

// 2. API 호출
try {
  final response = await dioClient.dio.post(
    ApiConstants.login,
    data: loginRequest.toJson(),
  );
  final loginResponse = UserLoginResponse.fromJson(response.data);
} catch (e) {
  if (e is DioException) {
    final errorMessage = DioClient.getErrorMessage(e);
    print(errorMessage);
  }
}
```

**⏭️ 다음 작업:**
- [ ] API 서비스 클래스 생성 (AuthService, LayoutService)
- [ ] 로그인 화면 구현
- [ ] 상태 관리 (Provider) 설정

**💡 AI 협업 참고사항:**
- `DioClient`는 싱글톤 패턴으로 사용 권장 (나중에 Provider로 관리)
- JWT 토큰은 SharedPreferences의 `jwtToken` 키에 저장
- 베이스 URL은 환경에 따라 변경 필요 (에뮬레이터/시뮬레이터/실제 서버)
- 모든 API 요청은 자동으로 `/api/v1` 접두사가 붙음
- 에러 핸들링은 `DioException`을 catch하여 처리

---

### 2025-12-11: API 서비스 클래스 생성 (AuthService)

**🎯 작업 목표:**
- 웹 프로젝트의 `authService.ts`를 참고하여 Flutter AuthService 생성
- 로그인, 회원가입, 로그아웃, 프로필 조회 기능 구현
- JWT 토큰 관리 (SharedPreferences)

**📚 참고한 웹 파일:**
- `src/app/api/authService.ts` - 인증 API 호출 로직
- `src/context/AuthContext.tsx` - 인증 상태 관리
- `src/types/index.ts` - 타입 정의

**✅ 생성된 파일:**

#### `auth_service.dart` - 인증 API 서비스
**위치:** `lib/data/repositories/auth_service.dart`

**구현된 메서드 (4개):**

1. **`signUp(UserSignUpRequest)`** - 회원가입
   - POST /users/signup
   - 웹: authService.ts의 signUp() 함수와 동일
   - 반환: UserResponse

2. **`login(UserLoginRequest)`** - 로그인
   - POST /users/login
   - 웹: authService.ts의 login() 함수와 동일
   - 흐름:
     1. 로그인 요청으로 JWT 토큰 획득
     2. 토큰을 SharedPreferences에 저장
     3. 토큰을 사용하여 전체 사용자 프로필 조회
     4. 전체 프로필 반환
   - 반환: UserResponse

3. **`fetchMyProfile()`** - 내 프로필 조회
   - GET /users/my
   - 웹: userService.ts의 fetchMyProfile() 함수와 동일
   - JWT 토큰 필요 (DioClient 인터셉터가 자동 추가)
   - 반환: UserResponse

4. **`logout()`** - 로그아웃
   - 웹: authService.ts의 logout() 함수와 동일
   - SharedPreferences에서 토큰 제거

**내부 헬퍼 메서드:**
- `_setAuthToken(String)` - 토큰 저장
- `_removeAuthToken()` - 토큰 제거
- `getAuthToken()` - 토큰 조회

**🔧 사용 방법:**
```dart
// 1. AuthService 인스턴스 생성
final dioClient = DioClient();
final authService = AuthService(dioClient);

// 2. 로그인
try {
  final loginRequest = UserLoginRequest(
    email: 'test@example.com',
    password: '1234',
  );
  final user = await authService.login(loginRequest);
  print('로그인 성공: ${user.name}');
} catch (e) {
  print('로그인 실패: $e');
}

// 3. 프로필 조회
final profile = await authService.fetchMyProfile();

// 4. 로그아웃
await authService.logout();
```

**🔄 웹 프로젝트와의 일치성:**
- ✅ 메서드명 동일 (login, signUp, logout, fetchMyProfile)
- ✅ API 호출 흐름 동일
- ✅ 에러 처리 방식 동일
- ✅ 토큰 관리 방식 동일 (localStorage → SharedPreferences)

**⏭️ 다음 작업:**
- [ ] LayoutService 생성 (레이아웃 저장/조회)
- [ ] 상태 관리 Provider 설정 (AuthProvider)
- [ ] 로그인 화면 구현

**💡 AI 협업 참고사항:**
- AuthService는 DioClient를 생성자로 받음 (의존성 주입)
- 모든 메서드는 async/await 사용
- 에러는 Exception으로 throw (백엔드 메시지 포함)
- JWT 토큰은 `jwtToken` 키로 SharedPreferences에 저장
- DioClient의 인터셉터가 자동으로 토큰을 모든 요청에 추가

- 모든 API 요청은 자동으로 `/api/v1` 접두사가 붙음
- 에러 핸들링은 `DioException`을 catch하여 처리

---

### 2025-12-11: API 서비스 클래스 생성 (LayoutService)

**🎯 작업 목표:**
- 웹 프로젝트의 `layoutService.ts`를 참고하여 Flutter LayoutService 생성
- 레이아웃 CRUD 작업 구현 (생성, 조회, 수정, 삭제)
- 웹과 동일한 API 엔드포인트 호출

**📚 참고한 웹 파일:**
- `src/app/api/layoutService.ts` - 레이아웃 API 호출 로직
- `src/types/index.ts` - LayoutSaveRequest, LayoutResponse 타입 정의

**✅ 생성된 파일:**

#### `layout_service.dart` - 레이아웃 API 서비스
**위치:** `lib/data/repositories/layout_service.dart`

**구현된 메서드 (5개):**

1. **`saveLayout(LayoutSaveRequest)`** - 레이아웃 저장
   - POST /api/v1/layouts
   - 웹: layoutService.ts의 saveLayout() 함수와 동일
   - 매개변수: name, layoutData, description, thumbnailImage, roomLayoutId
   - 반환: LayoutResponse

2. **`updateLayout(String id, LayoutSaveRequest)`** - 레이아웃 수정
   - PUT /api/v1/layouts/{id}
   - 웹: layoutService.ts의 updateLayout() 함수와 동일
   - 반환: LayoutResponse

3. **`getLayouts()`** - 레이아웃 목록 조회
   - GET /api/v1/layouts
   - 웹: layoutService.ts의 getLayouts() 함수와 동일
   - 반환: List<LayoutResponse>

4. **`deleteLayout(String id)`** - 레이아웃 삭제
   - DELETE /api/v1/layouts/{id}
   - 웹: layoutService.ts의 deleteLayout() 함수와 동일
   - 반환: void

5. **`getLayoutById(String id)`** - 레이아웃 상세 조회
   - GET /api/v1/layouts/{id}
   - 웹: layoutService.ts의 getLayoutById() 함수와 동일
   - 반환: LayoutResponse

**🔧 사용 방법:**
```dart
// 1. LayoutService 인스턴스 생성
final dioClient = DioClient();
final layoutService = LayoutService(dioClient);

// 2. 레이아웃 저장
final saveRequest = LayoutSaveRequest(
  name: '우리집 배치도',
  layoutData: jsonEncode(sceneData), // 3D 씬 JSON
  description: '2024년 이사 배치도',
  thumbnailImage: base64Image, // Base64 PNG
);
final savedLayout = await layoutService.saveLayout(saveRequest);

// 3. 레이아웃 목록 조회
final layouts = await layoutService.getLayouts();
for (var layout in layouts) {
  print('${layout.name} - ${layout.createdAt}');
}

// 4. 레이아웃 상세 조회
final layout = await layoutService.getLayoutById('layout-id-123');

// 5. 레이아웃 수정
final updateRequest = LayoutSaveRequest(
  name: '수정된 배치도',
  layoutData: jsonEncode(updatedSceneData),
);
final updatedLayout = await layoutService.updateLayout('layout-id-123', updateRequest);

// 6. 레이아웃 삭제
await layoutService.deleteLayout('layout-id-123');
```

**🔄 웹 프로젝트와의 일치성:**
- ✅ 메서드명 동일 (saveLayout, updateLayout, getLayouts, deleteLayout, getLayoutById)
- ✅ API 엔드포인트 동일
- ✅ 요청/응답 데이터 구조 동일
- ✅ 에러 처리 방식 동일

**📝 참고사항:**
- `analyzeLayout()` 메서드는 견적 관련 기능이므로 EstimateService에서 구현 예정
- 웹: POST /api/v1/estimates/analyze-logistics

**⏭️ 다음 작업:**
- [ ] 상태 관리 Provider 설정 (AuthProvider, LayoutProvider)
- [ ] 로그인 화면 구현
- [ ] 레이아웃 목록 화면 구현

**💡 AI 협업 참고사항:**
- LayoutService는 DioClient를 생성자로 받음 (의존성 주입)
- 모든 메서드는 async/await 사용
- 에러는 Exception으로 throw (백엔드 메시지 포함)
- JWT 토큰은 DioClient 인터셉터가 자동으로 추가
- 레이아웃 데이터는 JSON 문자열로 저장 (layoutData 필드)

---

### 2025-12-11: 로그인 화면 구현 (선택 + 개인)

**🎯 작업 목표:**
- 웹 프로젝트의 로그인 화면을 Flutter로 구현
- 3단계 로그인 플로우: 선택 → 개인 로그인 → 업체 로그인
- 모바일에 최적화된 스와이프 UI 적용

**📚 참고한 웹 파일:**
- `src/app/login/page.tsx` - 로그인 페이지 구조
- `src/app/login/components/LoginSplit.tsx` - 선택 화면
- `src/app/login/components/PersonalLogin.tsx` - 개인 로그인

**✅ 생성된 파일:**

#### 1. `login_selection_page.dart` - 로그인 선택 화면 (스와이프 UI)
**위치:** `lib/presentation/pages/login/login_selection_page.dart`

**주요 기능:**
- PageView를 사용한 좌우 스와이프 카드 UI
- 개인회원 / 업체회원 선택
- 페이지 인디케이터 (점 2개)
- 스와이프 힌트 텍스트
- 다음 카드 미리보기 (viewportFraction: 0.85)

**카드 구성:**
- 아이콘 (70×70)
- 타이틀 + 서브타이틀
- 설명 텍스트
- 주요 기능 3개 (체크 아이콘)
- CTA 버튼

**화면 오버플로우 해결:**
- 카드 패딩: 24 → 20
- 아이콘 크기: 80×80 → 70×70
- 간격 조정으로 3.9픽셀 오버플로우 해결

#### 2. `login_page.dart` - 개인 로그인 화면
**위치:** `lib/presentation/pages/login/login_page.dart`

**주요 기능:**
- 이메일/비밀번호 입력
- 유효성 검사 (이메일 형식, 필수 입력)
- AuthProvider 연동
- 로그인 성공 시 홈으로 이동
- 비밀번호 찾기 링크
- 회원가입 링크

**라우팅 구조:**
```dart
routes: {
  '/': (context) => MyHomePage(),
  '/login': (context) => LoginSelectionPage(), // 선택 화면
  '/login/personal': (context) => LoginPage(), // 개인 로그인
  // [TODO] '/login/company': CompanyLoginPage(),
}
```

**🔧 사용 방법:**
```dart
// 1. 홈에서 로그인 버튼 클릭
Navigator.pushNamed(context, '/login');

// 2. 선택 화면에서 개인/업체 카드 스와이프
// 3. 카드 클릭 시 해당 로그인 화면으로 이동

// 4. 로그인 처리
final authProvider = Provider.of<AuthProvider>(context, listen: false);
authProvider.login(user); // 상태 저장
Navigator.pushReplacementNamed(context, '/'); // 홈으로 이동
```

**🔄 웹 프로젝트와의 일치성:**
- ✅ 3단계 로그인 플로우 동일
- ✅ 선택 화면 카드 레이아웃 동일
- ✅ 개인 로그인 폼 구조 동일
- ✅ AuthProvider 상태 관리 동일
- ✅ 유효성 검사 로직 동일

**📱 모바일 최적화:**
- PageView 스와이프 UI (웹은 클릭)
- 카드 크기 자동 조정
- 오버플로우 방지
- 터치 최적화

**⏭️ 다음 작업:**
- [ ] 업체 로그인 화면 구현
- [ ] 홈 화면 개선 (로그인 상태 표시)
- [ ] 레이아웃 목록 화면 구현

**💡 AI 협업 참고사항:**
- PageView의 viewportFraction으로 다음 카드 미리보기
- 화면 오버플로우는 패딩/간격 조정으로 해결
- withOpacity() → withValues(alpha:)로 변경 (Flutter 최신 권장)
- const 키워드는 런타임 변수와 함께 사용 불가
- 모바일 UI는 터치 영역을 충분히 확보해야 함
