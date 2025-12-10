import { Wall, Point2D } from '@/store/editorStore';

/**
 * 두 점이 거의 같은 위치인지 확인 (오차 허용)
 * @param p1 첫 번째 점
 * @param p2 두 번째 점
 * @param tolerance 허용 오차 (픽셀 단위, 기본값 1px - 엄격한 체크)
 * @returns 두 점이 같은 위치로 간주되면 true
 */
export function isSamePoint(p1: Point2D, p2: Point2D, tolerance: number = 1): boolean {
  return Math.abs(p1.x - p2.x) < tolerance && Math.abs(p1.y - p2.y) < tolerance;
}

/**
 * 두 벽이 같은 벽인지 확인
 * - 완전히 같은 벽이거나
 * - 같은 직선 위에 있고 선분이 겹치면 중복으로 판단
 * 
 * @param wall1 첫 번째 벽
 * @param wall2 두 번째 벽
 * @param tolerance 좌표 오차 허용 범위 (기본값 1px - 엄격한 체크)
 * @returns 두 벽이 같거나 겹치면 true
 */
export function isSameWall(wall1: Wall, wall2: Wall, tolerance: number = 1): boolean {
  // 케이스 1: 시작점과 끝점이 정확히 일치
  const sameDirection = 
    isSamePoint(wall1.start, wall2.start, tolerance) && 
    isSamePoint(wall1.end, wall2.end, tolerance);

  // 케이스 2: 시작점과 끝점이 반대 방향 (역방향 벽)
  const oppositeDirection = 
    isSamePoint(wall1.start, wall2.end, tolerance) && 
    isSamePoint(wall1.end, wall2.start, tolerance);

  if (sameDirection || oppositeDirection) {
    return true;
  }

  // 케이스 3: 같은 직선 위에 있고 선분이 겹치는지 체크
  return areWallsOverlapping(wall1, wall2, tolerance);
}

/**
 * 두 벽이 같은 직선 위에 있고 선분이 겹치는지 확인
 * 
 * @param wall1 첫 번째 벽
 * @param wall2 두 번째 벽
 * @param tolerance 좌표 오차 허용 범위
 * @returns 겹치면 true
 */
function areWallsOverlapping(wall1: Wall, wall2: Wall, tolerance: number): boolean {
  // 1. 두 벽의 방향 벡터 계산
  const dx1 = wall1.end.x - wall1.start.x;
  const dy1 = wall1.end.y - wall1.start.y;
  const dx2 = wall2.end.x - wall2.start.x;
  const dy2 = wall2.end.y - wall2.start.y;

  // 벽 길이 계산
  const len1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
  const len2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

  // 길이가 0인 벽은 무시
  if (len1 < tolerance || len2 < tolerance) {
    return false;
  }

  // 2. 정규화된 방향 벡터
  const ndx1 = dx1 / len1;
  const ndy1 = dy1 / len1;
  const ndx2 = dx2 / len2;
  const ndy2 = dy2 / len2;

  // 3. 외적으로 평행 여부 확인 (정규화된 벡터 사용)
  const crossProduct = ndx1 * ndy2 - ndy1 * ndx2;
  
  // console.log('🔍 중복 체크:', {
  //   wall1: { start: wall1.start, end: wall1.end },
  //   wall2: { start: wall2.start, end: wall2.end },
  //   crossProduct: crossProduct,
  //   isParallel: Math.abs(crossProduct) <= 0.01
  // });
  
  // 평행하지 않으면 겹치지 않음 (임계값을 작게 설정)
  // 이 체크를 먼저 해서 수직 벽끼리는 바로 false 반환
  if (Math.abs(crossProduct) > 0.01) { // 약 0.57도 이내여야 평행
    // console.log('  → 평행하지 않음, 겹치지 않음');
    return false;
  }

  // console.log('  → 평행함, 직선 위 체크 진행');

  // 여기까지 왔다면 두 벽은 평행함

  // 4. 같은 직선 위에 있는지 확인
  // wall2의 시작점과 끝점이 모두 wall1을 지나는 직선 위에 있는지 체크
  const dx_start = wall2.start.x - wall1.start.x;
  const dy_start = wall2.start.y - wall1.start.y;
  const dx_end = wall2.end.x - wall1.start.x;
  const dy_end = wall2.end.y - wall1.start.y;
  
  // wall1의 방향 벡터에 수직인 벡터: (-dy1, dx1)
  // 점-직선 거리 = |(dx * (-dy1) + dy * dx1)| / len1
  const perpDistance_start = Math.abs(dx_start * (-dy1) + dy_start * dx1) / len1;
  const perpDistance_end = Math.abs(dx_end * (-dy1) + dy_end * dx1) / len1;
  
  // console.log('  직선 위 거리:', {
  //   perpDistance_start,
  //   perpDistance_end,
  //   threshold: tolerance * 2
  // });
  
  // wall2의 양 끝점이 모두 wall1의 직선 위에 있어야 함
  if (perpDistance_start > tolerance * 2 || perpDistance_end > tolerance * 2) {
    // console.log('  → 같은 직선 위에 없음, 겹치지 않음');
    return false;
  }

  // console.log('  → 같은 직선 위에 있음, 선분 겹침 체크');

  // 5. 선분 겹침 확인 (1D projection)
  // 벽의 방향에 따라 x 또는 y 축으로 투영
  let wall1Min, wall1Max, wall2Min, wall2Max;

  if (Math.abs(dx1) > Math.abs(dy1)) {
    // 주로 수평 벽 (x축 기준)
    wall1Min = Math.min(wall1.start.x, wall1.end.x);
    wall1Max = Math.max(wall1.start.x, wall1.end.x);
    wall2Min = Math.min(wall2.start.x, wall2.end.x);
    wall2Max = Math.max(wall2.start.x, wall2.end.x);
  } else {
    // 주로 수직 벽 (y축 기준)
    wall1Min = Math.min(wall1.start.y, wall1.end.y);
    wall1Max = Math.max(wall1.start.y, wall1.end.y);
    wall2Min = Math.min(wall2.start.y, wall2.end.y);
    wall2Max = Math.max(wall2.start.y, wall2.end.y);
  }

  // 선분이 겹치는지 확인
  // 중요: 끝점만 닿는 경우는 겹침이 아니라 연결!
  // 진짜 겹침: 선분의 내부가 겹쳐야 함
  const EPSILON = 0.1; // 부동소수점 오차 허용
  const overlaps = 
    (wall2Min < wall1Max - EPSILON && wall2Max > wall1Min + EPSILON);

  // console.log('  선분 겹침:', { wall1Min, wall1Max, wall2Min, wall2Max, overlaps });
  // console.log('  → 최종 결과:', overlaps ? '중복!' : '중복 아님');

  return overlaps;
}

/**
 * 기존 벽 배열에 새 벽을 추가하되, 중복되는 벽은 제거
 * 
 * 동작 방식:
 * 1. 새 벽이 기존 벽과 중복되면 → 추가하지 않음
 * 2. 중복되지 않으면 → 기존 배열에 추가
 * 
 * @param existingWalls 기존 벽 배열
 * @param newWall 추가하려는 새 벽
 * @param tolerance 좌표 오차 허용 범위
 * @returns 중복 제거된 벽 배열
 */
export function addWallWithDeduplication(
  existingWalls: Wall[], 
  newWall: Wall, 
  tolerance: number = 1
): Wall[] {
  // 기존 벽 중에 같은 벽이 있는지 확인
  const isDuplicate = existingWalls.some(existingWall => 
    isSameWall(existingWall, newWall, tolerance)
  );

  // 중복이면 기존 배열 그대로 반환, 아니면 새 벽 추가
  if (isDuplicate) {
    console.log(`🔄 중복 벽 감지됨 - 추가하지 않음:`, {
      start: newWall.start,
      end: newWall.end
    });
    return existingWalls;
  }

  return [...existingWalls, newWall];
}

/**
 * 여러 개의 새 벽을 기존 벽 배열에 추가하되, 중복 제거
 * 
 * 사용 예시: 방을 그릴 때 4개의 벽을 한 번에 추가
 * 
 * @param existingWalls 기존 벽 배열
 * @param newWalls 추가하려는 새 벽 배열
 * @param tolerance 좌표 오차 허용 범위 (기본값 1px)
 * @returns 중복 제거된 벽 배열
 */
export function mergeWalls(
  existingWalls: Wall[], 
  newWalls: Wall[], 
  tolerance: number = 1
): Wall[] {
  let result = [...existingWalls];

  for (const newWall of newWalls) {
    result = addWallWithDeduplication(result, newWall, tolerance);
  }

  // console.log(`✅ 벽 병합 완료: 기존 ${existingWalls.length}개 + 신규 ${newWalls.length}개 → 최종 ${result.length}개`);
  
  return result;
}
