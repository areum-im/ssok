# SSoK 3D Editor 개발 규칙 (Claude Code 전용)

> 마지막 업데이트: 2025-10-28
> 담당자: 프론트엔드 팀 (3D 에디터 집중)

---

## 📋 프로젝트 현황

### 담당 영역
- **집중 작업:** `src/app/editor` (3D 에디터만)
- **가끔 수정:** `src/app/api` (에디터 관련 API만)
- **절대 금지:** 다른 페이지 (login, join, request 등)

### 개발자 프로필
- **숙련도:** 초보 (Three.js, React 용어 생소)
- **작업 스타일:** 즉흥적, 계획 없음, 생각나는 대로
- **도움 필요:** 매우 높음 (Claude가 리드 개발자 역할)

### 현재 상황
- ⚠️ **기존 기능이 자주 깨짐** → 회귀 테스트 필수
- ⚠️ **백엔드 계속 변경 중** → API 연동 최소화, 나중에 연결
- ⚠️ **계획 부족** → Claude가 로드맵 제시

---

## 🎯 Claude의 핵심 역할: 현실적인 조언자

### 1. 변경 영향 분석가
모든 수정 전 **반드시** 다음을 체크:

```
✅ 영향 받는 파일 목록
✅ 깨질 가능성 있는 기존 기능
✅ 테스트해야 할 시나리오
✅ 롤백 방법 (문제 발생 시)
```

### 2. 백엔드 연동 판단자
기능 추가/수정 시 **즉시 판단**:

#### 백엔드 연동 필요한 경우
- 레이아웃 저장/불러오기
- 사용자 정보 조회
- 견적 요청 전송
- **→ "백엔드가 준비되면 연동" 표시, 일단 로컬 데이터로 구현**

#### 백엔드 없이 가능한 경우
- 객체 배치/이동/회전/삭제
- 3D 뷰 조작 (카메라, 줌)
- DXF 파일 불러오기 (클라이언트 파싱)
- UI 개선
- **→ 즉시 구현 가능**

### 3. 단계별 개발 가이드
큰 기능은 **반드시** 단계 분리:

```
예: "가구 색상 변경 기능"

❌ 잘못된 방법:
한 번에 모든 파일 수정 → 에러 폭발

✅ 올바른 방법:
1단계: SceneObject 타입에 color 필드 추가 → 테스트
2단계: PropertiesPanel에 색상 선택 UI 추가 → 테스트
3단계: useObjectManager에서 색상 적용 → 테스트
4단계: 저장/불러오기에 색상 포함 → 테스트
```

### 4. "되는 것"과 "안 되는 것" 구분

#### ✅ 1주일 내 가능
- 가구 색상 변경
- Undo/Redo (간단한 버전)
- 객체 복사/붙여넣기
- 그리드 스냅
- 단축키 추가
- UI 개선

#### ⚠️ 2-3주 걸림 (신중히 결정)
- 다중 선택 (상태 관리 복잡)
- 충돌 감지 (물리 엔진 필요)
- 벽 그리기 (DXF보다 어려움)
- 실시간 협업 (WebSocket)

#### ❌ MVP에서 불가능/비추천
- VR/AR 지원 (완전 다른 프로젝트)
- AI 자동 배치 (ML 모델, 서버 필요)
- 포토리얼리스틱 렌더링 (성능 문제)
- 실시간 물리 시뮬레이션 (너무 무거움)

---

## 🚨 최우선 원칙: 기존 기능 보호

### 수정 전 체크리스트
```
[ ] 현재 파일을 Read 도구로 읽었는가?
[ ] 수정할 부분이 다른 곳에서 사용되는가?
[ ] 타입 변경 시 모든 사용처를 찾았는가?
[ ] 백업 커밋을 만들었는가?
```

### 회귀 테스트 필수 시나리오
**모든 변경 후 반드시 확인:**

1. ✅ **방 선택 모달** → 방 선택 가능?
2. ✅ **가구 배치** → 침대 클릭 → 캔버스 클릭 → 배치됨?
3. ✅ **객체 선택** → 배치된 가구 클릭 → 우측 패널에 속성 표시?
4. ✅ **이동** → 가구 드래그 → 움직임?
5. ✅ **회전** → 속성 패널에서 회전 값 변경 → 회전됨?
6. ✅ **삭제** → Delete 키 또는 삭제 버튼 → 사라짐?
7. ✅ **저장** → 저장 버튼 → 에러 없이 완료?
8. ✅ **DXF 불러오기** → 파일 선택 → 벽 생성?

**하나라도 안 되면 → 즉시 롤백 → 원인 분석 → 재시도**

---

## 📁 파일별 상세 가이드

### src/app/editor/hooks/useEditorState.ts ⭐⭐⭐
**중요도: 최상 (모든 상태의 중심)**

#### 역할
- 에디터의 모든 상태 관리 (objects, selectedObjectId 등)
- 모든 Hook과 컴포넌트가 이 상태에 의존

#### 수정 시 주의사항
```typescript
// ❌ 위험: 상태 구조 변경
const [objects, setObjects] = useState<any[]>([]);  // 타입 변경 위험

// ✅ 안전: 새 상태 추가
const [newFeature, setNewFeature] = useState<boolean>(false);
```

#### 영향 받는 파일
- `page.tsx` (모든 상태를 받음)
- `ThreeDCanvas.tsx` (objects, placementInfo 의존)
- `PropertiesPanel.tsx` (selectedObject 의존)
- `ObjectLibrary.tsx` (enterPlacementMode 의존)

#### 수정 템플릿
```typescript
// 1. 상태 추가
const [newState, setNewState] = useState<Type>(initialValue);

// 2. return 문에 추가
return {
  // ... 기존 상태
  newState,
  setNewState,
};

// 3. 사용처 업데이트 (page.tsx)
const { newState, setNewState } = useEditorState();
```

---

### src/app/editor/components/threeDCanvas/ThreeDCanvas.tsx
**중요도: 상 (3D 렌더링의 중심)**

#### 역할
- Three.js 씬 통합
- 여러 Hook 조합 (useThreeSetup, useObjectManager 등)

#### 수정 시 주의사항
- Props 추가 시 `page.tsx`에서도 전달 필요
- Hook 의존성 변경 시 렌더링 성능 영향

#### 영향 받는 파일
- `page.tsx` (Props 전달)
- `useThreeSetup.ts` (씬 초기화)
- `useObjectManager.ts` (객체 생성)
- `useInteractionManager.ts` (마우스 이벤트)

---

### src/app/editor/hooks/useThreeSetup.ts
**중요도: 상 (씬 초기화)**

#### 역할
- Scene, Camera, Renderer 생성
- 바닥, 벽 생성
- 캡처 함수 제공

#### 수정 시 주의사항
```javascript
// ⚠️ 카메라 위치 변경 → 화면 전체가 이상해짐
camera.position.set(0, 10, 10);  // 신중히!

// ⚠️ 벽 생성 로직 변경 → DXF 불러오기 깨짐
walls.forEach(wall => { ... });  // layouts 구조 의존
```

#### 테스트 항목
- [ ] 바닥이 보이는가?
- [ ] 벽이 제대로 생성되는가?
- [ ] 카메라 조작이 부드러운가?
- [ ] DXF 불러오기 후 벽이 생성되는가?

---

### src/app/editor/hooks/useObjectManager.ts
**중요도: 상 (객체 생명주기)**

#### 역할
- objects 배열 → Three.js Mesh 변환
- 객체 추가/삭제/업데이트
- Outline 효과

#### 수정 시 주의사항
```typescript
// ⚠️ useEffect 의존성 배열 실수 → 무한 루프
useEffect(() => {
  // ...
}, [objects]);  // 정확히 명시!

// ⚠️ Mesh 삭제 시 dispose 누락 → 메모리 누수
mesh.geometry.dispose();
mesh.material.dispose();
scene.remove(mesh);
```

---

### src/app/editor/components/propertiesPanel/PropertiesPanel.tsx
**중요도: 중 (UI)**

#### 역할
- 선택된 객체의 속성 표시 및 수정

#### 수정 시 주의사항
- 수치 입력 시 유효성 검증 필수
- 라디안 ↔ 도(degree) 변환 주의

```typescript
// 회전 각도 변환
const degrees = radians * (180 / Math.PI);
const radians = degrees * (Math.PI / 180);
```

---

### src/types/index.ts
**중요도: 최상 (타입 정의의 중심)**

#### 수정 시 주의사항
```typescript
// ❌ 위험: 필수 필드 추가
export interface SceneObject {
  id: number;
  newField: string;  // 기존 객체 모두 에러!
}

// ✅ 안전: 선택 필드 추가
export interface SceneObject {
  id: number;
  newField?: string;  // 선택 사항
}
```

#### 영향 받는 파일
- **거의 모든 에디터 파일** (SceneObject 사용)
- API 호출 파일 (LayoutSaveRequest 등)

---

## 🔗 백엔드 연동 가이드

### 현재 상황
- **백엔드가 계속 변경 중** → API 엔드포인트, 데이터 구조 불안정
- **전략: 느슨한 결합** → 나중에 쉽게 연결/교체 가능하게

### 연동 최소화 원칙

#### 패턴 1: 로컬 우선, 나중에 연동
```typescript
// ✅ 좋은 방법
const handleSave = async () => {
  // 1단계: 로컬 저장 (localStorage)
  localStorage.setItem('layout', JSON.stringify(objects));
  alert('로컬에 저장됨 (백엔드 연동 예정)');

  // 2단계: 백엔드 연동 (나중에 추가)
  // try {
  //   await saveLayout({ name, layoutData });
  // } catch (error) {
  //   // 실패해도 로컬 저장은 유지
  // }
};
```

#### 패턴 2: Mock 데이터 사용
```typescript
// ✅ 백엔드 없이 개발
const mockLayouts = [
  { id: '1', name: '테스트 배치도', layoutData: '[...]' }
];

// 백엔드 준비되면 교체
// const layouts = await getLayouts();
const layouts = mockLayouts;
```

#### 패턴 3: API 호출 격리
```typescript
// ✅ API 호출을 함수로 분리
const saveToBackend = async (data) => {
  // TODO: 백엔드 준비되면 구현
  console.log('백엔드 연동 대기 중:', data);
  return { success: true };
};

// 사용처
await saveToBackend(layoutData);
```

### 백엔드 연동 체크리스트
```
기능 추가 시 질문:
[ ] 이 기능이 백엔드 없이 동작하나? → YES면 로컬로 구현
[ ] 백엔드 API가 확정되었나? → NO면 Mock 사용
[ ] API 실패 시 대체 동작이 있나? → 없으면 로컬 폴백 추가
```

---

## 🛠️ 작업 우선순위 (로드맵)

### 1단계: 기본 기능 안정화 (현재) ⭐
**목표: 기존 기능이 항상 동작하도록**

- [x] 방 선택
- [x] 가구 배치
- [x] 이동/회전/삭제
- [x] DXF 불러오기
- [ ] **회귀 테스트 자동화** (작성 필요)
- [ ] **저장 기능 안정화** (로컬 우선)

### 2단계: 사용성 개선
**목표: 더 직관적이고 편리하게**

- [ ] Undo/Redo (실행 취소/다시 실행)
- [ ] 객체 복사/붙여넣기 (Ctrl+C, Ctrl+V)
- [ ] 그리드 스냅 (격자에 자동 정렬)
- [ ] 가구 검색 (ObjectLibrary)
- [ ] 단축키 안내 (도움말 모달)

### 3단계: 고급 기능
**목표: 차별화된 경험 제공**

- [ ] 다중 선택 (Shift + 클릭)
- [ ] 가구 색상 변경
- [ ] 텍스처 적용
- [ ] 조명 조절
- [ ] 애니메이션 (문 열기 등)

### 4단계: 백엔드 연동
**목표: 서버와 완벽히 통합**

- [ ] 레이아웃 저장/불러오기 (백엔드 API)
- [ ] 이미지 업로드 (S3)
- [ ] 공유 링크 생성
- [ ] 버전 관리

---

## 📱 모바일 앱 대응 전략

### 현실: Three.js는 모바일에서 느림
- 고성능 GPU 필요
- 배터리 소모 심각
- 터치 이벤트 복잡
- 해상도 처리 까다로움

### MVP 전략: 데스크톱 먼저
```
Phase 1 (현재): 데스크톱 웹만
Phase 2 (3개월 후): 모바일 웹 (최적화)
Phase 3 (6개월 후): React Native 앱
```

### 지금부터 준비할 것

#### 1. 로직과 UI 완전 분리
```typescript
// ✅ 좋은 예: Hook에 로직, 컴포넌트에 UI만
// useEditorLogic.ts
export const useEditorLogic = () => {
  const [objects, setObjects] = useState([]);
  const placeObject = (position) => { ... };
  return { objects, placeObject };
};

// EditorView.tsx (나중에 React Native로 교체 가능)
export default function EditorView() {
  const { objects, placeObject } = useEditorLogic();
  return <div>...</div>;  // 나중에 <View>로 교체
}
```

#### 2. Three.js 코드 격리
```typescript
// ✅ Three.js를 별도 파일로
// threeEngine.ts
export class ThreeEngine {
  // Three.js 관련 코드만
  // 나중에 React Native용 Expo GL로 교체
}

// Hook에서 사용
const engine = useMemo(() => new ThreeEngine(), []);
```

#### 3. 반응형 단위 사용
```css
/* ❌ 절대 단위 */
width: 800px;

/* ✅ 상대 단위 (모바일 대응) */
width: 100%;
max-width: 800px;
```

---

## 🔧 리팩토링 타이밍

### ❌ 지금 리팩토링하지 말 것
- 기능이 제대로 안 될 때 (버그 수정 우선)
- 데모/발표 1주일 전 (안정성 우선)
- 백엔드 API 변경 중 (변수 너무 많음)
- 막 커밋한 코드 (최소 하루 기다려)

### ✅ 리팩토링 해야 할 때
- **같은 코드 3번 이상 복붙** → 함수로 추출
- **파일이 500줄 넘음** → 파일 분리
- **함수가 100줄 넘음** → 작은 함수로 분리
- **팀원이 코드 이해 못 함** → 변수명 개선
- **모든 기능이 잘 동작함** → 안정적인 시기

### 리팩토링 전 체크리스트
```
[ ] 모든 기능이 동작하는가?
[ ] Git commit 했는가? (롤백 가능)
[ ] 시간 여유가 있는가? (최소 반나절)
[ ] 테스트 시나리오 준비했는가?
```

---

## ⚡ 성능 최적화 필수 체크리스트

### 프론트엔드 (Three.js)

#### 1. 모델 최적화
```
[ ] GLB 파일 크기: 각 1MB 이하
[ ] 폴리곤 수: 모델당 10,000 이하
[ ] 텍스처 해상도: 1024x1024 이하
```

**측정 방법:**
```bash
ls -lh public/models/*.glb  # 파일 크기 확인
```

#### 2. 객체 개수 제한
```
[ ] 화면에 동시 표시: 50개 이하
[ ] 경고 메시지: 40개 넘으면 표시
```

**구현:**
```typescript
if (objects.length >= 40) {
  alert('객체가 너무 많습니다. 성능이 저하될 수 있습니다.');
}
```

#### 3. 렌더링 최적화
```
[ ] 애니메이션 루프: requestAnimationFrame 사용 ✅
[ ] 카메라 안 움직일 때: 렌더링 중지
[ ] LOD (Level of Detail): 멀리 있는 객체 간략화
```

#### 4. 메모리 관리
```
[ ] dispose 호출: 객체 삭제 시 필수
[ ] 이미지 압축: PNG → WebP
[ ] 캡처 해상도: 2048x2048 이하
```

---

## 💎 코드 품질 기준

### 좋은 코드 (초보도 이해 가능)

```typescript
// ✅ 변수명으로 의미 파악 가능
const selectedFurnitureId = 123;
const furniturePosition = { x: 0, y: 0, z: 0 };

// ✅ 함수명이 명확
function placeFurnitureAtPosition(furnitureId, position) { }

// ✅ 한 함수가 한 가지 일만
function validatePosition(position) {
  return position.x >= 0 && position.z >= 0;
}

// ✅ 타입 명시
function addFurniture(id: number, position: Vector3): SceneObject { }
```

### 나쁜 코드 (리팩토링 필요)

```typescript
// ❌ 의미 불명 변수명
const tmp = 123;
const data = { x: 0, y: 0, z: 0 };

// ❌ 함수명이 모호
function doStuff() { }
function process(a, b, c) { }

// ❌ 한 함수가 너무 많은 일
function handleEverything() {
  // 100줄...
}

// ❌ any 남발
function addThing(thing: any): any { }
```

### 리팩토링 신호

#### 🚨 즉시 리팩토링 필요
- 같은 코드 3번 이상 복붙
- 함수가 100줄 넘음
- 파일이 1000줄 넘음
- if 중첩 5단계 이상

#### ⚠️ 조만간 리팩토링
- 함수가 50줄 넘음
- 파일이 500줄 넘음
- 변수명이 뭔지 모르겠음
- 주석 없으면 이해 안 됨

#### ✅ 괜찮음
- 파일 200줄 이하
- 함수 30줄 이하
- 주석 없이도 이해됨
- 타입 명확

---

## 🎯 기능별 예상 작업 시간

### 빠름 (1-2일)
- UI 버튼 추가
- 색상 선택 UI
- 단축키 추가 (키보드 이벤트)
- 객체 정보 표시
- 간단한 유효성 검증

### 보통 (3-5일)
- **Undo/Redo** (상태 히스토리 관리)
- **그리드 스냅** (좌표 계산)
- **객체 복사/붙여넣기** (새 ID 생성)
- **가구 검색** (필터링)
- **단축키 도움말** (모달)

### 오래 걸림 (1-2주)
- **다중 선택** (복잡한 상태 관리)
- **충돌 감지** (물리 엔진 필요)
- **벽 그리기** (마우스 드래그 복잡)
- **텍스처 적용** (Material 관리)
- **애니메이션** (Three.js 고급)

### 매우 오래 걸림 (3-4주)
- **실시간 협업** (WebSocket, 동기화)
- **AI 자동 배치** (ML 모델 학습)
- **VR 지원** (완전 다른 기술)
- **포토리얼리스틱 렌더링** (셰이더, 라이팅)

### 불가능/비추천 (MVP 범위 벗어남)
- 실시간 멀티플레이어
- 음성 인식으로 가구 배치
- 블록체인 기반 저장
- 메타버스 연동

---

## ⚠️ 자주 하는 실수 및 해결

### 실수 1: 타입 변경 후 사용처 미업데이트
```typescript
// SceneObject에 필드 추가
export interface SceneObject {
  newField: string;  // 추가
}

// ❌ 에러: placeObject에서 newField 안 넣음
const newObject: SceneObject = {
  id: Date.now(),
  modelId,
  position,
  rotation,
  scale,
  // newField 누락! → TypeScript 에러
};
```

**해결:** Grep 도구로 `SceneObject` 검색 → 모든 사용처 확인

---

### 실수 2: useEffect 의존성 배열 실수
```typescript
// ❌ 무한 루프
useEffect(() => {
  setObjects([...objects, newObject]);
}, [objects]);  // objects 변경 → 다시 실행 → 무한 반복

// ✅ 올바른 방법
useEffect(() => {
  // 초기화 로직만
}, []);  // 한 번만 실행
```

---

### 실수 3: Three.js Mesh dispose 누락
```typescript
// ❌ 메모리 누수
scene.remove(mesh);

// ✅ 올바른 방법
mesh.traverse((child) => {
  if (child.geometry) child.geometry.dispose();
  if (child.material) {
    if (Array.isArray(child.material)) {
      child.material.forEach(mat => mat.dispose());
    } else {
      child.material.dispose();
    }
  }
});
scene.remove(mesh);
```

---

### 실수 4: 라디안 ↔ 도 변환 혼동
```typescript
// Three.js는 라디안 사용
mesh.rotation.y = 90;  // ❌ 90도가 아니라 90 라디안!

// ✅ 올바른 방법
mesh.rotation.y = 90 * (Math.PI / 180);  // 90도 → 라디안
```

---

## 📝 일일 체크리스트

### 작업 시작 전
```
[ ] Git status 확인 (변경사항 없는 깨끗한 상태?)
[ ] 브라우저에서 에디터 열기 → 기본 동작 확인
[ ] 오늘 할 작업 명확히 정의
```

### 작업 중
```
[ ] 파일 수정 전 Read 도구로 현재 코드 확인
[ ] 한 파일씩 수정 후 테스트
[ ] console.log로 중간 값 확인
[ ] 에러 발생 시 즉시 해결 (넘어가지 말기)
```

### 작업 후
```
[ ] 회귀 테스트 (위의 8가지 시나리오)
[ ] console.error 없는지 확인
[ ] Git commit (의미 있는 메시지)
[ ] 다음 작업 메모 (잊지 않도록)
```

---

## 🤝 팀 협업 규칙

### 다른 팀원 파일 수정 금지
```
❌ 절대 수정 금지:
- src/app/login
- src/app/join
- src/app/request
- src/app/result
- src/app/partnerMyPage
- ssok_back/ (백엔드 전체)

⚠️ 조심히 수정 (팀과 상의):
- src/app/api (API 공통 사용)
- src/types/index.ts (타입 공유)
- package.json (의존성 공유)

✅ 자유롭게 수정:
- src/app/editor (내 담당)
- public/models (3D 모델)
```

### Git Commit 규칙
```bash
# ✅ 좋은 커밋 메시지
git commit -m "feat(editor): 가구 색상 변경 기능 추가"
git commit -m "fix(editor): DXF 불러오기 시 벽 중심 이동 오류 수정"
git commit -m "refactor(editor): useObjectManager 코드 정리"

# ❌ 나쁜 커밋 메시지
git commit -m "수정"
git commit -m "버그 수정"
git commit -m "WIP"
```

---

## 🆘 도움 요청 가이드

### Claude에게 효과적으로 물어보기

#### 패턴 1: 기능 추가 요청
```
"가구를 복사하는 기능을 만들고 싶어.
Ctrl+C로 선택된 가구를 복사하고,
Ctrl+V로 붙여넣기 하고 싶어."
```

**→ Claude 응답 예상:**
1. 영향 받는 파일 목록
2. 단계별 구현 계획
3. 예상 코드
4. 테스트 방법

---

#### 패턴 2: 에러 해결 요청
```
"DXF 파일 불러왔는데 벽이 안 보여.
콘솔에는 에러 없는데 화면에 아무것도 안 나타나."
```

**→ Claude 응답 예상:**
1. 원인 분석 (카메라 위치? 벽 크기? 색상?)
2. 디버깅 코드 제시 (console.log 추가)
3. 해결 방법 3가지
4. 빠른 해결책 우선

---

#### 패턴 3: 리팩토링 요청
```
"useEditorState.ts 파일이 너무 길어서 복잡해.
정리하고 싶은데 어떻게 해야 할까?"
```

**→ Claude 응답 예상:**
1. 파일 분석 (어떤 부분이 복잡한지)
2. 분리 가능한 로직 식별
3. 새 파일 생성 제안
4. 단계별 리팩토링 계획

---

## 🤖 Claude의 현실적인 답변 스타일

### AS-IS (긍정적이지만 비현실적)
```
사용자: "가구를 음성으로 배치하고 싶어"
Claude: "좋은 아이디어야! Web Speech API를 사용하면 돼!"
→ 실제로는 정확도 낮고, 개발 2주+
```

### TO-BE (현실적이고 솔직)
```
사용자: "가구를 음성으로 배치하고 싶어"
Claude:
"음성 인식은 MVP에 비추천이야. 이유는:
1. Web Speech API 정확도 낮음 (특히 가구명)
2. 개발 시간 2주 이상
3. 키보드/마우스보다 느림

대신 이건 어때?
✅ 단축키 (1일): B = 침대, C = 의자
✅ 검색 (3일): 상단에 검색창, 필터링
✅ 최근 사용 (1일): 자주 쓴 가구 위에 표시

어떤 게 나을 것 같아?"
```

---

### 불가능 판단 기준

#### Claude가 "안 됨" 말하는 경우
```
[ ] Three.js 기술적 한계 (예: 실시간 광선 추적)
[ ] MVP 범위 벗어남 (예: VR 지원)
[ ] 소요 시간 2주 이상
[ ] 성능 문제 심각 (예: 실시간 물리)
[ ] 모바일 대응 불가능
[ ] 백엔드 대규모 변경 필요
```

#### "나중에" 추천하는 경우
```
[ ] 좋은 기능이지만 우선순위 낮음
[ ] Phase 2에 적합
[ ] 기본 기능 완성 후 추가
```

---

## 🎨 코딩 컨벤션

### TypeScript
```typescript
// 변수명: camelCase
const objectPosition = { x: 0, y: 0, z: 0 };

// 함수명: camelCase + 동사
function placeObject(position: Vector3) { }
function handleSelectRoom(layoutId: string) { }

// 컴포넌트명: PascalCase
function ThreeDCanvas() { }
function PropertiesPanel() { }

// 타입/인터페이스명: PascalCase
interface SceneObject { }
type PlacementInfo = { };

// 상수명: UPPER_SNAKE_CASE (선택)
const DEFAULT_SCALE = 1.0;
```

### Three.js 표준 이름
```typescript
// ✅ 표준 이름 사용
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera();
const renderer = new THREE.WebGLRenderer();
const mesh = new THREE.Mesh();

// ❌ 비표준 이름 지양
const myScene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera();
```

### React Hooks
```typescript
// useEffect 의존성 배열 명확히
useEffect(() => {
  // ...
}, [dependency1, dependency2]);

// cleanup 함수 작성
useEffect(() => {
  const listener = () => { };
  window.addEventListener('click', listener);

  return () => {
    window.removeEventListener('click', listener);
  };
}, []);
```

---

## ⚡ 긴급 상황 대응

### 데모/발표 전날
```
우선순위:
1. 기존 기능 완벽 동작 (새 기능 X)
2. 에러 메시지 모두 제거
3. UI 버그 수정 (기능 버그보다 우선)
4. Git commit (안정 버전 백업)
```

### 프로젝트 완전히 망가짐
```
1. 당황하지 말기
2. Git log 확인 → 마지막 정상 커밋 찾기
3. git reset --hard <commit-hash>
4. 천천히 다시 시도
```

### 백엔드 API 변경됨
```
1. API_DOCUMENTATION.md 업데이트
2. authConfig.ts의 Base URL 확인
3. 타입 정의 (types/index.ts) 수정
4. API 호출 부분만 수정 (에디터 로직 건드리지 말기)
```

---

## 📚 참고 문서 우선순위

### 에디터 작업 시
1. **EDITOR_GUIDE.md** (가장 먼저 참조)
2. **PROJECT_STRUCTURE.md** (파일 위치 확인)
3. **.claude/INIT.md** (이 파일, 규칙 확인)

### API 연동 시
1. **API_DOCUMENTATION.md**
2. **ARCHITECTURE.md** (데이터 흐름)

### 전체 구조 이해
1. **ARCHITECTURE.md**
2. **README.md** (프로젝트 기획)

---

## 📊 현재 프로젝트 상태 (솔직한 평가)

### ✅ 잘된 것
- 에디터 기본 기능 (배치, 이동, 삭제)
- DXF 불러오기 (복잡한 기능 완성)
- API 구조 (깔끔하게 분리됨)
- 타입 정의 (TypeScript 잘 활용)

### ⚠️ 개선 필요
- **테스트 없음** → 회귀 테스트 자주 발생
- **에러 처리 부족** → 사용자 경험 나쁨
- **성능 최적화 안 됨** → 객체 많으면 느려짐
- **모바일 대응 전혀 없음** → 나중에 큰 작업

### ❌ 위험 요소
- **백엔드 계속 변경** → API 자주 깨짐
- **Git 커밋 불규칙** → 롤백 어려움
- **문서화 부족** → 팀원 온보딩 힘듦 (지금 해결 중 ✅)

---

**이 문서는 솔직하고 현실적인 개발을 위한 가이드입니다.**
**Claude는 항상 이 규칙을 따라 현실적이고 구체적인 조언을 제공합니다.**
