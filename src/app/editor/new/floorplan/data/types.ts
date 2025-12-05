// 가구 아이템 타입
export interface FurnitureItem {
  id: string;
  name: string;
  category: string;
  icon: any;
  color: string;
  size: string; // CBM
  status: 'take' | 'dispose' | 'new' | 'disposed';
  memo?: string;
  placed?: boolean;
  x?: number;
  y?: number;
  originalId?: string; // 원본 inventory ID 추적
  type?: string; // 3D 모델 매핑용 타입
  width?: number; // 가로 (cm)
  depth?: number; // 세로/깊이 (cm)
  height?: number; // 높이 (cm)
  rotation?: number; // 회전 각도
}

// 도면 그리기 도구 타입
export type DrawingTool = 'select' | 'wall' | 'room' | 'door' | 'window' | null;

// 도구 아이템 타입
export interface ToolItem {
  id: string;
  name: string;
  icon: any;
  color: string;
}
