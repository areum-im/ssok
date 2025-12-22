import { create } from "zustand";
import type { FurnitureItem } from "@/app/editor/new/floorplan/data/types";

// 2D 좌표 타입
export interface Point2D {
  x: number;
  y: number;
}

// 문/창문 데이터 (벽에 종속됨)
export interface Opening {
  id: string;
  type: "door" | "window";
  position: number; // 0 ~ 1 (벽 시작점으로부터의 상대 위치)
  width: number; // 폭 (cm)
}

// 벽 데이터 (선)
export interface Wall {
  id: string;
  start: Point2D;
  end: Point2D;
  thickness: number; // 벽 두께 (cm)
  openings?: Opening[]; // 문/창문 목록
  roomId?: string; // 이 벽이 속한 방의 ID
}

// 방 데이터 (면)
export interface Room {
  id: string;
  name: string;
  points: Point2D[]; // 다각형 꼭짓점들
  color?: string;
}

// 가구 데이터
export interface Furniture {
  id: string;
  type: string; // 'sofa', 'bed', 'desk' 등
  name: string;
  position: Point2D;
  rotation: number; // 회전 각도 (도)
  width: number; // cm
  depth: number; // cm
  height: number; // cm
  memo?: string; // 메모
}


// 에디터 상태
interface EditorState {
  // 도면 데이터
  walls: Wall[];
  rooms: Room[];
  furniture: Furniture[];

  // 뷰 모드
  viewMode: "2d" | "3d";

  // 편집 모드
  editMode: "select" | "wall" | "room" | "furniture" | "door" | "window" | null;

  // 선택된 객체
  selectedId: string | null;

  // 설정
  wallHeight: number; // 벽 높이 (cm)
  setWallHeight: (height: number) => void;

  // 액션들
  addWall: (wall: Wall) => void;
  updateWall: (id: string, wall: Partial<Wall>) => void;
  deleteWall: (id: string) => void;

  addRoom: (room: Room) => void;
  updateRoom: (id: string, room: Partial<Room>) => void;
  deleteRoom: (id: string) => void;

  addFurniture: (furniture: Furniture) => void;
  updateFurniture: (id: string, furniture: Partial<Furniture>) => void;
  deleteFurniture: (id: string) => void;

  setViewMode: (mode: "2d" | "3d") => void;
  setEditMode: (
    mode: "select" | "wall" | "room" | "furniture" | "door" | "window" | null
  ) => void;
  setSelectedId: (id: string | null) => void;

  // 전체 데이터 로드 (MongoDB에서 불러올 때)
  loadLayoutData: (data: {
    walls: Wall[];
    rooms: Room[];
    furniture: Furniture[];
  }) => void;

  // 전체 데이터 가져오기 (저장할 때)
  getLayoutData: () => {
    walls: Wall[];
    rooms: Room[];
    furniture: Furniture[];
  };

  // 히스토리 관리
  history: { walls: Wall[]; rooms: Room[]; furniture: Furniture[] }[];
  future: { walls: Wall[]; rooms: Room[]; furniture: Furniture[] }[];

  saveHistory: () => void;
  undo: () => void;
  redo: () => void;

  // 초기화
  reset: () => void;

  // 가구 초기화
  initializeFurniture: (selectedItems: FurnitureItem[]) => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  // 초기 데이터
  walls: [],
  rooms: [],
  furniture: [],

  history: [],
  future: [],

  viewMode: "2d",
  editMode: "select", // 기본값은 선택 모드
  selectedId: null,
  wallHeight: 240, // 기본 벽 높이 240cm

  setWallHeight: (height) => set({ wallHeight: height }),

  // --- 히스토리 액션 ---
  saveHistory: () => {
    const { walls, rooms, furniture, history } = get();
    // 깊은 복사로 현재 상태 스냅샷 생성
    const snapshot = JSON.parse(JSON.stringify({ walls, rooms, furniture }));

    // 최대 히스토리 제한 (예: 30단계)
    const newHistory = [...history, snapshot].slice(-30);

    set({
      history: newHistory,
      future: [] // 새로운 변경이 일어나면 Redo 스택은 초기화
    });
    // console.log("💾 History Saved. Total:", newHistory.length);
  },

  undo: () => {
    const { history, future, walls, rooms, furniture } = get();
    if (history.length === 0) return;

    // 현재 상태를 future에 백업
    const currentSnapshot = JSON.parse(JSON.stringify({ walls, rooms, furniture }));
    const previousSnapshot = history[history.length - 1];
    const newHistory = history.slice(0, -1);

    set({
      walls: previousSnapshot.walls,
      rooms: previousSnapshot.rooms,
      furniture: previousSnapshot.furniture,
      history: newHistory,
      future: [currentSnapshot, ...future],
      // 선택 상태 초기화 (안전하게)
      selectedId: null,
      editMode: 'select'
    });
    // console.log("⏪ Undo Performed");
  },

  redo: () => {
    const { history, future, walls, rooms, furniture } = get();
    if (future.length === 0) return;

    // 현재 상태를 history에 백업
    const currentSnapshot = JSON.parse(JSON.stringify({ walls, rooms, furniture }));
    const nextSnapshot = future[0];
    const newFuture = future.slice(1);

    set({
      walls: nextSnapshot.walls,
      rooms: nextSnapshot.rooms,
      furniture: nextSnapshot.furniture,
      history: [...history, currentSnapshot],
      future: newFuture,
      selectedId: null,
      editMode: 'select'
    });
    // console.log("⏩ Redo Performed");
  },
  // --------------------

  // 벽 관련 액션
  addWall: (wall) =>
    set((state) => ({ walls: [...state.walls, wall] })),

  updateWall: (id, wallUpdate) =>
    set((state) => ({
      walls: state.walls.map((wall) =>
        wall.id === id ? { ...wall, ...wallUpdate } : wall
      ),
    })),

  deleteWall: (id) =>
    set((state) => ({
      walls: state.walls.filter((wall) => wall.id !== id),
    })),

  // 방 관련 액션
  addRoom: (room) =>
    set((state) => ({ rooms: [...state.rooms, room] })),

  updateRoom: (id, roomUpdate) =>
    set((state) => ({
      rooms: state.rooms.map((room) =>
        room.id === id ? { ...room, ...roomUpdate } : room
      ),
    })),

  deleteRoom: (id) =>
    set((state) => ({
      rooms: state.rooms.filter((room) => room.id !== id),
    })),

  // 가구 관련 액션
  addFurniture: (item) =>
    set((state) => ({ furniture: [...state.furniture, item] })),

  updateFurniture: (id, itemUpdate) =>
    set((state) => ({
      furniture: state.furniture.map((item) =>
        item.id === id ? { ...item, ...itemUpdate } : item
      ),
    })),

  deleteFurniture: (id) =>
    set((state) => ({
      furniture: state.furniture.filter((item) => item.id !== id),
    })),

  // 뷰/편집 모드
  setViewMode: (mode) => set({ viewMode: mode }),
  setEditMode: (mode) => set({ editMode: mode, selectedId: null }),
  setSelectedId: (id) => set({ selectedId: id }),

  // 데이터 로드/저장
  loadLayoutData: (data) =>
    set({
      walls: data.walls,
      rooms: data.rooms,
      furniture: data.furniture,
      history: [], // 로드 시 히스토리 초기화
      future: []
    }),

  getLayoutData: () => {
    const state = get();
    return {
      walls: state.walls,
      rooms: state.rooms,
      furniture: state.furniture,
    };
  },

  // 초기화
  reset: () => resetEditorStore(set, get),

  // 가구 초기화
  initializeFurniture: (selectedItems: FurnitureItem[]) => {
    // 캔버스 크기 (기본값: 800x600)
    const canvasWidth = 800;
    const canvasHeight = 600;

    // 중앙 영역 (캔버스의 30~70% 범위)
    const centerMinX = canvasWidth * 0.3;
    const centerMaxX = canvasWidth * 0.7;
    const centerMinY = canvasHeight * 0.3;
    const centerMaxY = canvasHeight * 0.7;

    const newFurniture: Furniture[] = selectedItems.map((item, index) => {
      // 원형으로 분산 배치 (중앙 기준)
      const angle = (index * (360 / selectedItems.length)) * (Math.PI / 180);
      const radius = Math.min(canvasWidth, canvasHeight) * 0.2; // 캔버스의 20% 반경
      const centerX = canvasWidth / 2;
      const centerY = canvasHeight / 2;

      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);

      return {
        id: `furniture-${Date.now()}-${Math.random()
          .toString(36)
          .substring(2, 9)}`, // Unique ID
        type: item.type || item.category || 'box', // item.type 우선, 없으면 category 사용
        name: item.name,
        position: { x: Math.round(x), y: Math.round(y) }, // 원형 분산 배치
        rotation: 0,
        width: item.width || 100, // FurnitureItem에서 width 가져오기, 없으면 기본값
        depth: item.depth || 100, // FurnitureItem에서 depth 가져오기, 없으면 기본값
        height: item.height || 100, // FurnitureItem에서 height 가져오기, 없으면 기본값
        memo: undefined,
      };
    });
    set({ furniture: newFurniture });
  },
}));

// Function to reset the store to its initial state
const resetEditorStore = (set: any, get: () => EditorState) => {
  set({
    walls: [],
    rooms: [],
    furniture: [],
    viewMode: "2d",
    editMode: null,
    selectedId: null,
    wallHeight: 240,
  });
};
