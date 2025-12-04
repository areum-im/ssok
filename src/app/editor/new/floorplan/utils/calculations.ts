import { Item } from '@radix-ui/react-select';
import { FurnitureItem } from '../data/types';

/**
 * 총 물량 계산 (CBM)
 * - 폐기/새 가구 제외
 * - 배치된 가구만 포함
 * - 가구의 실제 크기(가로x세로x높이)를 기반으로 실시간 계산
 */
export function calculateTotalCBM(inventory: FurnitureItem[]): string {
  return inventory
    .filter(item => item.status === 'take' && item.placed)
    .reduce((total, item) => {
      // 값이 없으면 0으로 처리
      const w = item.width || 0; 
      const d = item.depth || 0;
      const h = item.height || 0;

      // 공식: (가로cm x 깊이cm x 높이cm) * 1,000,000 = cbm
      const itemCBM = (w * d * h) / 1000000;
      return total + itemCBM;
    }, 0)
    .toFixed(1);
}

/**
 * 개별 가구 CBM 계산
 */
export function calculateItemCBM(item: FurnitureItem): string {
  const w = item.width || 0;
  const d = item.depth || 0;
  const h = item.height || 0;
  return ((w * d * h) / 1000000).toFixed(1);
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

/**
 * 점이 다각형 내부에 있는지 확인 (Ray Casting Algorithm)
 * @param point 검사할 점 {x, y}
 * @param polygon 다각형 점들의 배열 [{x, y}, ...]
 */
export function isPointInPolygon(point: { x: number; y: number }, polygon: { x: number; y: number }[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;

    const intersect = ((yi > point.y) !== (yj > point.y))
        && (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}
