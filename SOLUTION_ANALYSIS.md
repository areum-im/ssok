# 벽-바닥 정렬 문제 근본 원인 및 해결 방안

## 문제의 근본 원인

지금까지의 분석 결과, **벽 offset 로직은 수학적으로 완벽히 정확합니다**.

테스트 결과:
- ✅ 벽의 안쪽 모서리는 정확히 floorPoints를 지나감
- ✅ 벽 법선 방향이 올바르게 계산됨
- ✅ offset 방향이 바깥쪽으로 정확히 적용됨

**진짜 문제**: HorizonNet UV→3D 변환이 생성하는 좌표가 **미세하게 부정확함**

### 증거

test_3.json (4개 코너, 직사각형이어야 함):
```
Point 1: ( 2.86,  2.62)  ← 오른쪽 위
Point 2: (-4.89,  2.65)  ← 왼쪽 위 (Y가 2.62가 아니라 2.65!)
Point 3: (-4.96, -10.39) ← 왼쪽 아래 (X가 -4.89가 아니라 -4.96!)
Point 4: ( 2.84, -10.41) ← 오른쪽 아래 (X가 2.86이 아니라 2.84!)
```

**완벽한 직사각형이라면**:
```
Point 1: ( 2.85,  2.63)
Point 2: (-4.93,  2.63)  ← 같은 Z
Point 3: (-4.93, -10.40) ← 같은 X
Point 4: ( 2.85, -10.40) ← 같은 X, 같은 Z
```

### 왜 5평 방은 작동하고 파노라마 방은 안 되는가?

- **5평 방**: 수동으로 만든 **완벽한 직사각형 좌표**
  ```
  [-2.05, 2.5], [2.05, 2.5], [2.05, -2.5], [-2.05, -2.5]
  ```
  → 벽이 정확히 정렬됨

- **파노라마 방**: HorizonNet 변환으로 생성된 **거의 직사각형 좌표**
  ```
  [2.86, 2.62], [-4.89, 2.65], [-4.96, -10.39], [2.84, -10.41]
  ```
  → 미세한 오차가 누적되어 벽-바닥 사이에 틈 발생

## 왜 이런 오차가 발생하는가?

### 현재 UV→3D 변환 로직 (horizonNetConverter.ts:70)

```typescript
const verticalAngle = (v - 0.5) * Math.PI; // -π/2 ~ π/2
let radius = Math.abs(roomHeight / Math.tan(verticalAngle));
```

**문제점**:
1. `roomHeight`를 전체 방 높이(천장~바닥)로 사용
2. 실제로는 카메라 위치에서 바닥까지의 높이(`|z1|`)를 사용해야 함
3. `v=0.5`를 수평선으로 가정하지만, 실제 카메라 높이는 방마다 다름

### 구체적 예시

test_3.json:
- z0 = 50 (천장까지)
- z1 = -36.7 (바닥까지)
- roomHeight = 86.7m

코너 1: v=0.688 (바닥)
```typescript
verticalAngle = (0.688 - 0.5) * π = 0.188 * π = 0.59 rad (33.8°)
radius = 86.7 / tan(0.59) = 86.7 / 0.67 = 129m
실제 사용 (scale=0.03): 3.88m
```

**문제**: 바닥을 볼 때는 `z1`의 거리를 사용해야 하는데, 전체 `roomHeight`를 사용함!

올바른 계산:
```typescript
heightToFloor = |z1| = 36.7m
radius = 36.7 / tan(0.59) = 36.7 / 0.67 = 54.8m
실제 사용 (scale=0.03): 1.64m
```

## 해결 방안

### 방안 1: UV 변환 공식 수정 ⭐ (권장)

`horizonNetConverter.ts`의 반지름 계산을 수정하여 정확한 거리 계산:

```typescript
// v 좌표를 수직 각도로 변환
const verticalAngle = (v - 0.5) * Math.PI;

// 바닥 vs 천장에 따라 올바른 높이 사용
const heightToSurface = v > 0.5 ? Math.abs(z1) : z0;

// 반지름 계산
let radius = heightToSurface / Math.abs(Math.tan(verticalAngle));
```

**장점**:
- 근본 원인 해결
- 모든 방에 대해 더 정확한 좌표 생성
- 직사각형 보정 불필요

**단점**:
- 변환 공식이 복잡해짐
- 여전히 약간의 오차 가능 (Horizon Net 모델 자체의 한계)

### 방안 2: 후처리로 좌표 정규화

변환 후 4개 코너 방을 완벽한 직사각형으로 보정:

```typescript
if (floorPoints.length === 4) {
  // normalizeToRectangle 함수 개선
  floorPoints = improvedNormalizeToRectangle(floorPoints);
}
```

**장점**:
- 구현이 간단
- 직사각형 방에서 완벽한 정렬 보장

**단점**:
- 4개 코너 방에만 적용 가능
- 5개 이상 코너 방은 여전히 문제
- 원본 형태를 왜곡할 수 있음

### 방안 3: 시각적 보정 (임시 해결책)

벽을 약간 더 두껍게 만들거나, 바닥을 약간 확장하여 틈 숨김:

```typescript
// useThreeSetup.ts
const wallThickness = 0.25; // 0.2 → 0.25로 증가

// 또는 바닥을 약간 확장
const expandedFloorPoints = expandPolygon(layout.floorPoints, 0.05);
```

**장점**:
- 빠른 임시 조치
- 기존 코드 최소 변경

**단점**:
- 근본 해결 아님
- 큰 오차에는 효과 없음
- 벽이 너무 두꺼워 보일 수 있음

## 권장 조치

1. **1단계**: 방안 1 (UV 변환 공식 수정) 적용
   - `horizonNetConverter.ts`의 `convertHorizonNetToLayout` 함수 수정
   - 바닥/천장에 따라 올바른 높이 사용

2. **2단계**: 변환 결과 검증
   - 직사각형 방의 좌표가 더 정확해졌는지 확인
   - X/Z 좌표가 정렬되는지 확인

3. **3단계** (필요시): 방안 2 추가 적용
   - 여전히 오차가 크면 4개 코너 방에 한해 정규화 적용

## 테스트 계획

1. test_3.json, test_4.json, test_6.json (4개 코너 방)
   - 수정 전후 좌표 비교
   - 직사각형 정렬도 확인

2. test_1.json, test_5.json (6개 코너 방)
   - 변환 품질 개선 확인

3. test_2.json (10개 코너 방)
   - 복잡한 형태에서도 작동하는지 확인

## 결론

**벽 생성 로직은 문제없음!**

문제는 HorizonNet UV→3D 변환이 부정확한 좌표를 생성하는 것입니다.

해결책: 변환 공식에서 바닥/천장까지의 정확한 높이를 사용하여 더 정확한 반지름 계산.
