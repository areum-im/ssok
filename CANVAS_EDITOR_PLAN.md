# 🏗️ Canvas Editor 완전 재구성 계획

## 📋 목표
- 방 그리기와 벽 그리기의 완벽한 통합
- 모든 케이스에서 일관된 동작
- 벽-방 동기화 100% 보장

## 🎯 핵심 원칙

### 1. **단일 진실의 원천 (Single Source of Truth)**
```
벽(Walls) = 기본 단위
방(Rooms) = 벽들의 조합 (파생 데이터)
```

### 2. **자동 동기화**
```
벽 변경 → 자동으로 방 재계산
- 벽 추가
- 벽 이동
- 벽 삭제
```

### 3. **명확한 책임 분리**
```
- 벽 관리: useWallDrawing
- 방 감지: detectClosedSpaces
- 동기화: useRoomSync (신규)
```

## 🔧 구현 계획

### Phase 1: 벽 기반 시스템 강화
1. ✅ 벽 그리기 완성
2. ✅ 벽 이동/크기조절 완성
3. ✅ 벽 삭제 시 자동 병합

### Phase 2: 닫힌 공간 감지 개선
1. ✅ DFS 알고리즘 최적화
2. ✅ 최소 사이클만 감지
3. ✅ 중복 제거 로직

### Phase 3: 방 자동 관리 (🆕 현재 단계)
1. ⚠️ 방 자동 분할 개선 필요
2. ⚠️ 벽-방 동기화 강화 필요
3. ⚠️ 중복 방 생성 방지 강화 필요

### Phase 4: 통합 및 테스트
1. ⏳ 모든 케이스 테스트
2. ⏳ 엣지 케이스 처리
3. ⏳ 성능 최적화

## 🚨 현재 이슈

### Issue 1: 방 분할 감지 불완전
**문제**: `doesLineIntersectPolygon`이 경계 케이스 처리 실패

**해결책**:
```typescript
// 현재
if (doesLineIntersectPolygon(wall, room)) { ... }

// 개선
function shouldSplitRoom(wall: Wall, room: Room): boolean {
    // 1. 벽이 방을 가로지르는가?
    // 2. 벽의 양 끝점이 방의 꼭짓점인가?
    // 3. 벽이 방의 변과 일치하는가?
    return check1 || check2 || check3;
}
```

### Issue 2: 벽 roomId 관리
**문제**: 여러 방이 같은 벽을 공유할 때 roomId 충돌

**해결책**:
```typescript
// 현재: 벽은 하나의 roomId만 가짐
wall.roomId = "room-1"  // ❌ 공유 벽 처리 불가

// 개선: 벽은 여러 roomId를 가질 수 있음
wall.roomIds = ["room-1", "room-2"]  // ✅ 공유 벽 지원
```

### Issue 3: 방 생성 중복
**문제**: 같은 공간에 여러 방 생성 가능

**해결책**:
```typescript
// 방 생성 전 항상 체크
function createRoom(points: Point2D[]): Room | null {
    // 1. 이미 같은 공간의 방이 있는가?
    const existing = rooms.find(r => isSamePolygon(r.points, points));
    if (existing) return null;
    
    // 2. 유효한 닫힌 공간인가?
    if (!isValidClosedSpace(points)) return null;
    
    // 3. 방 생성
    return createNewRoom(points);
}
```

## 🎯 다음 단계

### 즉시 수정 필요
1. **방 분할 감지 강화** ← 지금 여기!
2. **중복 방 생성 완전 차단**
3. **벽-방 동기화 100% 보장**

### 장기 개선
1. **벽 공유 시스템** (wall.roomIds)
2. **자동 방 병합** (벽 삭제 시)
3. **실시간 유효성 검사**

## 💡 제안

### Option A: 점진적 개선 (추천)
- 현재 시스템 유지
- 이슈별로 하나씩 수정
- 안정성 우선

### Option B: 전면 재구성
- 벽 기반 시스템으로 완전 전환
- 방은 항상 자동 생성
- 대규모 리팩토링 필요

어떤 방향으로 진행할까요?
