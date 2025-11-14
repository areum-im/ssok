/**
 * @file HorizonNet AI 모델의 출력 데이터를 에디터 RoomLayout으로 변환하는 유틸리티
 * @description 360도 파노라마 이미지에서 추출한 방의 UV 좌표를 3D 월드 좌표로 변환
 *
 * 🔧 FIX: Equirectangular projection의 올바른 변환 공식 적용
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

  // 3. UV 좌표를 3D 월드 좌표로 변환 (수정된 공식)
  const floorPoints: [number, number][] = [];

  floorUVs.forEach(([u, v], index) => {
    // u 좌표 → 수평 각도 θ (0~2π 라디안)
    const theta = u * 2 * Math.PI;

    // 🔧 FIX: Equirectangular projection의 올바른 v 좌표 변환
    // v=0 → 90° (위쪽), v=0.5 → 0° (수평), v=1 → -90° (아래쪽)
    //
    // Equirectangular에서 v는 위도를 나타냄:
    // - v=0: 북극 (90°)
    // - v=0.5: 적도 (0°)
    // - v=1: 남극 (-90°)
    //
    // 파노라마 카메라의 수평선을 기준으로 한 각도:
    const verticalAngle = (0.5 - v) * Math.PI; // 90° ~ -90° 범위 (위에서 아래로)

    // 반지름 계산
    // tan(verticalAngle) = -roomHeight / radius (아래쪽이 음수 각도이므로)
    // radius = -roomHeight / tan(verticalAngle)
    //
    // 하지만 바닥은 아래쪽(음수 각도)이므로:
    // radius = roomHeight / Math.abs(tan(verticalAngle))

    let radius: number;

    if (Math.abs(verticalAngle) < 0.001) {
      // 수평선에 매우 가까움 → 매우 먼 거리
      radius = roomHeight * 10; // 충분히 큰 값
    } else {
      // 일반적인 경우
      // 카메라 높이에서 본 거리 계산
      // 바닥까지의 높이는 |z1|, 천장까지의 높이는 z0
      // v > 0.5이면 바닥 쪽을 보고 있음
      const heightToSurface = v > 0.5 ? Math.abs(z1) : z0;

      // tan(angle) = height / distance
      // distance = height / tan(angle)
      radius = heightToSurface / Math.abs(Math.tan(verticalAngle));
    }

    // 예외 처리: 무한대 또는 비정상적으로 큰 값 방지
    if (!isFinite(radius) || radius > 1000) {
      radius = roomHeight * 2;
    }

    // 스케일 적용
    radius *= scale;

    // 극좌표 → 직교좌표 변환
    const x = radius * Math.cos(theta);
    const z = radius * Math.sin(theta);

    console.log(`  코너 ${index + 1}: u=${u.toFixed(3)}, v=${v.toFixed(3)} → θ=${(theta * 180 / Math.PI).toFixed(1)}°, vertAngle=${(verticalAngle * 180 / Math.PI).toFixed(1)}°, r=${radius.toFixed(2)} → (${x.toFixed(2)}, ${z.toFixed(2)})`);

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

  // 5. RoomLayout 객체 생성
  const layout: RoomLayout = {
    name: roomName,
    area: area,
    floorPoints: floorPoints,
  };

  return layout;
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

  return area / 2;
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
