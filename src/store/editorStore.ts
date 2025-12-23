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
// 히스토리 스냅샷 타입
interface HistorySnapshot {
  walls: Wall[];
  rooms: Room[];
  furniture: Furniture[];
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
  // 히스토리 (Undo/Redo)
  history: HistorySnapshot[];
  future: HistorySnapshot[];
  saveHistory: () => void;
  undo: () => void;
  redo: () => void;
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
  // 초기화
  reset: () => void;
  // 가구 초기화
  initializeFurniture: (selectedItems: FurnitureItem[]) => void;
}
export const useEditorStore = create<EditorState>((set, get) => ({
  // 초기 상태
  walls: [],
  rooms: [],
  furniture: [],
  viewMode: "2d",
  editMode: null,
  selectedId: null,
  wallHeight: 240, // 기본 2.4m
  // 히스토리 초기 상태
  history: [],
  future: [],
  setWallHeight: (height) => set({ wallHeight: height }),
  // 히스토리 저장
  saveHistory: () => {
    const state = get();
    const snapshot: HistorySnapshot = {
      walls: JSON.parse(JSON.stringify(state.walls)),
      rooms: JSON.parse(JSON.stringify(state.rooms)),
      furniture: JSON.parse(JSON.stringify(state.furniture)),
    };
    set({
      history: [...state.history, snapshot],
      future: [], // 새로운 액션 시 future 초기화
    });
  },
  // Undo
  undo: () => {
    const state = get();
    if (state.history.length === 0) return;
    const currentSnapshot: HistorySnapshot = {
      walls: JSON.parse(JSON.stringify(state.walls)),
      rooms: JSON.parse(JSON.stringify(state.rooms)),
      furniture: JSON.parse(JSON.stringify(state.furniture)),
    };
    const previousSnapshot = state.history[state.history.length - 1];
    const newHistory = state.history.slice(0, -1);
    set({
      walls: JSON.parse(JSON.stringify(previousSnapshot.walls)),
      rooms: JSON.parse(JSON.stringify(previousSnapshot.rooms)),
      furniture: JSON.parse(JSON.stringify(previousSnapshot.furniture)),
      history: newHistory,
      future: [...state.future, currentSnapshot],
    });
  },
  // Redo
  redo: () => {
    const state = get();
    if (state.future.length === 0) return;
    const currentSnapshot: HistorySnapshot = {
      walls: JSON.parse(JSON.stringify(state.walls)),
      rooms: JSON.parse(JSON.stringify(state.rooms)),
      furniture: JSON.parse(JSON.stringify(state.furniture)),
    };
    const nextSnapshot = state.future[state.future.length - 1];
    const newFuture = state.future.slice(0, -1);
    set({
      walls: JSON.parse(JSON.stringify(nextSnapshot.walls)),
      rooms: JSON.parse(JSON.stringify(nextSnapshot.rooms)),
      furniture: JSON.parse(JSON.stringify(nextSnapshot.furniture)),
      history: [...state.history, currentSnapshot],
      future: newFuture,
    });
  },
  // 벽 관련 액션
  addWall: (wall) =>
    set((state) => ({
      walls: [...state.walls, wall],
    })),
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
    set((state) => ({
      rooms: [...state.rooms, room],
    })),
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
  addFurniture: (furniture) =>
    set((state) => ({
      furniture: [...state.furniture, furniture],
    })),
  updateFurniture: (id, furnitureUpdate) =>
    set((state) => ({
      furniture: state.furniture.map((item) =>
        item.id === id ? { ...item, ...furnitureUpdate } : item
      ),
    })),
  deleteFurniture: (id) =>
    set((state) => ({
      furniture: state.furniture.filter((item) => item.id !== id),
    })),
  // 뷰/편집 모드
  setViewMode: (mode) => set({ viewMode: mode }),
  setEditMode: (mode) => set({ editMode: mode }),
  setSelectedId: (id) => set({ selectedId: id }),
  // 데이터 로드/저장
  loadLayoutData: (data) =>
    set({
      walls: data.walls,
      rooms: data.rooms,
      furniture: data.furniture,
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
    const newFurniture: Furniture[] = selectedItems.map((item) => ({
      id: `furniture-${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 9)}`, // Unique ID
      type: item.type || item.category || 'box', // item.type 우선, 없으면 category 사용
      name: item.name,
      position: { x: 0, y: 0 }, // Default position, will be adjusted in editor
      rotation: 0,
      width: item.width || 100, // FurnitureItem에서 width 가져오기, 없으면 기본값
      depth: item.depth || 100, // FurnitureItem에서 depth 가져오기, 없으면 기본값
      height: item.height || 100, // FurnitureItem에서 height 가져오기, 없으면 기본값
      memo: undefined,
    }));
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