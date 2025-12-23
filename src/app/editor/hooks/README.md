# 도면 에디터 훅 리팩토링

## 📋 개요

기존의 `useCanvas2D.ts` 파일(1732줄)을 기능별로 분리하여 유지보수성과 재사용성을 향상시켰습니다.

## 🗂️ 파일 구조

```
src/app/editor/hooks/
├── useCanvas2D.ts              # 메인 훅 (통합)
├── useCanvasState.ts           # 캔버스 상태 (줌/팬)
├── useWallDrawing.ts           # 벽 그리기 및 편집
├── useRoomDrawing.ts           # 방 그리기 및 편집
├── useFurnitureManagement.ts  # 가구 관리
├── useOpeningManagement.ts    # 문/창문 관리
└── useKeyboardControls.ts     # 키보드 단축키
```

## 📦 각 훅의 역할

### 1. `useCanvasState.ts`
**책임**: 캔버스 뷰포트 관리
- 줌/팬 상태 관리
- 스케일 및 오프셋 제어
- 뷰 중심 좌표 계산

**주요 API**:
```typescript
{
  canvasRef,
  scale, setScale,
  offset, setOffset,
  isPanning, setIsPanning,
  isSpacePressed, setIsSpacePressed,
  getViewCenter()
}
```

### 2. `useWallDrawing.ts`
**책임**: 벽 관련 모든 기능
- 벽 그리기 (스냅 기능 포함)
- 벽 이동 및 크기 조절
- 연결된 벽 관리 (topology)
- 스냅 유틸리티 함수들

**주요 API**:
```typescript
{
  tempWallPoint, setTempWallPoint,
  isMovingWall, setIsMovingWall,
  isResizingWall, setIsResizingWall,
  snapToWallEndpoint(),
  snapToWallSegment(),
  snapToAxis(),
  findConnectedWalls(),
  createWall()
}
```

### 3. `useRoomDrawing.ts`
**책임**: 방 그리기 및 편집
- 사각형 드래그 모드
- 다각형 그리기 모드
- 방 크기 조절
- 방 꼭짓점 감지

**주요 API**:
```typescript
{
  isDraggingRoom, setIsDraggingRoom,
  isPolygonMode, setIsPolygonMode,
  polygonPoints, setPolygonPoints,
  isResizingRoom, setIsResizingRoom,
  findNearestRoomVertex(),
  snapPolygonPoint(),
  createRectangleRoom(),
  createPolygonRoom()
}
```

### 4. `useFurnitureManagement.ts`
**책임**: 가구 배치 및 관리
- 드래그 앤 드롭
- 가구 이동
- 가구 회전
- 가구 클릭 감지

**주요 API**:
```typescript
{
  isDraggingFurniture, setIsDraggingFurniture,
  findClickedFurniture(),
  handleFurnitureDrop(),
  rotateFurniture(),
  startDraggingFurniture(),
  moveFurniture(),
  stopDraggingFurniture()
}
```

### 5. `useOpeningManagement.ts`
**책임**: 문/창문 관리
- 문/창문 배치
- 미리보기 기능
- 벽 투영 계산
- 겹친 벽 처리

**주요 API**:
```typescript
{
  tempOpening, setTempOpening,
  findNearestWall(),
  updateOpeningPreview(),
  placeOpening(),
  findClickedOpening(),
  deleteOpening()
}
```

### 6. `useKeyboardControls.ts`
**책임**: 키보드 단축키 처리
- Undo/Redo (Ctrl+Z, Ctrl+Shift+Z)
- 가구 회전 (R)
- 삭제 (Delete, Backspace)
- Escape (취소)
- **벽 삭제 시 자동 병합** (분할된 벽 복원)

**주요 API**:
```typescript
useKeyboardControls(
  selectedId,
  setSelectedId,
  onDelete?,
  onEscape?,
  onRotate?
)
```

**특별 기능**:
- **벽 삭제 시 자동 병합** - 3가지 케이스 지원:
  1. **일직선 병합**: A-C-B 벽에서 C 삭제 → A-B로 병합
  2. **시작점 병합**: 방을 가로지르는 벽 삭제 시 시작점의 분할된 벽 병합
  3. **끝점 병합**: 방을 가로지르는 벽 삭제 시 끝점의 분할된 벽 병합
- 방의 꼭짓점도 자동으로 업데이트됨

### 7. `useCanvas2D.ts` (메인 훅)
**책임**: 모든 하위 훅 통합 및 이벤트 조율
- 하위 훅들의 조합
- 마우스 이벤트 핸들러 통합
- 기존 API 호환성 유지

**주요 API**:
```typescript
{
  // 모든 하위 훅의 상태와 메서드
  ...canvasState,
  ...wallDrawing,
  ...roomDrawing,
  ...furnitureManagement,
  ...openingManagement,
  
  // Zustand 스토어 액션
  addWall(),
  addRoom(),
  addFurniture(),
  updateWall(),
  updateFurniture(),
  deleteFurniture(),
  deleteWall(),
  deleteRoom(),
  
  // 통합 이벤트 핸들러
  handleMouseDown(),
  handleMouseMove(),
  handleMouseUp(),
  handleDrop(),
  handleDragOver(),
  handleRotateFurniture()
}
```

## ✨ 개선 사항

### 1. **코드 가독성 향상**
- 1732줄 → 약 1000줄 (메인 훅)
- 각 기능이 명확히 분리됨
- 함수명과 변수명이 더 명확해짐

### 2. **유지보수성 향상**
- 버그 수정 시 해당 훅만 수정하면 됨
- 각 훅이 독립적으로 테스트 가능
- 의존성이 명확함

### 3. **재사용성 향상**
- 각 훅을 다른 컴포넌트에서도 사용 가능
- 유틸리티 함수들이 명확히 분리됨
- 커스터마이징이 쉬워짐

### 4. **타입 안정성**
- 각 훅의 반환 타입이 명확함
- TypeScript 지원 강화

## 🔄 마이그레이션 가이드

기존 코드는 **완전히 호환**됩니다. 변경 사항 없이 그대로 사용 가능합니다.

```typescript
// 기존 사용법 (변경 없음)
const canvasHook = useCanvas2D(onDelete);

// 모든 기존 API가 그대로 동작
canvasHook.handleMouseDown(e);
canvasHook.handleMouseMove(e);
canvasHook.handleMouseUp(e);
```

## 📝 백업

기존 파일은 `useCanvas2D_backup.ts`로 백업되었습니다.

## 🚀 향후 개선 방향

1. **각 훅의 단위 테스트 추가**
2. **스냅 로직 최적화**
3. **이벤트 핸들러 성능 개선**
4. **더 세밀한 기능 분리** (예: 스냅 로직만 별도 훅으로)

## 📚 참고

- 모든 훅은 Zustand 스토어를 사용합니다
- 각 훅은 독립적으로 동작하지만, 메인 훅에서 조율됩니다
- 이벤트 핸들러는 메인 훅에서 통합 관리됩니다

### 8. useClosedSpaceDetection.ts**å��**: ���� ���� �ڵ� ���� �� �� ����- ������ �����ϴ� ���� ���� �ڵ� ����- ���콺 ȣ�� �� ���̶���Ʈ ǥ��- ����Ŭ������ �� ����**�ֿ� API**:```typescript{  detectedSpaces,  highlightedSpaceIndex,  setHighlightedSpaceIndex,  createRoomFromSpace,  findSpaceAtPoint,  hasDetectedSpaces}```**Ư�� ���**:- **�ڵ� ����**: �� 4�� �̻��� ���� ������ �����ϸ� �ڵ� ����- **�ð��� �ǵ��**: ���̶���Ʈ + '����Ŭ���Ͽ� �� ����' ��Ʈ- **�ߺ� ����**: �̹� ������ ������ ������ ����- **DFS �˰�����**: �׷��� �̷� ��� ����Ŭ Ž��
