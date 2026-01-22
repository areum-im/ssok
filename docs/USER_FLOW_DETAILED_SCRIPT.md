# SSoK 사용자 흐름 상세 설명 대본

> **목적**: 웹 사용자 흐름 시연 시 사용할 상세 설명 대본  
> **대상**: 개인 사용자 / 파트너 업체 사용자  
> **범위**: 로그인 → 핵심 기능 사용 → 로그아웃

---

## 📱 1. 개인 사용자 (일반 고객) 흐름

### Step 1: 회원가입 및 로그인

#### 화면 시연

자, 먼저 개인 사용자 입장에서 시작하겠습니다.

메인 페이지에 접속하면 우측 상단에 "로그인" 버튼이 보입니다. 클릭하면 로그인 페이지로 이동합니다.

아직 계정이 없으니까 "회원가입" 버튼을 눌러보겠습니다.

#### 회원가입 과정

**입력 정보**:
- 이메일: user@example.com
- 비밀번호: ********
- 이름: 홍길동
- 연락처: 010-1234-5678
- 역할: 일반 사용자 (USER)

"회원가입" 버튼을 누르면...

#### 기술 스택 설명

**프론트엔드 (Next.js + React)**:
```
1. 사용자가 입력한 데이터를 React State로 관리합니다
2. 폼 검증: 이메일 형식, 비밀번호 강도, 필수 항목 체크
3. Axios를 통해 POST /api/v1/users/signup 호출
4. 요청 Body: { email, password, name, contact, role: "USER" }
```

**백엔드 (Spring Boot + Java)**:
```
1. UserController.signup() 메서드가 요청 받음
2. @Valid 어노테이션으로 DTO 검증 (이메일 중복 체크 등)
3. UserService.createUser() 호출
   - 비밀번호를 BCryptPasswordEncoder로 암호화
   - User 엔티티 생성 (role = "USER")
4. UserRepository.save() → MongoDB에 저장
5. 성공 응답 반환
```

**데이터베이스 (MongoDB)**:
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "email": "user@example.com",
  "password": "$2a$10$...", // BCrypt 해시
  "name": "홍길동",
  "contact": "010-1234-5678",
  "role": "USER",
  "createdAt": "2025-12-23T04:00:00Z"
}
```

회원가입이 완료되었습니다! 이제 로그인 페이지로 자동 이동합니다.

---

#### 로그인 과정

이메일과 비밀번호를 입력하고 "로그인" 버튼을 누르면...

#### 기술 스택 설명

**프론트엔드**:
```
1. POST /api/v1/users/login 호출
2. Body: { email, password }
```

**백엔드 (Spring Security + JWT)**:
```
1. UserController.login() 메서드 실행
2. AuthenticationManager.authenticate() 호출
   - CustomUserDetailsService.loadUserByUsername()
   - MongoDB에서 email로 사용자 조회
   - BCrypt로 비밀번호 검증
3. 인증 성공 시:
   - JwtTokenProvider.generateToken(user) 호출
   - JWT 생성 (HS256 알고리즘)
     - Header: { "alg": "HS256", "typ": "JWT" }
     - Payload: { "sub": "user@example.com", "role": "USER", "exp": ... }
     - Signature: HMACSHA256(header + payload, secret_key)
4. UserLoginResponse 반환
   { "token": "eyJhbGc...", "email": "user@example.com", "role": "USER" }
```

**프론트엔드 (토큰 저장)**:
```javascript
// authService.ts
const response = await axios.post('/api/v1/users/login', { email, password });
localStorage.setItem('jwtToken', response.data.token);
localStorage.setItem('userEmail', response.data.email);
localStorage.setItem('userRole', response.data.role);
```

로그인 성공! JWT 토큰이 localStorage에 저장되었습니다.

---

### Step 2: 3D 에디터에서 레이아웃 작성

#### 화면 시연

로그인 후 메인 페이지에서 "3D 에디터" 메뉴를 클릭합니다.

에디터 페이지(`/editor`)로 이동하면 3D 캔버스가 보입니다.

#### 기술 스택 설명

**프론트엔드 (Three.js + React)**:
```
1. useThreeSetup Hook 실행
   - Three.js Scene, Camera, Renderer 초기화
   - OrbitControls 설정 (카메라 회전/줌)
   - 조명 추가 (AmbientLight, DirectionalLight)

2. useModelLoader Hook
   - GLTFLoader로 public/models/*.glb 파일 로드
   - 가구 모델들을 메모리에 캐싱

3. useEditorState Hook
   - objects: 배치된 객체 배열 (useState)
   - selectedObjectId: 선택된 객체 ID (useState)
   - 객체 추가/삭제/수정 함수들
```

**Three.js 렌더링**:
```javascript
// ThreeDCanvas.tsx
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, width/height, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });

// 필요할 때만 렌더링 (성능 최적화)
const render = () => {
  renderer.render(scene, camera);
};

// OrbitControls change 이벤트에만 렌더링
controls.addEventListener('change', render);
```

---

#### DXF 파일 업로드

좌측 툴바에서 "도면 불러오기" 버튼을 클릭합니다.

DXF 파일을 선택하고 축척(1:100)을 입력합니다.

#### 기술 스택 설명

**프론트엔드 (dxf-parser)**:
```javascript
// DXF 파일 파싱
import DxfParser from 'dxf-parser';

const handleDxfUpload = async (file) => {
  const text = await file.text();
  const parser = new DxfParser();
  const dxf = parser.parseSync(text);
  
  // LINE, LWPOLYLINE 엔티티 추출
  const entities = dxf.entities.filter(e => 
    e.type === 'LINE' || e.type === 'LWPOLYLINE'
  );
  
  // 좌표를 Three.js 3D 벽으로 변환
  entities.forEach(entity => {
    if (entity.type === 'LINE') {
      const start = entity.vertices[0];
      const end = entity.vertices[1];
      
      // BoxGeometry로 벽 생성
      const length = Math.sqrt(
        Math.pow(end.x - start.x, 2) + 
        Math.pow(end.y - start.y, 2)
      );
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(length, 2.8, 0.2), // 길이, 높이, 두께
        new THREE.MeshStandardMaterial({ color: 0xcccccc })
      );
      
      // 위치 및 회전 설정
      wall.position.set(
        (start.x + end.x) / 2,
        1.4, // 높이 절반
        (start.y + end.y) / 2
      );
      wall.rotation.y = Math.atan2(end.y - start.y, end.x - start.x);
      
      scene.add(wall);
    }
  });
};
```

DXF 파일이 3D 벽체로 변환되었습니다!

---

#### 가구 배치

좌측 라이브러리에서 침대 모델을 드래그합니다.

#### 기술 스택 설명

**프론트엔드 (Three.js Raycaster)**:
```javascript
// 마우스 클릭 → 3D 공간 좌표 변환
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

const onMouseClick = (event) => {
  // 2D 화면 좌표 → 정규화된 좌표 (-1 ~ 1)
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  
  // Raycaster로 3D 공간에 광선 쏘기
  raycaster.setFromCamera(mouse, camera);
  
  // 바닥 평면과 교차점 찾기
  const intersects = raycaster.intersectObject(floorPlane);
  
  if (intersects.length > 0) {
    const position = intersects[0].point;
    
    // 가구 모델 복제 및 배치
    const furniture = selectedModel.clone();
    furniture.position.copy(position);
    scene.add(furniture);
    
    // State 업데이트
    setObjects(prev => [...prev, {
      id: Date.now(),
      modelId: 'bed',
      position: { x: position.x, y: position.y, z: position.z },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 }
    }]);
  }
};
```

침대가 배치되었습니다!

---

#### 객체 조작 (이동/회전)

배치된 침대를 클릭하면 기즈모(Gizmo)가 나타납니다.

#### 기술 스택 설명

**프론트엔드 (TransformControls)**:
```javascript
import { TransformControls } from 'three/examples/jsm/controls/TransformControls';

const transformControls = new TransformControls(camera, renderer.domElement);
scene.add(transformControls);

// 객체 선택 시
const onObjectClick = (object) => {
  transformControls.attach(object); // 기즈모 붙이기
  transformControls.setMode('translate'); // 이동 모드
  
  // 기즈모 변경 이벤트
  transformControls.addEventListener('change', () => {
    render(); // 렌더링
    
    // State 업데이트
    updateObjectPosition(object.id, {
      x: object.position.x,
      y: object.position.y,
      z: object.position.z
    });
  });
};

// 모드 전환
transformControls.setMode('rotate'); // 회전 모드
transformControls.setMode('scale');  // 크기 조절 모드
```

기즈모로 침대를 이동시키고 회전시켰습니다!

---

### Step 3: 레이아웃 저장

모든 가구 배치가 끝났으니 "레이아웃 저장" 버튼을 클릭합니다.

#### 기술 스택 설명

**프론트엔드 (State → JSON)**:
```javascript
// useEditorState.ts
const handleSaveLayout = async () => {
  const layoutData = JSON.stringify(objects); // 객체 배열을 JSON으로
  
  const request = {
    name: "우리집 배치도",
    layoutData: layoutData,
    description: "완성!"
  };
  
  // API 호출
  await layoutService.saveLayout(request);
};
```

**프론트엔드 (Axios + JWT)**:
```javascript
// layoutService.ts
import axios from './authConfig'; // JWT 인터셉터 포함된 axios

export const saveLayout = async (request) => {
  const response = await axios.post('/api/v1/layouts', request);
  return response.data;
};

// authConfig.ts - Axios 인터셉터
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('jwtToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

**백엔드 (Spring Security Filter)**:
```java
// JwtAuthenticationFilter.java
@Override
protected void doFilterInternal(HttpServletRequest request, ...) {
    // 1. Authorization 헤더에서 JWT 추출
    String authHeader = request.getHeader("Authorization");
    String token = authHeader.substring(7); // "Bearer " 제거
    
    // 2. JWT 검증
    if (jwtTokenProvider.validateToken(token)) {
        // 3. 토큰에서 이메일 추출
        String email = jwtTokenProvider.getEmailFromToken(token);
        
        // 4. User 조회
        User user = userRepository.findByEmail(email);
        
        // 5. SecurityContext에 저장
        Authentication auth = new UsernamePasswordAuthenticationToken(
            user, null, user.getAuthorities()
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
    }
    
    filterChain.doFilter(request, response);
}
```

**백엔드 (Controller → Service → Repository)**:
```java
// LayoutController.java
@PostMapping("/api/v1/layouts")
public ResponseEntity<LayoutResponse> saveLayout(
    @Valid @RequestBody LayoutSaveRequest request,
    @AuthenticationPrincipal User user  // SecurityContext에서 자동 주입
) {
    LayoutResponse response = layoutService.saveLayout(request, user.getId());
    return ResponseEntity.ok(response);
}

// LayoutService.java
@Service
public class LayoutService {
    public LayoutResponse saveLayout(LayoutSaveRequest request, String userId) {
        Layout layout = Layout.builder()
            .userId(userId)
            .name(request.getName())
            .layoutData(request.getLayoutData()) // JSON String
            .description(request.getDescription())
            .build();
        
        Layout saved = layoutRepository.save(layout); // MongoDB 저장
        return LayoutResponse.from(saved);
    }
}
```

**데이터베이스 (MongoDB)**:
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "userId": "507f1f77bcf86cd799439011",
  "name": "우리집 배치도",
  "layoutData": "[{\"id\":1,\"modelId\":\"bed\",\"position\":{\"x\":0,\"y\":0,\"z\":0}}]",
  "description": "완성!",
  "createdAt": "2025-12-23T05:00:00Z",
  "updatedAt": "2025-12-23T05:00:00Z"
}
```

레이아웃이 MongoDB에 저장되었습니다!

---

### Step 4: 견적 요청

이제 견적 요청 페이지(`/request`)로 이동합니다.

#### 화면 시연

저장된 레이아웃 목록에서 "우리집 배치도"를 선택합니다.

**입력 정보**:
- 출발지: 서울특별시 강남구 테헤란로 123
- 도착지: 경기도 성남시 분당구 판교역로 456
- 이사 날짜: 2025-11-15
- 출발지 건물 정보:
  - 층수: 5층
  - 엘리베이터: 있음
  - 주차: 불가능
- 도착지 건물 정보:
  - 층수: 3층
  - 엘리베이터: 있음
  - 주차: 가능
- 추가 요청사항: "깨지기 쉬운 물건 많습니다"

"견적 요청" 버튼을 클릭합니다.

#### 기술 스택 설명

**프론트엔드**:
```javascript
const handleSubmit = async () => {
  const request = {
    layoutId: selectedLayout.id,
    sourceAddress: "서울특별시 강남구 테헤란로 123",
    destinationAddress: "경기도 성남시 분당구 판교역로 456",
    movingDate: "2025-11-15",
    sourceBuildingInfo: {
      floor: 5,
      hasElevator: true,
      parkingAvailable: false
    },
    destinationBuildingInfo: {
      floor: 3,
      hasElevator: true,
      parkingAvailable: true
    },
    additionalRequests: "깨지기 쉬운 물건 많습니다"
  };
  
  await estimateService.createEstimateRequest(request);
};
```

**백엔드 (Spring Boot)**:
```java
// EstimateRequestController.java
@PostMapping("/api/v1/estimates")
public ResponseEntity<EstimateRequestResponse> createEstimate(
    @Valid @RequestBody EstimateRequestSaveRequest request,
    @AuthenticationPrincipal User user
) {
    EstimateRequestResponse response = estimateService.create(request, user.getId());
    return ResponseEntity.ok(response);
}

// EstimateRequestService.java
public EstimateRequestResponse create(EstimateRequestSaveRequest request, String userId) {
    // 1. Layout 조회
    Layout layout = layoutRepository.findById(request.getLayoutId());
    
    // 2. layoutData에서 물량 계산
    List<Object> objects = parseLayoutData(layout.getLayoutData());
    double totalVolume = calculateVolume(objects); // CBM 계산
    
    // 3. FastAPI 호출 - Gemini AI 난이도 분석
    GeminiRequestAnalysisResult aiResult = callGeminiAI(request, totalVolume);
    
    // 4. EstimateRequest 저장
    EstimateRequest estimate = EstimateRequest.builder()
        .userId(userId)
        .layoutId(request.getLayoutId())
        .sourceAddress(request.getSourceAddress())
        .destinationAddress(request.getDestinationAddress())
        .movingDate(request.getMovingDate())
        .additionalRequests(request.getAdditionalRequests())
        .totalVolume(totalVolume)
        .classifiedTags(aiResult.getClassifiedTags()) // AI 태그
        .summarizedRequests(aiResult.getSummarizedRequests()) // AI 요약
        .status("PENDING")
        .build();
    
    return EstimateRequestResponse.from(estimateRepository.save(estimate));
}
```

**AI 서버 (FastAPI + Gemini AI)**:
```python
# fastapi-server/router.py
@router.post("/api/analyze-request-complexity")
async def analyze_request_complexity(request: ComplexityAnalysisRequest):
    # Gemini AI 프롬프트 생성
    prompt = f"""
    다음 이사 견적 요청을 분석하여 작업 난이도 태그와 요약을 생성하세요.
    
    추가 요청사항: {request.additionalRequests}
    총 물량: {request.volumeInfo}
    출발지: {request.fromBuildingInfo.floor}층, 엘리베이터 {'있음' if request.fromBuildingInfo.isElevatorAvailable else '없음'}
    도착지: {request.toBuildingInfo.floor}층, 엘리베이터 {'있음' if request.toBuildingInfo.isElevatorAvailable else '없음'}
    
    JSON 형식으로 응답:
    {{
      "classifiedTags": ["태그1", "태그2", ...],
      "summarizedRequests": "요약 문장"
    }}
    """
    
    # Gemini AI 호출
    model = genai.GenerativeModel('gemini-1.5-pro')
    response = model.generate_content(prompt)
    
    # JSON 파싱
    result = json.loads(response.text)
    
    return GeminiRequestAnalysisResult(
        classifiedTags=result['classifiedTags'],
        summarizedRequests=result['summarizedRequests']
    )
```

**Gemini AI 응답 예시**:
```json
{
  "classifiedTags": [
    "엘리베이터 없음",
    "깨지기 쉬운 물건",
    "중형 물량"
  ],
  "summarizedRequests": "5층에서 3층으로 이동, 깨지기 쉬운 물건 포장 주의 필요"
}
```

**데이터베이스 (MongoDB)**:
```json
{
  "_id": "507f1f77bcf86cd799439020",
  "userId": "507f1f77bcf86cd799439011",
  "layoutId": "507f1f77bcf86cd799439012",
  "sourceAddress": "서울특별시 강남구 테헤란로 123",
  "destinationAddress": "경기도 성남시 분당구 판교역로 456",
  "movingDate": "2025-11-15",
  "additionalRequests": "깨지기 쉬운 물건 많습니다",
  "totalVolume": 15.5,
  "classifiedTags": ["엘리베이터 없음", "깨지기 쉬운 물건", "중형 물량"],
  "summarizedRequests": "5층에서 3층으로 이동, 깨지기 쉬운 물건 포장 주의 필요",
  "status": "PENDING",
  "createdAt": "2025-12-23T06:00:00Z"
}
```

견적 요청이 완료되었습니다! AI가 난이도를 분석해서 태그를 달아줬습니다.

---

### Step 5: 견적 확인 및 선택

며칠 후, 파트너들이 견적을 제출했다고 가정하겠습니다.

견적 목록 페이지(`/resultList`)로 이동합니다.

#### 화면 시연

여러 업체의 견적이 보입니다. 하나를 클릭해서 상세 페이지로 이동합니다.

#### 기술 스택 설명

**프론트엔드**:
```javascript
// 견적 목록 조회
useEffect(() => {
  const fetchQuotes = async () => {
    const quotes = await quoteService.getMyQuotes();
    setQuotes(quotes);
  };
  fetchQuotes();
}, []);
```

**백엔드**:
```java
// QuoteController.java
@GetMapping("/api/v1/quotes")
public ResponseEntity<List<QuoteResponse>> getMyQuotes(
    @AuthenticationPrincipal User user
) {
    List<Quote> quotes = quoteRepository.findByUserId(user.getId());
    return ResponseEntity.ok(quotes.stream()
        .map(QuoteResponse::from)
        .collect(Collectors.toList()));
}
```

견적 상세 페이지에서 **Gemini AI 코멘트**가 보입니다!

#### AI 견적 적정성 분석

**백엔드 → FastAPI 호출**:
```java
// QuoteService.java
public String analyzePriceAdequacy(Quote quote) {
    PriceAnalysisRequest request = PriceAnalysisRequest.builder()
        .quotePrice(quote.getAmount())
        .totalVolume(quote.getEstimateRequest().getTotalVolume())
        .distanceKm(calculateDistance(quote))
        .classifiedTags(quote.getEstimateRequest().getClassifiedTags())
        .build();
    
    return geminiClient.analyzePriceAdequacy(request);
}
```

**AI 서버 (FastAPI)**:
```python
@router.post("/api/analyze-price-adequacy")
async def analyze_price_adequacy(request: PriceAnalysisRequest):
    prompt = f"""
    다음 이사 견적이 적정한지 분석하세요.
    
    견적 금액: {request.quotePrice}원
    총 물량: {request.totalVolume} CBM
    이동 거리: {request.distanceKm} km
    난이도 태그: {', '.join(request.classifiedTags)}
    
    한 문장으로 적정성을 평가하세요.
    """
    
    model = genai.GenerativeModel('gemini-1.5-pro')
    response = model.generate_content(prompt)
    
    return {"result": response.text}
```

**AI 응답 예시**:
"이 조건에서 100만원은 합리적인 가격입니다."

마음에 드는 견적을 선택하고 "선택하기" 버튼을 클릭합니다.

선입금 10% 결제 페이지로 이동합니다. (Toss Payments API 연동)

---

### Step 6: 로그아웃

우측 상단 프로필 메뉴에서 "로그아웃" 버튼을 클릭합니다.

#### 기술 스택 설명

**프론트엔드**:
```javascript
const handleLogout = () => {
  // localStorage에서 토큰 삭제
  localStorage.removeItem('jwtToken');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userRole');
  
  // 메인 페이지로 리다이렉트
  router.push('/');
};
```

로그아웃 완료! 개인 사용자의 전체 흐름이 끝났습니다.

---

## 🏢 2. 파트너 업체 사용자 흐름

### Step 1: 파트너 회원가입 및 로그인

#### 화면 시연

파트너 회원가입 페이지로 이동합니다.

#### 회원가입 과정

**입력 정보**:
- 이메일: partner@company.com
- 비밀번호: ********
- 이름: 김사장
- 연락처: 010-9876-5432
- 역할: 파트너 업체 (VENDOR)
- **추가 정보**:
  - 회사명: 믿음직한 이사
  - 사업자등록번호: 123-45-67890
  - 서비스 지역: ["서울", "경기"]

"회원가입" 버튼을 클릭합니다.

#### 기술 스택 설명

**프론트엔드**:
```javascript
const request = {
  email: "partner@company.com",
  password: "********",
  name: "김사장",
  contact: "010-9876-5432",
  role: "VENDOR",
  companyName: "믿음직한 이사",
  businessRegistrationNumber: "123-45-67890",
  serviceAreas: ["서울", "경기"]
};

await authService.signup(request);
```

**백엔드**:
```java
// UserService.java
public User createUser(UserSignUpRequest request) {
    // 비밀번호 암호화
    String encodedPassword = passwordEncoder.encode(request.getPassword());
    
    User user = User.builder()
        .email(request.getEmail())
        .password(encodedPassword)
        .name(request.getName())
        .contact(request.getContact())
        .role(Role.valueOf(request.getRole())) // VENDOR
        .companyName(request.getCompanyName()) // 파트너 전용
        .businessRegistrationNumber(request.getBusinessRegistrationNumber())
        .serviceAreas(request.getServiceAreas())
        .build();
    
    return userRepository.save(user);
}
```

**데이터베이스 (MongoDB)**:
```json
{
  "_id": "507f1f77bcf86cd799439050",
  "email": "partner@company.com",
  "password": "$2a$10$...",
  "name": "김사장",
  "contact": "010-9876-5432",
  "role": "VENDOR",
  "companyName": "믿음직한 이사",
  "businessRegistrationNumber": "123-45-67890",
  "serviceAreas": ["서울", "경기"],
  "createdAt": "2025-12-23T07:00:00Z"
}
```

회원가입 완료! 로그인합니다.

로그인 과정은 개인 사용자와 동일하지만, JWT Payload에 role이 "VENDOR"로 들어갑니다.

---

### Step 2: 파트너 대시보드

로그인 후 파트너 대시보드(`/partnerDashboard`)로 이동합니다.

#### 화면 시연

신규 견적 요청 목록이 보입니다.

#### 기술 스택 설명

**프론트엔드**:
```javascript
useEffect(() => {
  const fetchRequests = async () => {
    const requests = await estimateService.getNewRequests();
    setRequests(requests);
  };
  fetchRequests();
}, []);
```

**백엔드**:
```java
// EstimateRequestController.java
@GetMapping("/api/v1/estimates/new")
public ResponseEntity<List<EstimateRequestResponse>> getNewRequests(
    @AuthenticationPrincipal User vendor
) {
    // VENDOR 역할 확인
    if (!vendor.getRole().equals(Role.VENDOR)) {
        throw new ForbiddenException("파트너만 접근 가능합니다");
    }
    
    // 서비스 지역에 맞는 견적 요청만 조회
    List<EstimateRequest> requests = estimateRepository
        .findByStatusAndServiceArea("PENDING", vendor.getServiceAreas());
    
    return ResponseEntity.ok(requests.stream()
        .map(EstimateRequestResponse::from)
        .collect(Collectors.toList()));
}
```

---

### Step 3: 견적 요청 상세 확인

하나의 견적 요청을 클릭합니다.

#### 화면 시연

고객이 만든 **3D 배치도**가 보입니다!

AI 난이도 분석 결과도 보입니다:
- 태그: ["엘리베이터 없음", "깨지기 쉬운 물건", "중형 물량"]
- 요약: "5층에서 3층으로 이동, 깨지기 쉬운 물건 포장 주의 필요"

#### 기술 스택 설명

**프론트엔드 (3D 뷰어)**:
```javascript
// 저장된 layoutData 불러오기
const layout = await layoutService.getLayout(request.layoutId);
const objects = JSON.parse(layout.layoutData);

// Three.js로 다시 렌더링
objects.forEach(obj => {
  const model = loadedModels[obj.modelId].clone();
  model.position.set(obj.position.x, obj.position.y, obj.position.z);
  model.rotation.set(obj.rotation.x, obj.rotation.y, obj.rotation.z);
  model.scale.set(obj.scale.x, obj.scale.y, obj.scale.z);
  scene.add(model);
});
```

파트너는 3D 배치도를 보고 정확한 물량을 파악할 수 있습니다!

---

### Step 4: 견적 제출

견적 금액과 정보를 입력합니다.

#### 화면 시연

**입력 정보**:
- 견적 금액: 1,000,000원
- 예상 소요 시간: 4시간
- 투입 인력: 3명
- 고객에게 전달할 메시지: "깨지기 쉬운 물건은 에어캡으로 꼼꼼히 포장하겠습니다."

"견적 제출" 버튼을 클릭합니다.

#### 기술 스택 설명

**프론트엔드**:
```javascript
const handleSubmitQuote = async () => {
  const quote = {
    estimateRequestId: request.id,
    amount: 1000000,
    estimatedTime: 4,
    workers: 3,
    vendorMessage: "깨지기 쉬운 물건은 에어캡으로 꼼꼼히 포장하겠습니다."
  };
  
  await quoteService.submitQuote(quote);
};
```

**백엔드**:
```java
// QuoteController.java
@PostMapping("/api/v1/quotes")
public ResponseEntity<QuoteResponse> submitQuote(
    @Valid @RequestBody QuoteSubmitRequest request,
    @AuthenticationPrincipal User vendor
) {
    Quote quote = Quote.builder()
        .estimateRequestId(request.getEstimateRequestId())
        .vendorId(vendor.getId())
        .amount(request.getAmount())
        .estimatedTime(request.getEstimatedTime())
        .workers(request.getWorkers())
        .vendorMessage(request.getVendorMessage())
        .status("PENDING")
        .build();
    
    Quote saved = quoteRepository.save(quote);
    
    // 고객에게 알림 (WebSocket 또는 이메일)
    notificationService.notifyCustomer(saved);
    
    return ResponseEntity.ok(QuoteResponse.from(saved));
}
```

**데이터베이스 (MongoDB)**:
```json
{
  "_id": "507f1f77bcf86cd799439060",
  "estimateRequestId": "507f1f77bcf86cd799439020",
  "vendorId": "507f1f77bcf86cd799439050",
  "amount": 1000000,
  "estimatedTime": 4,
  "workers": 3,
  "vendorMessage": "깨지기 쉬운 물건은 에어캡으로 꼼꼼히 포장하겠습니다.",
  "status": "PENDING",
  "createdAt": "2025-12-23T08:00:00Z"
}
```

견적 제출 완료! 고객에게 알림이 갑니다.

---

### Step 5: 이사 완료 처리

고객이 견적을 선택하고 선입금을 결제했습니다.

이사 당일, 작업을 완료한 후 "이사 완료 처리" 버튼을 클릭합니다.

#### 화면 시연

완료 사진을 업로드하고 메시지를 입력합니다.

"이사 완료 처리" 버튼을 클릭합니다.

#### 기술 스택 설명

**프론트엔드 (이미지 업로드)**:
```javascript
const handleComplete = async () => {
  // 이미지를 Base64로 변환
  const base64Image = await fileToBase64(completionPhoto);
  
  const request = {
    estimateId: estimate.id,
    completionPhoto: base64Image,
    completionMessage: "안전하게 이사 완료했습니다!"
  };
  
  await estimateService.completeMove(request);
};
```

**백엔드**:
```java
// EstimateRequestController.java
@PostMapping("/api/v1/estimates/{id}/complete")
public ResponseEntity<Void> completeMove(
    @PathVariable String id,
    @RequestBody MoveCompletionRequest request,
    @AuthenticationPrincipal User vendor
) {
    EstimateRequest estimate = estimateRepository.findById(id);
    
    // 이미지 저장 (AWS S3 또는 로컬)
    String imageUrl = imageService.saveImage(request.getCompletionPhoto());
    
    estimate.setStatus("MOVE_COMPLETED");
    estimate.setCompletionPhotoUrl(imageUrl);
    estimate.setCompletionMessage(request.getCompletionMessage());
    estimateRepository.save(estimate);
    
    // 고객에게 알림
    notificationService.notifyMoveCompleted(estimate);
    
    return ResponseEntity.ok().build();
}
```

이사 완료 처리가 되었습니다! 고객이 잔금을 결제하면 거래가 완료됩니다.

---

### Step 6: 로그아웃

파트너도 우측 상단에서 "로그아웃" 버튼을 클릭합니다.

로그아웃 과정은 개인 사용자와 동일합니다.

---

## 🎯 전체 기술 스택 요약

### 프론트엔드 (Next.js + React + TypeScript)
- **UI 프레임워크**: Next.js 15, React 19
- **3D 렌더링**: Three.js 0.180
- **상태 관리**: React Hooks (useState, useEffect, Custom Hooks)
- **HTTP 통신**: Axios (JWT 인터셉터 포함)
- **스타일링**: Tailwind CSS
- **DXF 파싱**: dxf-parser
- **이미지 캡처**: html2canvas

### 백엔드 (Spring Boot + Java)
- **프레임워크**: Spring Boot 3.5.6, Java 17
- **보안**: Spring Security 6, JWT (HS256)
- **비밀번호 암호화**: BCryptPasswordEncoder
- **데이터베이스**: Spring Data MongoDB
- **API 문서화**: Swagger (OpenAPI)

### AI 서버 (FastAPI + Python)
- **프레임워크**: FastAPI
- **AI 모델**: Gemini AI 1.5 Pro
- **기능**: 
  - 견적 난이도 분석
  - 견적 적정성 검증
  - 슬로건 최적화

### 데이터베이스 (MongoDB)
- **타입**: NoSQL (Document-Oriented)
- **컬렉션**: users, layouts, estimate_requests, quotes

### 결제 (Toss Payments API)
- 선입금 10% / 잔금 90% 분리 결제

---

**이상으로 개인 사용자와 파트너 업체 사용자의 전체 흐름 설명을 마치겠습니다!** 🎉
