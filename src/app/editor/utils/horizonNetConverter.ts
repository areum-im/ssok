/**
 * @file HorizonNet AI 모델의 출력 데이터를 에디터 RoomLayout으로 변환하는 유틸리티
 * @description 360도 파노라마 이미지에서 추출한 방의 UV 좌표를 3D 월드 좌표로 변환
 */

/**
 * HorizonNet 모델의 출력 데이터 타입
 */
export interface HorizonNetData {
  z0: number; // 천장까지의 거리 (양수)
  z1: number; // 바닥까지의 거리 (음수)
  uv: [number, number][]; // UV 좌표 배열 (0~1 범위)
}

/**
 * 에디터에서 사용하는 RoomLayout 타입
 */
export interface RoomLayout {
  name: string;
  area: number;
  floorPoints: [number, number][]; // [X, Z] 좌표
  walls?: { from: [number, number]; to: [number, number] }[];
}

/**
 * HorizonNet UV 좌표를 3D 월드 좌표로 변환
 * @param horizonData HorizonNet 모델 출력 데이터
 * @param options 변환 옵션 (방 크기 스케일링 등)
 * @returns RoomLayout 에디터에서 사용 가능한 방 레이아웃
 */
export function convertHorizonNetToLayout(
  horizonData: HorizonNetData,
  options?: {
    roomName?: string; // 방 이름 (기본값: "파노라마 방")
    scale?: number; // 크기 스케일 조정 (기본값: 0.03, 약 10~20평 크기)
  }
): RoomLayout {
  const { z0, z1, uv } = horizonData;
  const roomName = options?.roomName || "파노라마 방";
  const scale = options?.scale || 0.03;

  // 1. 방 높이 계산
  const roomHeight = z0 - z1;
  console.log(`🏠 방 높이: ${roomHeight.toFixed(2)}m`);

  // 2. UV 좌표에서 바닥선만 추출 (홀수 인덱스: 1, 3, 5, 7, ...)
  // HorizonNet은 [천장선, 바닥선] 순서로 코너를 반복
  const floorUVs: [number, number][] = [];
  for (let i = 1; i < uv.length; i += 2) {
    floorUVs.push(uv[i]);
  }

  console.log(`📍 바닥 코너 개수: ${floorUVs.length}개`);
  console.log(`📍 바닥 UV 좌표:`, floorUVs);

  // 3. UV 좌표를 3D 월드 좌표로 변환
  const floorPoints: [number, number][] = [];

  floorUVs.forEach(([u, v], index) => {
    // u 좌표 → 수평 각도 θ (0~2π 라디안)
    const theta = u * 2 * Math.PI;

    // v 좌표로 방 반지름 추정
    // v가 클수록 (바닥선) = 멀리 있음 → 더 큰 반지름
    // 간단한 추정: roomHeight 기반으로 반지름 계산
    // tan(각도) = 높이 / 반지름 → 반지름 = 높이 / tan(각도)

    // v 좌표를 수직 각도로 변환 (v=0.5가 수평선이라고 가정)
    // v > 0.5 = 바닥쪽 (아래로 보임)
    const verticalAngle = (v - 0.5) * Math.PI; // -π/2 ~ π/2 범위

    // 🔧 FIX: 바닥/천장에 따라 올바른 높이 사용
    // v > 0.5 (바닥): 카메라에서 바닥까지의 거리 = |z1|
    // v < 0.5 (천장): 카메라에서 천장까지의 거리 = z0
    const heightToSurface = v > 0.5 ? Math.abs(z1) : z0;

    // 반지름 계산: distance = height / tan(angle)
    let radius = Math.abs(heightToSurface / Math.tan(verticalAngle));

    // 예외 처리: tan(0) = 0 → 무한대 방지
    if (!isFinite(radius) || radius > 1000) {
      radius = heightToSurface * 2; // 기본값도 heightToSurface 기반으로
    }

    // 스케일 적용
    radius *= scale;

    // 극좌표 → 직교좌표 변환
    const x = radius * Math.cos(theta);
    const z = radius * Math.sin(theta);

    console.log(`  코너 ${index + 1}: u=${u.toFixed(3)}, v=${v.toFixed(3)} → θ=${(theta * 180 / Math.PI).toFixed(1)}°, vertAngle=${(verticalAngle * 180 / Math.PI).toFixed(1)}°, h=${heightToSurface.toFixed(1)}m, r=${radius.toFixed(2)} → (${x.toFixed(2)}, ${z.toFixed(2)})`);

    floorPoints.push([x, z]);
  });

  // 4. 방 면적 계산 (Shoelace formula) 및 점 순서 보정
  let signedArea = calculatePolygonArea(floorPoints);
  if (signedArea < 0) {
    console.log("🔄 바닥 점 순서가 시계 방향입니다. 반시계 방향으로 뒤집습니다.");
    floorPoints.reverse(); // 점 순서 뒤집기
    signedArea = -signedArea; // 면적 부호도 뒤집기
  }
  const area = signedArea; // 절대 면적 사용
  console.log(`📐 방 면적: ${area.toFixed(2)}m²`);

  // 5. 직사각형으로 보정 (HorizonNet 오차 제거) - [임시 비활성화]
  // const rectanglePoints = normalizeToRectangle(floorPoints);
  // console.log(`📐 직사각형 보정:`);
  // console.log(`  원본 좌표:`, floorPoints);
  // console.log(`  보정 좌표:`, rectanglePoints);

  // 6. RoomLayout 객체 생성 (벽 중심선 좌표로 사용)
  // useThreeSetup.ts에서 벽을 안쪽으로 inset하므로 확장 불필요
  const layout: RoomLayout = {
    name: roomName,
    area: area,
    floorPoints: floorPoints, // 순서 보정된 좌표를 그대로 사용
  };

  return layout;
}

/**
 * 4개 점을 완벽한 직사각형으로 보정
 * @param points 원본 4개 점 (거의 직사각형)
 * @returns 완벽한 직사각형 좌표
 */
function normalizeToRectangle(points: [number, number][]): [number, number][] {
  if (points.length !== 4) {
    console.warn('직사각형 보정은 4개 점에만 적용 가능합니다.');
    return points;
  }

  // 모든 X, Z 좌표 추출
  const xCoords = points.map(p => p[0]);
  const zCoords = points.map(p => p[1]);

  // X 좌표를 2개 그룹으로 분류 (왼쪽/오른쪽)
  xCoords.sort((a, b) => a - b);
  const leftX = (xCoords[0] + xCoords[1]) / 2;   // 왼쪽 2개의 평균
  const rightX = (xCoords[2] + xCoords[3]) / 2;  // 오른쪽 2개의 평균

  // Z 좌표를 2개 그룹으로 분류 (위/아래)
  zCoords.sort((a, b) => b - a); // 내림차순 (Z가 큰 것이 위)
  const topZ = (zCoords[0] + zCoords[1]) / 2;     // 위쪽 2개의 평균
  const bottomZ = (zCoords[2] + zCoords[3]) / 2;  // 아래쪽 2개의 평균

  // 완벽한 직사각형 좌표 생성 (시계방향)
  return [
    [leftX, topZ],     // 왼쪽 위
    [rightX, topZ],    // 오른쪽 위
    [rightX, bottomZ], // 오른쪽 아래
    [leftX, bottomZ]   // 왼쪽 아래
  ];
}

/**
 * 다각형을 바깥쪽으로 확장 (벽 두께 보정용)
 * @param points 원본 다각형 좌표
 * @param offset 확장 거리 (양수 = 바깥으로, 음수 = 안으로)
 * @returns 확장된 좌표
 */
function expandPolygon(points: [number, number][], offset: number): [number, number][] {
  const n = points.length;
  const expandedPoints: [number, number][] = [];

  for (let i = 0; i < n; i++) {
    // 이전, 현재, 다음 점
    const prev = points[(i - 1 + n) % n];
    const curr = points[i];
    const next = points[(i + 1) % n];

    // 이전 → 현재 벡터
    const v1x = curr[0] - prev[0];
    const v1z = curr[1] - prev[1];
    const len1 = Math.sqrt(v1x * v1x + v1z * v1z);

    // 현재 → 다음 벡터
    const v2x = next[0] - curr[0];
    const v2z = next[1] - curr[1];
    const len2 = Math.sqrt(v2x * v2x + v2z * v2z);

    // 정규화된 법선 벡터 (바깥쪽 방향)
    const n1x = -v1z / len1;
    const n1z = v1x / len1;
    const n2x = -v2z / len2;
    const n2z = v2x / len2;

    // 두 법선의 평균 (각 꼭짓점의 이동 방향)
    const nx = (n1x + n2x) / 2;
    const nz = (n1z + n2z) / 2;
    const nLen = Math.sqrt(nx * nx + nz * nz);

    // 확장된 좌표
    const offsetX = curr[0] + (nx / nLen) * offset;
    const offsetZ = curr[1] + (nz / nLen) * offset;

    expandedPoints.push([offsetX, offsetZ]);
  }

  return expandedPoints;
}

/**
 * 다각형 면적 계산 (Shoelace Formula)
 * @param points 다각형의 꼭짓점 좌표 배열
 * @returns 면적 (부호 포함). 양수면 반시계 방향, 음수면 시계 방향.
 */
function calculatePolygonArea(points: [number, number][]): number {
  let area = 0;
  const n = points.length;

  for (let i = 0; i < n; i++) {
    const [x1, z1] = points[i];
    const [x2, z2] = points[(i + 1) % n];
    area += x1 * z2 - x2 * z1;
  }

  return area / 2; // 절대값 제거, 부호 있는 면적 반환
}

/**
 * 변환 결과 검증 함수
 * @param layout 변환된 RoomLayout
 * @returns 검증 통과 여부
 */
export function validateLayout(layout: RoomLayout): boolean {
  // 최소 3개 이상의 코너 필요
  if (layout.floorPoints.length < 3) {
    console.error("❌ 검증 실패: 코너가 3개 미만입니다.");
    return false;
  }

  // 면적이 0보다 커야 함
  if (layout.area <= 0) {
    console.error("❌ 검증 실패: 면적이 0 이하입니다.");
    return false;
  }

  // 좌표가 NaN이 아닌지 확인
  for (const [x, z] of layout.floorPoints) {
    if (!isFinite(x) || !isFinite(z)) {
      console.error("❌ 검증 실패: 유효하지 않은 좌표가 있습니다.");
      return false;
    }
  }

  console.log("✅ 검증 통과: 유효한 RoomLayout입니다.");
  return true;
}
