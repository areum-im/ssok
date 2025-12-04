import { FurnitureItem } from '../data/types';

/**
 * 총 물량 계산 (CBM)
 * - 폐기/새 가구 제외
 * - 배치된 가구만 포함
 */
export function calculateTotalCBM(inventory: FurnitureItem[]): string {
  return inventory
    .filter(item => item.status === 'take' && item.placed)
    .reduce((total, item) => total + parseFloat(item.size), 0)
    .toFixed(1);
}

/**
 * CBM 기반 트럭 크기 계산
 */
export function getTruckSize(cbm: number): string {
  if (cbm < 3) return '1톤 트럭';
  if (cbm < 5) return '2.5톤 트럭';
  if (cbm < 8) return '5톤 트럭';
  return '5톤 이상';
}

/**
 * 레이아웃 중심점 계산
 */
export function getLayoutCenter(
  walls: any[],
  rooms: any[],
  furniture: any[]
): { x: number; y: number } {
  if (walls.length === 0 && rooms.length === 0 && furniture.length === 0) {
    return { x: 400, y: 300 }; // Default center if empty
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  // 벽 좌표 포함
  walls.forEach(wall => {
    minX = Math.min(minX, wall.start.x, wall.end.x);
    maxX = Math.max(maxX, wall.start.x, wall.end.x);
    minY = Math.min(minY, wall.start.y, wall.end.y);
    maxY = Math.max(maxY, wall.start.y, wall.end.y);
  });

  // 방 좌표 포함
  rooms.forEach(room => {
    room.points.forEach((point: any) => {
      minX = Math.min(minX, point.x);
      maxX = Math.max(maxX, point.x);
      minY = Math.min(minY, point.y);
      maxY = Math.max(maxY, point.y);
    });
  });

  // 가구 좌표 포함
  furniture.forEach(item => {
    minX = Math.min(minX, item.position.x);
    maxX = Math.max(maxX, item.position.x);
    minY = Math.min(minY, item.position.y);
    maxY = Math.max(maxY, item.position.y);
  });

  // 모든 요소를 포함하는 영역의 중심점 계산
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  return { x: centerX, y: centerY };
}
