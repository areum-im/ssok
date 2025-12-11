import { Point2D } from '@/store/editorStore';

// 면적 계산 (Shoelace Formula)
export const calculateArea = (points: Point2D[]): number => {
  if (points.length < 3) return 0;

  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    area += points[i].x * points[j].y;
    area -= points[j].x * points[i].y;
  }

  // 픽셀 제곱 -> 미터 제곱 변환 (50px = 1m => 2500px² = 1m²)
  return Math.abs(area / 2) / 2500;
};

// 평수 변환 및 포맷팅
export const formatArea = (areaM2: number): string => {
  const pyeong = areaM2 / 3.3058;
  return `${areaM2.toFixed(1)}m² (${pyeong.toFixed(1)}평)`;
};

// 화면 좌표 -> 월드 좌표 변환
export const toWorld = (screenX: number, screenY: number, scale: number, offset: Point2D): Point2D => {
  return {
    x: (screenX - offset.x) / scale,
    y: (screenY - offset.y) / scale,
  };
};

// 월드 좌표 -> 화면 좌표 변환 (필요시 사용)
export const toScreen = (worldX: number, worldY: number, scale: number, offset: Point2D): Point2D => {
  return {
    x: worldX * scale + offset.x,
    y: worldY * scale + offset.y,
  };
};

// 점이 다각형 내부에 있는지 확인 (Ray Casting 알고리즘)
export const isPointInPolygon = (point: Point2D, polygon: Point2D[]): boolean => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;

    const intersect = ((yi > point.y) !== (yj > point.y))
      && (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
};
