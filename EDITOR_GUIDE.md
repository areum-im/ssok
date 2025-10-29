# SSoK 3D 에디터 완전 가이드

> 생성일: 2025-10-28
> 담당: 프론트엔드 팀 (에디터 집중)

## 목차
1. [에디터 개요](#에디터-개요)
2. [폴더 구조](#폴더-구조)
3. [주요 컴포넌트](#주요-컴포넌트)
4. [Hooks 상세 분석](#hooks-상세-분석)
5. [데이터 흐름](#데이터-흐름)
6. [주요 기능 구현](#주요-기능-구현)
7. [문제 해결 가이드](#문제-해결-가이드)

---

## 에디터 개요

### 목적
사용자가 브라우저에서 3D 공간에 가구를 배치하고, 이를 저장하여 이사 견적을 요청할 수 있는 직관적인 에디터를 제공합니다.

### 주요 기능
1. **방 선택/DXF 불러오기** - 기본 템플릿 선택 또는 CAD 도면 임포트
2. **3D 가구 배치** - 드래그 앤 드롭으로 가구 배치
3. **객체 조작** - 이동, 회전, 크기 조정, 삭제
4. **평면도/3D 뷰 캡처** - 2D 직교 뷰와 3D 뷰를 PNG로 저장
5. **레이아웃 저장** - 백엔드에 전체 씬 데이터 저장
6. **DXF 파일 지원** - CAD 도면을 3D 공간으로 변환

### 사용 기술
- **Three.js** - 3D 렌더링 엔진
- **React Hooks** - 상태 관리 및 로직 분리
- **TypeScript** - 타입 안정성
- **dxf-parser** - DXF 파일 파싱

---

## 폴더 구조

```
src/app/editor/
├── page.tsx                           # 에디터 메인 페이지 (최상위 컴포넌트)
│
├── components/                        # UI 컴포넌트
│   ├── threeDCanvas/
│   │   └── ThreeDCanvas.tsx           # Three.js 캔버스 (씬 렌더링)
│   ├── editorToolbar/
│   │   └── EditorToolbar.tsx          # 상단 툴바 (저장, 캡처, 초기화)
│   ├── objectLibrary/
│   │   └── ObjectLibrary.tsx          # 좌측 가구 라이브러리
│   ├── propertiesPanel/
│   │   └── PropertiesPanel.tsx        # 우측 속성 패널 (위치, 회전, 크기)
│   ├── RoomSelectionModal.tsx         # 방 선택 모달 (최초 진입)
│   └── CustomFurnitureModal.tsx       # 커스텀 가구 추가 모달
│
├── hooks/                             # 커스텀 Hooks (로직 분리)
│   ├── useEditorState.ts              # 전역 에디터 상태 관리 ⭐
│   ├── useThreeSetup.ts               # Three.js 씬 초기화 및 렌더링
│   ├── useModelLoader.ts              # GLB 모델 로딩
│   ├── useObjectManager.ts            # 객체 생명주기 관리 (추가/삭제/업데이트)
│   ├── useInteractionManager.ts       # 마우스/키보드 인터랙션
│   ├── usePlacement.ts                # 객체 배치 유틸리티
│   └── usePlacementManager.ts         # 배치 모드 상태 관리
│
└── utils/
    └── exportUtils.ts                 # PNG/PDF 내보내기 유틸리티
```

---

## 주요 컴포넌트

### 1. `page.tsx` (에디터 메인)

**위치:** `src/app/editor/page.tsx`

**역할:**
- 에디터의 최상위 컴포넌트
- 모든 하위 컴포넌트를 조합
- `useEditorState`로 전역 상태 관리
- 캡처 API를 자식에게 전달

**주요 코드:**
```tsx
export default function EditorPage() {
  const captureApiRef = useRef<{
    getTopDownCapture: () => string | null;
    getCurrentViewCapture: () => string | null;
  }>({ getTopDownCapture: () => null, getCurrentViewCapture: () => null });

  const {
    objects,                      // 씬에 배치된 모든 객체
    selectedObjectId,             // 현재 선택된 객체 ID
    placementInfo,                // 배치 모드 정보
    currentLayoutId,              // 현재 선택된 방 ID
    layouts,                      // 방 템플릿 데이터
    // ... 기타 상태 및 함수들
  } = useEditorState();

  return (
    <div className="flex flex-col h-screen">
      {/* 방 선택 모달 */}
      <RoomSelectionModal onSelectRoom={handleSelectRoom} layouts={layouts} />

      {/* 상단 툴바 */}
      <EditorToolbar onSaveLayout={handleSaveLayout} ... />

      <div className="flex flex-1">
        {/* 좌측: 가구 라이브러리 */}
        <ObjectLibrary myFurniture={myFurniture} ... />

        {/* 중앙: 3D 캔버스 */}
        <ThreeDCanvas captureApiRef={captureApiRef} ... />

        {/* 우측: 속성 패널 */}
        <PropertiesPanel selectedObject={selectedObject} ... />
      </div>
    </div>
  );
}
```

**레이아웃:**
```
┌────────────────────────────────────────────────────────┐
│                    EditorToolbar                       │
├──────────┬─────────────────────────────┬───────────────┤
│          │                             │               │
│  Object  │      ThreeDCanvas           │  Properties   │
│  Library │      (Three.js 씬)           │    Panel      │
│          │                             │               │
│  (가구)   │                             │  (위치/회전)   │
└──────────┴─────────────────────────────┴───────────────┘
```

---

### 2. `ThreeDCanvas.tsx` (3D 렌더링)

**위치:** `src/app/editor/components/threeDCanvas/ThreeDCanvas.tsx`

**역할:**
- Three.js 씬을 렌더링하는 캔버스
- `useThreeSetup`, `useObjectManager`, `useInteractionManager` 등의 Hook 조합
- 부모로부터 받은 `objects` 배열을 3D Mesh로 변환

**Props:**
```tsx
interface ThreeDCanvasProps {
  layoutId: string | null;            // 현재 방 ID
  layouts: any;                       // 방 템플릿 데이터
  objects: SceneObject[];             // 배치된 객체 목록
  selectedObjectId: number | null;    // 선택된 객체 ID
  placementInfo: PlacementInfo;       // 배치 모드 정보
  onPlaceObject: (position, rotation, model) => void;  // 객체 배치 콜백
  captureApiRef: React.RefObject<...>;  // 캡처 API 참조
  // ... 기타 Props
}
```

**렌더링 흐름:**
1. `useThreeSetup`: 씬, 카메라, 렌더러, 조명, 바닥/벽 생성
2. `useObjectManager`: `objects` 배열 변화 감지 → GLB 모델 로드 → Mesh 생성
3. `useInteractionManager`: 마우스 클릭, 드래그, 회전 등 인터랙션 처리
4. `usePlacementManager`: 배치 모드일 때 프리뷰 표시

---

### 3. `EditorToolbar.tsx` (상단 툴바)

**위치:** `src/app/editor/components/editorToolbar/EditorToolbar.tsx`

**역할:**
- 레이아웃 저장 버튼
- 평면도/3D 뷰 캡처 및 다운로드
- 전체 객체 삭제
- DXF 파일 불러오기

**주요 버튼:**
```tsx
<EditorToolbar
  onSaveLayout={handleSaveLayout}              // 백엔드에 레이아웃 저장
  onSaveCaptures={handleSaveCaptures}          // 마이페이지에 이미지 저장
  onDownloadTopDownView={handleDownloadTopDownView}  // 평면도 PNG 다운로드
  onDownload3DView={handleDownload3DView}      // 3D 뷰 PNG 다운로드
  onClearAll={clearAllObjects}                 // 모든 객체 삭제
  onLoadDxf={handleDxfLoad}                    // DXF 파일 불러오기
/>
```

---

### 4. `ObjectLibrary.tsx` (가구 라이브러리)

**위치:** `src/app/editor/components/objectLibrary/ObjectLibrary.tsx`

**역할:**
- 좌측 패널에 가구 아이콘 표시
- 가구 클릭 시 `enterPlacementMode()` 호출 → 배치 모드 진입
- 커스텀 가구 추가 버튼

**가구 목록:**
- `bed.glb` - 침대
- `chair.glb` - 의자
- `table.glb` - 테이블
- `refrigerator.glb` - 냉장고
- `laptop.glb` - 노트북

**배치 모드 진입:**
```tsx
<button onClick={() => onAddItem({
  type: "default",
  modelId: "bed",
  defaultScale: 1.0,
  stackable: false,
  surface: true,
})}>
  침대 추가
</button>
```

---

### 5. `PropertiesPanel.tsx` (속성 패널)

**위치:** `src/app/editor/components/propertiesPanel/PropertiesPanel.tsx`

**역할:**
- 선택된 객체의 위치, 회전, 크기 표시 및 수정
- 객체 삭제 버튼

**Props:**
```tsx
interface PropertiesPanelProps {
  selectedObject: SceneObject | undefined;  // 선택된 객체
  onUpdateObject: (id: number, newProps: Partial<SceneObject>) => void;
  onDeleteObject: (id: number) => void;
}
```

---

## Hooks 상세 분석

### 1. `useEditorState.ts` ⭐ (가장 중요)

**역할:** 에디터의 전역 상태 관리 (Redux 없이 단일 Hook으로 해결)

**관리하는 상태:**
```tsx
const [objects, setObjects] = useState<SceneObject[]>([]);          // 배치된 객체 목록
const [selectedObjectId, setSelectedObjectId] = useState<number | null>(null);
const [hoveredObjectId, setHoveredObjectId] = useState<number | null>(null);
const [placementInfo, setPlacementInfo] = useState<PlacementInfo>(null);
const [isRoomSelectionModalOpen, setIsRoomSelectionModalOpen] = useState(true);
const [currentLayoutId, setCurrentLayoutId] = useState<string | null>(null);
const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
const [myFurniture, setMyFurniture] = useState<CustomFurnitureData[]>([]);
const [isDragging, setIsDragging] = useState(false);
const [layouts, setLayouts] = useState<any>(roomLayouts);
```

**제공하는 함수:**
- `placeObject(position, rotation, model)` - 객체 배치
- `updateObjectProperties(id, newProps)` - 객체 속성 업데이트
- `deleteObject(id)` - 객체 삭제
- `clearAllObjects()` - 전체 삭제
- `handleSelectRoom(layoutId)` - 방 선택
- `handleDxfLoad(fileContent)` - DXF 파일 파싱 및 로드
- `handleSaveLayout()` - 백엔드에 저장

**DXF 로드 로직:**
```tsx
const handleDxfLoad = (fileContent: string) => {
  const parser = new DxfParser();
  const dxf = parser.parseSync(fileContent);

  // 사용자로부터 스케일 입력받기
  const scale = parseFloat(window.prompt("축척 입력 (mm: 0.001, cm: 0.01, m: 1)", "0.001"));

  // LINE, LWPOLYLINE 엔티티를 벽으로 변환
  const walls = [];
  for (const entity of dxf.entities) {
    if (entity.type === 'LWPOLYLINE') {
      // 폴리라인 처리
    } else if (entity.type === 'LINE') {
      // 라인 처리
    }
  }

  // 중심을 (0,0)으로 이동
  const offsetX = -(minX + (maxX - minX) / 2);
  const offsetZ = -(minZ + (maxZ - minZ) / 2);

  // 새 레이아웃 생성
  const newLayoutId = `dxf_${Date.now()}`;
  setLayouts(prev => ({ ...prev, [newLayoutId]: dxfLayout }));
  setCurrentLayoutId(newLayoutId);
};
```

---

### 2. `useThreeSetup.ts` (Three.js 초기화)

**역할:**
- Three.js 씬, 카메라, 렌더러 초기화
- 바닥, 벽, 조명 생성
- 평면도/3D 뷰 캡처 함수 제공

**초기화 순서:**
1. Scene, Camera (PerspectiveCamera), Renderer 생성
2. OrbitControls 추가 (카메라 제어)
3. 조명 추가 (AmbientLight, DirectionalLight)
4. 바닥(floor) 및 벽(walls) 생성
5. 애니메이션 루프 시작

**캡처 로직:**
```tsx
const getTopDownCapture = () => {
  // 현재 카메라 저장
  const originalCamera = camera;

  // 직교 카메라로 전환 (평면도)
  const orthoCamera = new THREE.OrthographicCamera(...);
  orthoCamera.position.set(0, 50, 0);  // 위에서 아래로
  orthoCamera.lookAt(0, 0, 0);

  // 렌더링
  renderer.render(scene, orthoCamera);

  // Canvas를 Base64로 변환
  return renderer.domElement.toDataURL('image/png');
};
```

**벽 생성:**
```tsx
// roomLayouts.json의 walls 배열을 읽어서 BoxGeometry로 변환
walls.forEach(wall => {
  const [x1, z1] = wall.from;
  const [x2, z2] = wall.to;

  const length = Math.sqrt((x2 - x1) ** 2 + (z2 - z1) ** 2);
  const angle = Math.atan2(z2 - z1, x2 - x1);

  const wallMesh = new THREE.Mesh(
    new THREE.BoxGeometry(length, ceilingHeight, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xcccccc })
  );
  

  wallMesh.position.set((x1 + x2) / 2, ceilingHeight / 2, (z1 + z2) / 2);
  wallMesh.rotation.y = angle;

  scene.add(wallMesh);
});
```

---

### 3. `useModelLoader.ts` (3D 모델 로딩)

**역할:**
- GLB 파일을 비동기로 로드
- 모델을 정규화 (크기, 중심점 조정)

**로직:**
```tsx
const loadModel = async (modelId: string, defaultScale: number) => {
  const loader = new GLTFLoader();

  const gltf = await loader.loadAsync(`/models/${modelId}.glb`);
  const model = gltf.scene;

  // 바운딩 박스 계산 → 중심점 이동
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  model.position.sub(center);

  // 스케일 조정
  model.scale.set(defaultScale, defaultScale, defaultScale);

  return { scene: model, originalModel: gltf.scene };
};
```

---

### 4. `useObjectManager.ts` (객체 생명주기)

**역할:**
- `objects` 배열 변화를 감지하여 씬에 Mesh 추가/제거
- 선택/호버 상태에 따라 Outline 효과 적용

**로직:**
```tsx
useEffect(() => {
  objects.forEach(async (obj) => {
    if (!meshesRef.current.has(obj.id)) {
      // 새 객체 → 모델 로드 후 씬에 추가
      const model = await loadModel(obj.modelId, obj.scale.x);
      const clone = model.scene.clone();

      clone.position.set(obj.position.x, obj.position.y, obj.position.z);
      clone.rotation.set(obj.rotation.x, obj.rotation.y, obj.rotation.z);
      clone.userData.objectId = obj.id;

      scene.add(clone);
      meshesRef.current.set(obj.id, clone);
    }
  });

  // 삭제된 객체 제거
  meshesRef.current.forEach((mesh, id) => {
    if (!objects.find(o => o.id === id)) {
      scene.remove(mesh);
      meshesRef.current.delete(id);
    }
  });
}, [objects, scene]);
```

---

### 5. `useInteractionManager.ts` (인터랙션)

**역할:**
- 마우스 클릭, 드래그, 키보드 입력 처리
- Raycaster를 사용한 객체 선택

**주요 이벤트:**
- `onClick`: 객체 선택
- `onMouseMove`: 드래그 중 객체 이동
- `onKeyDown`: Delete 키로 삭제, 화살표 키로 회전

**Raycasting 로직:**
```tsx
const onClick = (event: MouseEvent) => {
  const mouse = new THREE.Vector2(
    (event.clientX / window.innerWidth) * 2 - 1,
    -(event.clientY / window.innerHeight) * 2 + 1
  );

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(scene.children, true);

  if (intersects.length > 0) {
    const objectId = intersects[0].object.userData.objectId;
    onSelectObject(objectId);
  }
};
```

---

### 6. `usePlacementManager.ts` (배치 모드)

**역할:**
- 배치 모드일 때 마우스를 따라다니는 프리뷰 표시
- 클릭 시 `onPlaceObject()` 호출
- Escape 키로 배치 취소

**프리뷰 로직:**
```tsx
useEffect(() => {
  if (placementInfo && placementInfo.type === 'default') {
    const model = await loadModel(placementInfo.modelId, placementInfo.defaultScale);
    const preview = model.scene.clone();
    preview.userData.isPreview = true;

    scene.add(preview);

    // 마우스 이동 시 프리뷰 위치 업데이트
    const onMouseMove = (event) => {
      const intersects = raycaster.intersectObject(placementPlane);
      if (intersects[0]) {
        preview.position.copy(intersects[0].point);
      }
    };

    // 클릭 시 배치
    const onClick = () => {
      onPlaceObject(preview.position, preview.rotation, model);
      scene.remove(preview);
    };
  }
}, [placementInfo]);
```

---

## 데이터 흐름

### 1. 객체 배치 흐름

```
사용자가 가구 아이콘 클릭
    ↓
ObjectLibrary.tsx
    ↓ onAddItem({ type: "default", modelId: "bed", ... })
useEditorState.ts → setPlacementInfo()
    ↓
usePlacementManager.ts (배치 모드 활성화)
    → 프리뷰 Mesh 생성 + 마우스 따라다니기
    ↓
사용자가 캔버스 클릭
    ↓
onPlaceObject(position, rotation, model)
    ↓
useEditorState.ts → placeObject()
    → objects 배열에 새 SceneObject 추가
    ↓
useObjectManager.ts (objects 변화 감지)
    → GLB 모델 로드 → 씬에 Mesh 추가
```

### 2. 레이아웃 저장 흐름

```
사용자가 "저장" 버튼 클릭
    ↓
EditorToolbar.tsx → onSaveLayout()
    ↓
useEditorState.ts → handleSaveLayout()
    → objects 배열을 JSON.stringify()
    ↓
layoutService.saveLayout({ name, layoutData: JSON.stringify(objects) })
    ↓
Axios → POST /api/v1/layouts (JWT 포함)
    ↓
백엔드: LayoutController.java → LayoutService.java
    → MongoDB에 저장
    ↓
응답: LayoutResponse (저장된 ID 포함)
```

### 3. DXF 불러오기 흐름

```
사용자가 "DXF 불러오기" 버튼 클릭
    ↓
EditorToolbar.tsx → onLoadDxf()
    → File Input으로 파일 선택
    → FileReader로 텍스트 읽기
    ↓
useEditorState.ts → handleDxfLoad(fileContent)
    ↓
dxf-parser → parseSync(fileContent)
    → LINE, LWPOLYLINE 엔티티 추출
    ↓
스케일 입력 (window.prompt)
    → 0.001 (mm), 0.01 (cm), 1 (m)
    ↓
벽 좌표 변환 및 중심 이동
    → walls 배열 생성
    ↓
layouts 상태에 새 레이아웃 추가
    → currentLayoutId 변경
    ↓
useThreeSetup.ts (layoutId 변화 감지)
    → 벽 Mesh 재생성
```

---

## 주요 기능 구현

### 1. 객체 회전

**방법 1: 속성 패널에서 수치 입력**
```tsx
<input
  type="number"
  value={selectedObject.rotation.y * (180 / Math.PI)}  // 라디안 → 도
  onChange={(e) => {
    const newRotationY = (parseFloat(e.target.value) * Math.PI) / 180;
    onUpdateObject(selectedObject.id, {
      rotation: { ...selectedObject.rotation, y: newRotationY }
    });
  }}
/>
```

**방법 2: 키보드 화살표 키**
```tsx
// useInteractionManager.ts
const onKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'ArrowLeft') {
    // Y축 기준 -15도 회전
    const newRotationY = selectedObject.rotation.y - (15 * Math.PI / 180);
    onUpdateObject(selectedObject.id, { rotation: { ...selectedObject.rotation, y: newRotationY } });
  }
};
```

### 2. 객체 스냅 (격자 정렬)

**그리드 스냅 구현:**
```tsx
const snapToGrid = (position: THREE.Vector3, gridSize = 0.5) => {
  return new THREE.Vector3(
    Math.round(position.x / gridSize) * gridSize,
    position.y,
    Math.round(position.z / gridSize) * gridSize
  );
};

// 드래그 종료 시 적용
const onMouseUp = () => {
  if (draggedObject) {
    const snappedPosition = snapToGrid(draggedObject.position);
    onUpdateObject(draggedObject.userData.objectId, {
      position: { x: snappedPosition.x, y: snappedPosition.y, z: snappedPosition.z }
    });
  }
};
```

### 3. 충돌 감지

**벽 충돌 방지:**
```tsx
const checkWallCollision = (position: THREE.Vector3, objectBBox: THREE.Box3) => {
  for (const wallMesh of wallMeshes) {
    const wallBBox = new THREE.Box3().setFromObject(wallMesh);
    if (objectBBox.intersectsBox(wallBBox)) {
      return true;  // 충돌
    }
  }
  return false;
};

// 드래그 중 충돌 체크
if (checkWallCollision(newPosition, objectBBox)) {
  // 빨간색 경고 표시 또는 이전 위치로 되돌리기
}
```

### 4. 다중 선택 (미구현, 추후 추가 가능)

**구현 아이디어:**
```tsx
const [selectedObjectIds, setSelectedObjectIds] = useState<number[]>([]);

// Ctrl + 클릭으로 다중 선택
const onClick = (event: MouseEvent) => {
  if (event.ctrlKey) {
    setSelectedObjectIds(prev => [...prev, clickedObjectId]);
  } else {
    setSelectedObjectIds([clickedObjectId]);
  }
};
```

---

## 문제 해결 가이드

### 문제 1: 모델이 안 보여요!

**원인:**
- GLB 파일 경로 오류
- 모델 스케일이 너무 작거나 큼
- 카메라 위치 문제

**해결:**
```tsx
// 1. 경로 확인
console.log("Loading model from:", `/models/${modelId}.glb`);

// 2. 바운딩 박스 로그
const box = new THREE.Box3().setFromObject(model);
console.log("Model bounding box:", box);

// 3. 카메라 위치 조정
camera.position.set(0, 10, 10);
camera.lookAt(0, 0, 0);
```

### 문제 2: DXF 파일이 이상하게 나와요!

**원인:**
- 잘못된 스케일
- CAD 도면의 원점이 멀리 떨어져 있음
- LWPOLYLINE이 닫혀있지 않음

**해결:**
```tsx
// 1. 스케일 확인
const scaleInput = window.prompt("축척 입력", "0.001");  // mm 단위

// 2. 중심 이동 코드 확인
const offsetX = -(minX + (maxX - minX) / 2);
const offsetZ = -(minZ + (maxZ - minZ) / 2);

// 3. 폴리라인 닫힘 체크
if (entity.shape) {  // shape: true면 닫힌 폴리라인
  walls.push({ from: lastVertex, to: firstVertex });
}
```

### 문제 3: 객체 선택이 안 돼요!

**원인:**
- Raycaster가 잘못된 객체를 선택
- `userData.objectId`가 설정되지 않음
- 배치 모드 중 선택 불가

**해결:**
```tsx
// 1. userData 설정 확인
clone.userData.objectId = obj.id;

// 2. Raycaster 필터링
const intersects = raycaster.intersectObjects(
  scene.children.filter(child => !child.userData.isPreview)  // 프리뷰 제외
);

// 3. 배치 모드 중 선택 비활성화
if (placementInfo) return;  // 배치 모드일 땐 선택 불가
```

### 문제 4: 성능이 느려요!

**원인:**
- 객체가 너무 많음
- 폴리곤 수가 높은 모델
- 애니메이션 루프 최적화 부족

**해결:**
```tsx
// 1. LOD (Level of Detail) 사용
const lod = new THREE.LOD();
lod.addLevel(highPolyModel, 0);
lod.addLevel(lowPolyModel, 50);

// 2. 불필요한 렌더링 방지
if (needsRender) {
  renderer.render(scene, camera);
  needsRender = false;
}

// 3. Instanced Mesh 사용 (같은 모델 반복)
const instancedMesh = new THREE.InstancedMesh(geometry, material, count);
```

---

## 코드 위치 빠른 참조

| 기능 | 파일 | 라인 |
|------|------|------|
| 에디터 메인 | `src/app/editor/page.tsx` | 1-132 |
| 전역 상태 관리 | `src/app/editor/hooks/useEditorState.ts` | 26-259 |
| Three.js 초기화 | `src/app/editor/hooks/useThreeSetup.ts` | - |
| DXF 파싱 | `src/app/editor/hooks/useEditorState.ts` | 113-214 |
| 객체 배치 | `src/app/editor/hooks/useEditorState.ts` | 61-78 |
| 캡처 로직 | `src/app/editor/hooks/useThreeSetup.ts` | - |
| 레이아웃 저장 API | `src/app/api/layoutService.ts` | 12-25 |

---

**이 가이드는 에디터 작업 시 항상 참고하세요!**
