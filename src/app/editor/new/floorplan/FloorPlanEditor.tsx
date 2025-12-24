import { CompleteModal } from "@/components/modals/CompleteModal"; // CompleteModal 추가
import { useRouter } from "next/navigation";
import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCanvas2D } from "../../hooks/useCanvas2D";
import { useEditorStore } from "@/store/editorStore";
import Canvas3D, { Canvas3DHandle } from "../../components/Canvas3D";
import {
  saveLayout,
  updateLayout,
  analyzeLayout,
} from "@/app/api/layoutService";
import type { LayoutSaveRequest } from "@/types";
import {
  drawGrid,
  drawWalls,
  drawRooms,
  drawFurniture,
  drawTempRectangle,
  drawTempPolygon,
  drawPoint,
  drawLabel,
  drawTempOpening,
  drawTempWall,
  drawRoomVertices, // 방 꼭짓점 그리기
  drawSmartGuides, // 🆕 스마트 가이드
  drawLiveDimension, // 🆕 실시간 치수
  drawDetectedSpaces, // 🆕 닫힌 공간 감지
} from "../../utils/canvasDrawing";
import {
  ArrowLeft,
  Save,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Download,
  Share2,
  Trash2,
  StickyNote,
  Tag,
  Truck,
  Package,
  Plus,
  BrickWall,
  Grid3x3,
  Pentagon,
  RotateCw,
  Settings,
  Square,
  X, // [추가됨] 모달 닫기 버튼용 아이콘
  FileText,
  Search,
  Box,
  ChevronLeft,
  ChevronRight, // [추가됨] 모달 아이콘
} from "lucide-react";

// 분리된 컴포넌트 import
import MemoModal from "./components/MemoModal";
import DeleteModal from "./components/DeleteModal";

// 분리된 데이터 import
import { myFurnitureInventory, furnitureLibrary } from "./data/furnitureData";
import { drawingTools } from "./data/toolsData";
import type { FurnitureItem, DrawingTool } from "./data/types";

// 유틸리티 함수 import
import {
  calculateTotalCBM,
  getTruckSize,
  getLayoutCenter,
  calculateItemCBM,
} from "./utils/calculations";

interface FloorPlanEditorProps {
  floorPlan: any;
  mode: "draw" | "search" | "ai-scan";
  onBack: () => void;
  initialInventory?: FurnitureItem[];
  initialLayoutId?: string; // [추가됨] 수정 모드 시 레이아웃 ID
}

export default function FloorPlanEditor({
  floorPlan,
  mode,
  onBack,
  initialInventory,
  initialLayoutId,
}: FloorPlanEditorProps) {
  // 🔍 디버깅: floorPlan prop 확인
  React.useEffect(() => {
    console.log("🎨 FloorPlanEditor 초기화:", {
      mode,
      hasFloorPlan: !!floorPlan,
      floorPlanKeys: floorPlan ? Object.keys(floorPlan) : [],
      hasLayoutData: !!(floorPlan?.layoutData),
      hasUV: !!(floorPlan?.uv),
      floorPlan: floorPlan,
    });
  }, [floorPlan, mode]);

  const [inventory, setInventory] = useState<FurnitureItem[]>(() => {
    if (initialInventory && initialInventory.length > 0) {
      return initialInventory.map((item) => ({
        ...item,
        status: "take" as const,
        placed: false,
        // item에서 온 크기 정보 유지, 없으면 기본값 사용
        category: item.category || "living",
        width: item.width || 100,
        depth: item.depth || 60,
        height: item.height || 80,
        rotation: 0,
        position: { x: 0, y: 0 },
        size: String(item.size), // Convert number to string
      }));
    }
    return myFurnitureInventory;
  });
  const [inventoryPage, setInventoryPage] = useState(0);
  const [placedItems, setPlacedItems] = useState<FurnitureItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<FurnitureItem | null>(null);
  const [zoom, setZoom] = useState(100);

  // 🔧 Canvas 강제 리렌더링용 더미 state
  const [canvasUpdateTrigger, setCanvasUpdateTrigger] = useState(0);
  const [showMemoModal, setShowMemoModal] = useState(false);
  const [currentMemo, setCurrentMemo] = useState("");
  const [selectedTool, setSelectedTool] = useState<DrawingTool>("select");
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<FurnitureItem | null>(null);
  const [history, setHistory] = useState<
    { inventory: FurnitureItem[]; placedItems: FurnitureItem[] }[]
  >([]);
  const isDeletingRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);

  // [수정됨] 초기 ID가 있으면 그것을 사용, 없으면 null
  const [lastSavedId, setLastSavedId] = useState<string | null>(
    initialLayoutId || null
  );

  const [volumeAnalysis, setVolumeAnalysis] = useState<{
    totalVolume: number;
    estimatedTrucks: string;
  } | null>(null);

  // 가구 검색 쿼리 State
  const [furnitureSearch, setFurnitureSearch] = useState("");

  // 이름 입력 모달 관련 State 및 핸들러
  const [showNameModal, setShowNameModal] = useState(false); // 모달 표시 여부
  const [floorPlanName, setFloorPlanName] = useState(""); // 입력된 도면 이름
  const [isCompleteModalOpen, setCompleteModalOpen] = useState(false); // [추가됨] CompleteModal 상태
  const [isEstimateMode, setIsEstimateMode] = useState(false); // [추가됨] 견적 요청 모드 여부
  const [currentLayoutName, setCurrentLayoutName] = useState(""); // [추가됨] 현재 도면 이름 관리

  // 도면 로드 시 이름 동기화
  React.useEffect(() => {
    if (floorPlan?.name) {
      setCurrentLayoutName(floorPlan.name);
    }
  }, [floorPlan]);

  // 최신 상태를 추적하기 위한 Refs 생성 및 동기화 (삭제 오류 해결용)
  const placedItemsRef = useRef(placedItems);
  const inventoryRef = useRef(inventory);
  const canvas3DRef = useRef<Canvas3DHandle>(null);

  React.useEffect(() => {
    placedItemsRef.current = placedItems;
  }, [placedItems]);

  React.useEffect(() => {
    inventoryRef.current = inventory;
  }, [inventory]);

  // If initialLayoutId changes, update lastSavedId
  React.useEffect(() => {
    if (initialLayoutId) {
      setLastSavedId(initialLayoutId);
    }
  }, [initialLayoutId]);

  // 캔버스에서 Delete 키로 삭제 시 호출되는 함수 (Ref 사용으로 버그 해결)
  const onCanvasDelete = useCallback(
    (id: string) => {
      // placedItems에서 삭제
      setPlacedItems((prevPlacedItems) => {
        const targetItem = prevPlacedItems.find((item) => item.id === id);

        // 삭제될 아이템이 존재하고, '내 이삿짐'에서 온 아이템이라면 (originalId가 존재)
        if (targetItem?.originalId) {
          // Inventory 상태 업데이트: 해당 아이템의 배치 상태(placed)를 false로 되돌립니다.
          setInventory((prevInventory) =>
            prevInventory.map((invItem) =>
              invItem.id === targetItem.originalId
                ? { ...invItem, placed: false, memo: undefined } // 다시 배치 버튼이 뜨도록 변경
                : invItem
            )
          );
        }

        // placedItems에서 제거
        return prevPlacedItems.filter((item) => item.id !== id);
      });
    },
    [setInventory]
  );

  // Canvas2D Hook
  const {
    canvasRef,
    scale,
    setScale,
    offset,
    setOffset,
    editMode,
    setEditMode,
    selectedId,
    setSelectedId,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleDoubleClick,
    handleDrop,
    handleDragOver,
    handleRotateFurniture,
    // walls, rooms는 useCanvas2D에서 가져오지 않음 (아래에서 직접 구독)
    furniture: canvasFurniture,
    addWall,
    addRoom,
    addFurniture,
    updateFurniture,
    deleteFurniture,
    deleteWall,
    tempWallPoint,
    tempWallEnd,
    isDraggingRoom,
    roomStartPoint,
    roomEndPoint,
    isPolygonMode,
    setIsPolygonMode,
    polygonPoints,
    isDraggingFurniture,
    isPanning,
    isSpacePressed,
    tempOpening,
    getViewCenter,
    walls, // ✅ useCanvas2D에서 가져오기
    rooms, // ✅ useCanvas2D에서 가져오기
    detectedSpaces, // 🆕 닫힌 공간 감지
    highlightedSpaceIndex, // 🆕 하이라이트된 공간
  } = useCanvas2D(onCanvasDelete);

  const { viewMode, setViewMode, wallHeight, setWallHeight } = useEditorStore();

  // 🔍 디버깅: walls와 rooms 확인
  React.useEffect(() => {
    console.log("🔄 useCanvas2D에서 받은 데이터:", {
      walls: walls?.length || 0,
      rooms: rooms?.length || 0,
    });
  }, [walls, rooms]);


  // AI 파노라마 도면 데이터 초기화
  React.useEffect(() => {
    if (floorPlan && floorPlan.uv) {
      console.log("🎨 AI 파노라마 도면 로드 시작:", floorPlan);
      console.log("  - z0:", floorPlan.z0);
      console.log("  - z1:", floorPlan.z1);
      console.log("  - uv 좌표 개수:", floorPlan.uv.length);

      console.log("🔄 Store 초기화 시작 (reset)");
      useEditorStore.getState().reset();
      console.log("✅ Store 초기화 완료");


      // UV 좌표를 2D 평면 좌표로 변환
      // HorizonNet 출력: uv = [[u_ceil, v_ceil], [u_floor, v_floor], ...]
      // - u: 수평 각도 (0~1, 0=0°, 0.5=180°, 1=360°)
      // - v: 수직 위치 (0~1, 0=위, 0.5=중앙, 1=아래)
      // - 천장-바닥 교차점이 쌍으로 나옴 (짝수 인덱스=천장, 홀수 인덱스=바닥)

      const z0 = floorPlan.z0; // 천장 높이 (cm)
      const z1 = floorPlan.z1; // 바닥 높이 (cm)
      const roomHeight = z0 - z1; // 방 높이 (cm)

      console.log("  - 방 높이:", { z0, z1, roomHeight });

      const points: { x: number; y: number }[] = [];

      // 🔧 에디터 좌표계: 1cm = 0.5px
      const CM_TO_PX = 0.5;

      // 🔧 스케일 팩터: 실제 크기 조정 (필요시 조정 가능)
      const SCALE_FACTOR = 5.0; // 크기 변환

      // 🔧 HorizonNet은 천장-바닥 쌍으로 반환하므로 홀수 인덱스(바닥)만 사용
      for (let i = 1; i < floorPlan.uv.length; i += 2) {
        const [u, v] = floorPlan.uv[i]; // 바닥 교차점

        // u를 각도로 변환 (0~1 → 0~2π)
        const theta = u * 2 * Math.PI;

        // v를 높이로 변환하여 바닥까지의 거리 계산
        // v = 0.5일 때 수평선 (카메라 높이)
        // v > 0.5일 때 바닥 방향
        const verticalAngle = (v - 0.5) * Math.PI; // -π/2 ~ π/2

        // 카메라 높이에서 바닥까지의 수평 거리 (cm)
        const cameraHeight = (z0 + z1) / 2; // 카메라는 방 중앙에 위치
        const distanceCm = Math.abs((z1 - cameraHeight) / Math.tan(verticalAngle));

        // cm → px 변환 + 스케일 팩터 적용
        const distance = distanceCm * CM_TO_PX * SCALE_FACTOR;

        // 극좌표 → 직교좌표 변환
        const x = distance * Math.sin(theta);
        const y = -distance * Math.cos(theta); // -를 붙여서 위쪽이 +y

        points.push({ x, y });
      }

      console.log("  - 변환된 2D 좌표 개수:", points.length);
      console.log("  - 첫 3개 좌표:", points.slice(0, 3));

      if (points.length > 0) {
        const minX = Math.min(...points.map((p) => p.x));
        const maxX = Math.max(...points.map((p) => p.x));
        const minY = Math.min(...points.map((p) => p.y));
        const maxY = Math.max(...points.map((p) => p.y));
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;
        const centeredPoints = points.map((p) => ({
          x: p.x - centerX,
          y: p.y - centerY,
        }));

        // 방(Room) 생성
        const newRoom = {
          id: `room-${Date.now()}`,
          name: "AI 분석 룸",
          points: centeredPoints,
          color: "rgba(96, 165, 250, 0.2)",
        };
        useEditorStore.getState().addRoom(newRoom);
        console.log("  ✅ 방 생성 완료:", newRoom.id);

        // 벽(Wall) 생성
        centeredPoints.forEach((point, index) => {
          const nextPoint = centeredPoints[(index + 1) % centeredPoints.length];
          const newWall = {
            id: `wall-${Date.now()}-${index}`,
            start: point,
            end: nextPoint,
            thickness: 15,
          };
          useEditorStore.getState().addWall(newWall);
        });
        console.log("  ✅ 벽 생성 완료:", centeredPoints.length, "개");

        // 🔍 Store 상태 확인
        const storeState = useEditorStore.getState();
        console.log("  📊 Store 상태 확인:", {
          walls: storeState.walls?.length || 0,
          rooms: storeState.rooms?.length || 0,
          furniture: storeState.furniture?.length || 0,
        });
        console.log("  📊 실제 walls 데이터:", storeState.walls);
        console.log("  📊 실제 rooms 데이터:", storeState.rooms);

        // 화면 중앙 정렬 및 줌 조정
        const roomWidth = maxX - minX;
        const roomHeight = maxY - minY;

        console.log("  📐 방 크기:", { roomWidth, roomHeight });

        if (canvasRef.current) {
          const canvasWidth = canvasRef.current.width;
          const canvasHeight = canvasRef.current.height;

          console.log("  📐 Canvas 크기:", { canvasWidth, canvasHeight });

          // 🔧 Scale 계산 수정: 최소값을 1.0으로 설정
          const scaleX = (canvasWidth * 0.6) / roomWidth;
          const scaleY = (canvasHeight * 0.6) / roomHeight;
          const newScale = Math.min(scaleX, scaleY, 1.5);
          const finalScale = Math.max(newScale, 1.0); // 🔧 0.2 → 1.0으로 변경

          setScale(finalScale);

          // 🔧 도면을 캔버스 중앙에 위치시키기
          // centeredPoints는 이미 (0, 0) 중심으로 정규화되어 있음
          // 캔버스 중앙 좌표를 offset으로 설정
          const offsetX = canvasWidth / 2;
          const offsetY = canvasHeight / 2;

          setOffset({ x: offsetX, y: offsetY });

          console.log("  ✅ 화면 조정 완료:", {
            scale: finalScale,
            offset: { x: offsetX, y: offsetY },
            scaleX,
            scaleY,
            newScale
          });
        }

        console.log("🎉 AI 파노라마 도면 로드 완료!");

        // 🔧 강제 리렌더링: canvas useEffect를 다시 트리거
        setTimeout(() => {
          console.log("🔄 Canvas 강제 리렌더링 트리거");
          setCanvasUpdateTrigger(prev => prev + 1);
        }, 100);
      } else {
        console.warn("⚠️ 변환된 좌표가 없습니다.");
      }
    }
  }, [floorPlan]);

  // 저장된 도면 데이터 불러오기 및 상태 복구
  React.useEffect(() => {
    // 🔧 AI 파노라마 모드일 때는 이 useEffect 실행 안 함
    if (!floorPlan) return;
    if (floorPlan.uv) {
      console.log("⏭️ AI 파노라마 모드이므로 저장된 도면 불러오기 건너뜀");
      return;
    }

    try {
      let parsedData;

      // 🔧 floorPlan이 이미 파싱된 객체인지, JSON 문자열인지 확인
      if (floorPlan.layoutData) {
        // layoutData가 있는 경우: JSON 문자열로 저장된 경우
        parsedData = typeof floorPlan.layoutData === 'string'
          ? JSON.parse(floorPlan.layoutData)
          : floorPlan.layoutData;
      } else if (floorPlan.version && floorPlan.store) {
        // 이미 파싱된 객체인 경우 (검색에서 온 경우)
        parsedData = floorPlan;
        console.log("✅ 이미 파싱된 도면 데이터 사용:", parsedData);
      } else {
        // 기존 형식 (store만 있는 경우)
        parsedData = floorPlan;
      }

      // 버전 2 (inventory 포함) 데이터인 경우
      if (parsedData.version === 2 && parsedData.store) {
        console.log("🎨 V2 도면 데이터 복원 중:", parsedData);

        // 🔧 검색 모드인 경우: 벽과 방만 로드 (가구/인벤토리 제외)
        if (mode === "search") {
          const structureOnlyData = {
            walls: parsedData.store.walls || [],
            rooms: parsedData.store.rooms || [],
            furniture: [], // ❌ 가구는 제외
          };

          useEditorStore.getState().loadLayoutData(structureOnlyData);
          console.log("🏠 구조만 로드 완료! 벽:", structureOnlyData.walls.length, "방:", structureOnlyData.rooms.length);
          console.log("ℹ️ 가구와 인벤토리는 제외되었습니다 (다른 사용자의 데이터)");

          // 인벤토리와 배치된 가구는 초기화 (기본값 사용)
          // setInventory와 setPlacedItems는 이미 초기값으로 설정됨
        } else {
          // 일반 모드 (내 도면 수정): 모든 데이터 복구
          // 1. 에디터 상태(벽, 방, 가구) 복구
          useEditorStore.getState().loadLayoutData(parsedData.store);

          // 2. Inventory 상태 복구 (Icon 컴포넌트 재연결)
          if (parsedData.inventory) {
            const restoredInventory = parsedData.inventory.map((item: any) => {
              // 기존 라이브러리에서 아이콘 찾기 (이름이나 타입으로 매칭)
              const originalItem =
                myFurnitureInventory.find((i) => i.name === item.name) ||
                furnitureLibrary.find((i) => i.name === item.name);

              return {
                ...item,
                icon: originalItem ? originalItem.icon : Box, // 아이콘 복구 또는 기본값
              };
            });
            setInventory(restoredInventory);
            console.log("✅ Inventory 복원 완료:", restoredInventory.length, "개");
          }

          // 3. 배치된 가구 리스트 복구 (Icon 컴포넌트 재연결)
          if (parsedData.placedItems) {
            const restoredPlacedItems = parsedData.placedItems.map(
              (item: any) => {
                const originalItem =
                  myFurnitureInventory.find((i) => i.name === item.name) ||
                  furnitureLibrary.find((i) => i.name === item.name);

                return {
                  ...item,
                  icon: originalItem ? originalItem.icon : Box,
                };
              }
            );
            setPlacedItems(restoredPlacedItems);
            console.log("✅ 배치된 가구 복원 완료:", restoredPlacedItems.length, "개");
          }

          console.log("🎉 도면 복원 완료! 벽:", parsedData.store.walls?.length, "방:", parsedData.store.rooms?.length, "가구:", parsedData.store.furniture?.length);
        }
      } else {
        // 기존 데이터 호환성 유지
        // 기존 로직은 store 데이터만 저장되어 있으므로 그대로 로드
        // 인벤토리는 초기화되지만, 도면은 보임
        useEditorStore.getState().loadLayoutData(parsedData);
        console.log("✅ 기존 형식 도면 데이터 로드 완료");
      }
    } catch (e) {
      console.error("❌ 도면 데이터 복원 실패:", e);
    }
  }, [floorPlan, mode]);

  // Canvas Drawing Effect
  React.useEffect(() => {
    const renderCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.offsetWidth;
        canvas.height = parent.offsetHeight;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(offset.x, offset.y);
      ctx.scale(scale, scale);
      const startX = -offset.x / scale;
      const startY = -offset.y / scale;
      const endX = (canvas.width - offset.x) / scale;
      const endY = (canvas.height - offset.y) / scale;

      // 🔍 렌더링 데이터 확인
      console.log("🖼️ Canvas 렌더링:", {
        walls: walls?.length || 0,
        rooms: rooms?.length || 0,
        furniture: canvasFurniture?.length || 0,
        scale: scale,
      });

      drawGrid(ctx, startX, startY, endX, endY, scale);
      drawRooms(ctx, rooms, selectedId, scale);

      // 🆕 닫힌 공간 하이라이트 (방 생성 가능한 영역)
      if (detectedSpaces && detectedSpaces.length > 0) {
        drawDetectedSpaces(ctx, detectedSpaces, highlightedSpaceIndex, scale);
      }

      drawFurniture(ctx, canvasFurniture, selectedId, scale);

      // 선택된 방의 꼭짓점 그리기
      if (selectedId) {
        const selectedRoom = rooms.find(r => r.id === selectedId);
        if (selectedRoom) {
          drawRoomVertices(ctx, selectedRoom, scale);
        }
      }

      drawWalls(ctx, walls, selectedId, scale, wallHeight);
      if (tempWallPoint && editMode === "wall") {
        drawPoint(ctx, tempWallPoint, "#ef4444", scale);
        if (tempWallEnd) {
          drawTempWall(ctx, tempWallPoint, tempWallEnd, scale);
        }
      }
      if (isDraggingRoom && roomStartPoint && roomEndPoint) {
        drawTempRectangle(ctx, roomStartPoint, roomEndPoint, scale);
      }
      if (editMode === "room" && isPolygonMode && polygonPoints.length > 0) {
        drawTempPolygon(ctx, polygonPoints, tempWallPoint, scale);
      }
      if (tempOpening && (editMode === "door" || editMode === "window")) {
        drawTempOpening(ctx, tempOpening, walls, scale, wallHeight);
      }

      // 🆕 스마트 가이드: 가구 드래그 중일 때 표시
      if (isDraggingFurniture && selectedId) {
        const movingFurniture = canvasFurniture.find(f => f.id === selectedId);
        if (movingFurniture) {
          drawSmartGuides(ctx, movingFurniture, canvasFurniture, walls, scale);
        }
      }

      ctx.restore();
    };
    const canvas = canvasRef.current;
    if (canvas) {
      const timer = setTimeout(() => {
        renderCanvas();
      }, 10);
      const resizeObserver = new ResizeObserver(() => {
        requestAnimationFrame(renderCanvas);
      });
      if (canvas.parentElement) {
        resizeObserver.observe(canvas.parentElement);
      }
      return () => {
        clearTimeout(timer);
        resizeObserver.disconnect();
      };
    }
  }, [
    walls,
    rooms,
    canvasFurniture,
    selectedId,
    scale,
    offset,
    canvasRef,
    tempWallPoint,
    tempWallEnd,
    isDraggingRoom,
    roomStartPoint,
    roomEndPoint,
    isPolygonMode,
    polygonPoints,
    editMode,
    tempOpening,
    viewMode,
    canvasUpdateTrigger, // 🔧 강제 리렌더링 트리거
    isDraggingFurniture, // 🆕 스마트 가이드 업데이트용
    detectedSpaces, // 🆕 닫힌 공간 감지
    highlightedSpaceIndex, // 🆕 하이라이트된 공간
  ]);

  const hasExistingPlan = floorPlan && (floorPlan.uv || floorPlan.floorPlanUrl);
  const isDrawingMode = !hasExistingPlan;
  const [leftPanelTab, setLeftPanelTab] = useState<"tools" | "furniture">(
    isDrawingMode ? "tools" : "furniture"
  );
  const showToolsTab = isDrawingMode;

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [history]);

  const saveHistory = () => {
    setHistory((prev) => [
      ...prev.slice(-9),
      { inventory: [...inventory], placedItems: [...placedItems] },
    ]);
  };

  const handleUndo = () => {
    if (history.length > 0) {
      const previousState = history[history.length - 1];
      setInventory(previousState.inventory);
      setPlacedItems(previousState.placedItems);
      setHistory((prev) => prev.slice(0, -1));
    }
  };

  const handleStatusChange = (
    id: string,
    newStatus: "take" | "dispose" | "disposed"
  ) => {
    saveHistory();
    if (newStatus === "disposed") {
      const itemsToRemove = placedItems.filter(
        (item) => item.originalId === id
      );
      itemsToRemove.forEach((item) => {
        if (item.id) {
          useEditorStore.getState().deleteFurniture(item.id);
        }
      });

      // 삭제하는 가구가 선택된 가구라면 선택 해제
      if (selectedId && itemsToRemove.some(i => i.id === selectedId)) {
        setSelectedId(null);
      }

      setPlacedItems(placedItems.filter((item) => item.originalId !== id));
      setInventory(
        inventory.map((item) =>
          item.id === id
            ? { ...item, status: newStatus, placed: false, memo: undefined }
            : item
        )
      );
    } else if (newStatus === "dispose") {
      setInventory(
        inventory.map((item) =>
          item.id === id ? { ...item, status: newStatus } : item
        )
      );
    } else {
      setInventory(
        inventory.map((item) =>
          item.id === id ? { ...item, status: newStatus } : item
        )
      );
    }
  };

  const handleAddToCanvas = (item: FurnitureItem) => {
    saveHistory();
    const viewCenter =
      viewMode === "3d"
        ? getLayoutCenter(walls, rooms, canvasFurniture)
        : getViewCenter();
    const offsetX = canvasFurniture.length * 150;
    const newPosition = {
      x: viewCenter.x + offsetX,
      y: viewCenter.y,
    };

    // [수정됨] 기본 크기는 furnitureLibrary에서 가져오기 (수정된 크기 무시)
    const defaultItem = furnitureLibrary.find((lib) => lib.name === item.name);

    const newFurniture = {
      id: `furniture-${Date.now()}`,
      type: item.type || item.category,
      name: item.name,
      position: newPosition,
      rotation: 0,
      // Use existing item dimensions if available, otherwise fallback to library or defaults
      width: item.width || defaultItem?.width || 100,
      depth: item.depth || defaultItem?.depth || 60,
      height: item.height || defaultItem?.height || 80,
    };
    addFurniture(newFurniture);
    const newItem = {
      ...item,
      id: newFurniture.id,
      originalId: item.id, // 이 부분이 있어야 삭제 시 원상복구 가능
      placed: true,
      x: 50,
      y: 50,
    };
    setPlacedItems((prev) => [...prev, newItem]);

    // Update inventory if it's from inventory
    if (!item.id.startsWith("lib-")) {
      setInventory(
        inventory.map((i) => (i.id === item.id ? { ...i, placed: true } : i))
      );
    }
  };

  // 가구 추가 - 라이브러리에만 추가 (배치는 수동)
  const handleAddNewFurniture = (libItem: any) => {
    // 인벤토리에만 가구 추가 (배치는 사용자가 직접)
    const inventoryId = `added-${Date.now()}`; // 고유 ID 생성
    const newItem = {
      ...libItem,
      id: inventoryId,
      status: "take", // 운반할 항목으로 설정
      placed: false, // 아직 배치되지 않음
      originalId: inventoryId,
    };

    // 인벤토리에 추가
    setInventory((prev) => [
      ...prev,
      newItem,
    ]);
  };

  // 헤더의 [저장] 버튼 눌렀을 때 실행될 함수 (모달만 띄움)
  const handleSaveClick = () => {
    setFloorPlanName(""); // 이름 초기화
    setIsEstimateMode(false); // 일반 저장 모드
    setShowNameModal(true);
  };

  // 견적 요청 버튼 클릭 시 실행될 함수
  const handleEstimateClick = () => {
    // [수정됨] 모달 없이 바로 저장 및 이동
    // 현재 이름이 있으면 사용, 없으면 자동 생성됨
    handleSave(currentLayoutName || floorPlan?.name, true);
  };

  // 모달에서 이름을 입력하고 [저장하기] 눌렀을 때 실행될 함수
  const handleNameSubmit = () => {
    if (!floorPlanName.trim()) return;

    setShowNameModal(false); // 모달 닫기
    handleSave(floorPlanName, isEstimateMode); // 실제 저장 함수 호출 (견적 요청 모드 전달)
  };

  // 가구 업데이트 핸들러 - 크기 변경 시 CBM 자동 재계산
  const handleUpdateFurniture = (id: string, updates: Partial<FurnitureItem>) => {
    // 캔버스에 있는 가구 업데이트
    updateFurniture(id, updates);

    // 크기 변경 시 inventory의 CBM도 업데이트
    if (updates.width !== undefined || updates.height !== undefined || updates.depth !== undefined) {
      // placedItems에서 해당 가구 찾기
      const placedItem = placedItems.find(item => item.id === id);
      if (placedItem && placedItem.originalId) {
        // 현재 가구의 크기 가져오기 (업데이트된 값 포함)
        const currentItem = canvasFurniture.find(f => f.id === id);
        if (currentItem) {
          const w = updates.width ?? currentItem.width ?? 100;
          const h = updates.height ?? currentItem.height ?? 80;
          const d = updates.depth ?? currentItem.depth ?? 60;

          // CBM 재계산
          const newCBM = ((w * d * h) / 1000000).toFixed(2);

          // inventory 업데이트 (크기 + CBM)
          setInventory(prev =>
            prev.map(item =>
              item.id === placedItem.originalId
                ? {
                  ...item,
                  width: w,
                  height: h,
                  depth: d,
                  size: newCBM,
                }
                : item
            )
          );

          // placedItems도 업데이트
          setPlacedItems(prev =>
            prev.map(item =>
              item.id === id
                ? {
                  ...item,
                  width: w,
                  height: h,
                  depth: d,
                  size: newCBM,
                }
                : item
            )
          );
        }
      }
    }
  };

  // handleSave 함수 선언부 변경 (nameParam?: string, redirectToEstimate?: boolean 추가)
  const handleSave = async (nameParam?: string, redirectToEstimate?: boolean) => {
    if (isSaving) return;

    try {
      setIsSaving(true);
      const { getLayoutData } = useEditorStore.getState();
      const layoutData = getLayoutData();

      if (
        layoutData.walls.length === 0 &&
        layoutData.rooms.length === 0 &&
        layoutData.furniture.length === 0
      ) {
        alert("저장할 도면 데이터가 없습니다.");
        setIsSaving(false);
        return;
      }

      let volumeResult = null;
      if (layoutData.furniture.length > 0) {
        try {
          const rawLayoutData = {
            objects: layoutData.furniture.map((item) => ({
              dims: [item.width / 100, item.height / 100, item.depth / 100] as [
                number,
                number,
                number
              ],
              count: 1,
              name: item.name,
              type: item.type,
            })),
          };
          volumeResult = await analyzeLayout({
            layoutId: lastSavedId || "temp-layout",
            rawLayoutData: rawLayoutData,
          });
          setVolumeAnalysis(volumeResult);
          console.log("부피 분석 결과:", volumeResult);
        } catch (error) {
          console.warn(
            "⚠️ 부피 분석을 건너뜁니다 (FastAPI 서버 연결 실패). 저장은 정상 완료되었습니다."
          );
          // 에러를 무시하고 계속 진행 - 부피 분석은 선택적 기능
        }
      }

      // 저장 데이터 구조 변경(inventory, placedItems 포함)
      // Ensure 'status' is preserved in saved items AND propagated to store.furniture

      // 1. Create maps for current status and memo from placedItems
      const statusMap = new Map();
      const memoMap = new Map();
      placedItems.forEach(item => {
        if (item.id) {
          statusMap.set(item.id, item.status || 'take');
          if (item.memo) memoMap.set(item.id, item.memo);
        }
      });

      // 2. Inject status AND memo into layoutData.furniture (store.furniture)
      const updatedStoreFurniture = layoutData.furniture.map((item: any) => ({
        ...item,
        status: statusMap.get(item.id) || 'take', // Default to take if not found
        memo: memoMap.get(item.id) || undefined
      }));

      // 3. Construct save data
      const saveData = {
        version: 2,
        store: {
          ...layoutData,
          furniture: updatedStoreFurniture
        },
        inventory: inventory,
        placedItems: placedItems.map(item => ({
          ...item,
          status: item.status || 'take',
          memo: item.memo
        })),
        furniture: placedItems.map(item => ({
          ...item,
          status: item.status || 'take',
          memo: item.memo
        })),
      };
      const layoutDataString = JSON.stringify(saveData);

      // 레이아웃 이름 설정 로직
      let layoutName = nameParam || currentLayoutName || floorPlan?.name;
      if (!layoutName) {
        const now = new Date();
        layoutName = `도면 ${now.getFullYear()}-${String(
          now.getMonth() + 1
        ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(
          now.getHours()
        ).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      }

      // 썸네일 이미지 캡처
      let thumbnailImage = null;
      if (viewMode === "3d" && canvas3DRef.current) {
        try {
          thumbnailImage = canvas3DRef.current.captureScreenshot();
        } catch (e) {
          console.error("3D screenshot capture failed:", e);
        }
      } else if (canvasRef.current) {
        try {
          thumbnailImage = canvasRef.current.toDataURL("image/png");
        } catch (e) {
          console.error("2D screenshot capture failed:", e);
        }
      }

      const request: LayoutSaveRequest = {
        name: layoutName,
        layoutData: layoutDataString,
        description: `에디터에서 생성한 도면 - 벽: ${layoutData.walls.length}개, 방: ${layoutData.rooms.length}개, 가구: ${layoutData.furniture.length}개`,
        thumbnailImage: thumbnailImage,
      };

      // [수정됨] ID가 있으면 수정, 없으면 생성
      let savedLayoutId = lastSavedId;
      if (lastSavedId) {
        const response = await updateLayout(lastSavedId, request);
        setCurrentLayoutName(response.name || layoutName); // 이름 업데이트
        console.log("Layout updated successfully:", response);
      } else {
        const response = await saveLayout(request);
        savedLayoutId = response.id;
        setLastSavedId(response.id);
        setCurrentLayoutName(response.name || layoutName); // 이름 업데이트
        console.log("Layout saved successfully:", response);
      }

      // [수정됨] 견적 요청 모드인 경우 모달 없이 바로 리다이렉트
      if (redirectToEstimate && savedLayoutId) {
        router.push(`/request?step=2&layoutId=${savedLayoutId}`);
      } else {
        setCompleteModalOpen(true); // 일반 저장 모드만 모달 표시
      }
    } catch (error) {
      console.error("Error saving layout:", error);
      alert("저장 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  const router = useRouter();

  // CompleteModal의 확인 버튼 클릭 시 실행될 함수
  const handleCompleteModalConfirm = () => {
    // 저장 성공 후 모달이 닫히면서 마이페이지로 이동
    router.push("/userMyPage");
    setCompleteModalOpen(false);
  };

  const handleAddMemo = () => {
    if (selectedItem) {
      const memoValue = currentMemo.trim() || undefined;

      // 1. placedItems에서 해당 아이템 찾기 (originalId로 매칭)
      const placedItem = placedItems.find(
        p => p.originalId === selectedItem.id || p.id === selectedItem.id
      );


      // 2. placedItems 업데이트
      setPlacedItems(
        placedItems.map((item) => {
          // originalId 또는 id가 일치하면 메모 업데이트
          if (item.originalId === selectedItem.id || item.id ===
            selectedItem.id) {
            return {
              ...item,
              memo: memoValue
            };
          }
          return item;
        })
      );

      // 3. inventory 업데이트
      setInventory(
        inventory.map((item) =>
          item.id === selectedItem.id ? { ...item, memo: memoValue } : item
        )
      );

      // 4. 에디터 스토어의 furniture도 업데이트
      // placedItem이 있고, 그것의 id(캔버스 ID)가 있으면 스토어 업데이트
      if (placedItem && placedItem.id) {
        updateFurniture(placedItem.id, { memo: memoValue });
        console.log('메모 저장:', placedItem.id, memoValue); // 디버깅용
      }

      setShowMemoModal(false);
      setCurrentMemo("");
      setSelectedItem(null);
    }
  };

  const handleDeleteItem = () => {
    if (itemToDelete) {
      const placedItem = placedItems.find(
        (item) => item.id === itemToDelete.id
      );
      if (placedItem) {
        setPlacedItems(
          placedItems.filter((item) => item.id !== itemToDelete.id)
        );
        if (placedItem.originalId) {
          setInventory(
            inventory.map((item) =>
              item.id === placedItem.originalId
                ? { ...item, placed: false, memo: undefined }
                : item
            )
          );
        }
        useEditorStore.getState().deleteFurniture(placedItem.id);
        if (selectedId === placedItem.id) setSelectedId(null);
      } else {
        const itemsToRemove = placedItems.filter(
          (item) => item.originalId === itemToDelete.id
        );
        itemsToRemove.forEach((item) => {
          useEditorStore.getState().deleteFurniture(item.id);
        });

        if (selectedId && itemsToRemove.some(i => i.id === selectedId)) {
          setSelectedId(null);
        }
        setPlacedItems(
          placedItems.filter((item) => item.originalId !== itemToDelete.id)
        );
        setInventory(
          inventory.map((item) =>
            item.id === itemToDelete.id
              ? { ...item, placed: false, memo: undefined }
              : item
          )
        );
      }
      setShowDeleteModal(false);
      setItemToDelete(null);
    }
  };

  return (
    <div className="fixed inset-0 pt-20 bg-[#F8FAFC] overflow-hidden flex flex-col z-10">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-[#E2E8F0]">
        <div className="max-w-full px-6 md:px-12 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onBack}
                className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-[#64748B]" />
              </motion.button>
              <div>
                <h2
                  className="text-[#1E293B]"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  이삿짐 배치 및 물량 산출
                </h2>
                <p
                  className="text-[#64748B] text-sm"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  {isSaving
                    ? "저장 중..."
                    : lastSavedId
                      ? `마지막 저장: ${lastSavedId.substring(0, 8)}...`
                      : "수동 저장 모드"}
                </p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleUndo}
                disabled={history.length === 0}
                className={`p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors ${history.length === 0 ? "opacity-50 cursor-not-allowed" : ""
                  }`}
              >
                <Undo className="w-5 h-5 text-[#64748B]" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors opacity-50 cursor-not-allowed"
                disabled
              >
                <Redo className="w-5 h-5 text-[#64748B]" />
              </motion.button>
              <div className="w-px h-6 bg-[#E2E8F0] mx-2" />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setScale(Math.min(scale + 0.1, 4))}
                className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
              >
                <ZoomIn className="w-5 h-5 text-[#64748B]" />
              </motion.button>
              <span
                className="text-[#64748B] min-w-[60px] text-center"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                {viewMode === "3d" ? "3D 뷰" : `${Math.round(scale * 100)}%`}
              </span>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setScale(Math.max(scale - 0.1, 0.1))}
                className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
              >
                <ZoomOut className="w-5 h-5 text-[#64748B]" />
              </motion.button>
              <div className="w-px h-6 bg-[#E2E8F0] mx-2" />
              <button
                onClick={() => setViewMode(viewMode === "2d" ? "3d" : "2d")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${viewMode === "3d"
                  ? "bg-[#6366F1] text-white"
                  : "bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]"
                  }`}
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                {viewMode === "2d" ? "3D 뷰" : "2D 뷰"}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
              >
                <Share2 className="w-5 h-5 text-[#64748B]" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
              >
                <Download className="w-5 h-5 text-[#64748B]" />
              </motion.button>
              {/* 저장 버튼 핸들러 변경 (handleSave -> handleSaveClick) */}
              <motion.button
                whileHover={{ scale: isSaving ? 1 : 1.05 }}
                whileTap={{ scale: isSaving ? 1 : 0.95 }}
                onClick={handleSaveClick}
                disabled={isSaving}
                className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${isSaving
                  ? "bg-[#94A3B8] cursor-not-allowed"
                  : "bg-[#6366F1] hover:bg-[#5558E3]"
                  } text-white`}
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                <Save
                  className={`w-4 h-4 ${isSaving ? "animate-pulse" : ""}`}
                />
                <span className="hidden md:inline">
                  {isSaving ? "저장 중..." : "저장"}
                </span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel */}
        <div className="w-80 shrink-0 bg-white border-r border-[#E2E8F0] flex flex-col overflow-hidden">
          <div className="flex border-b border-[#E2E8F0] p-2 gap-2">
            {showToolsTab && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setLeftPanelTab("tools")}
                className={`flex-1 px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${leftPanelTab === "tools"
                  ? "bg-[#6366F1] text-white shadow-md"
                  : "bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]"
                  }`}
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                <Grid3x3 className="w-4 h-4" />
                <span className="text-sm">도구</span>
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setLeftPanelTab("furniture")}
              className={`flex-1 px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${leftPanelTab === "furniture"
                ? "bg-[#6366F1] text-white shadow-md"
                : "bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]"
                }`}
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              <Package className="w-4 h-4" />
              <span className="text-sm">가구</span>
            </motion.button>
          </div>

          <div className="flex-1 overflow-y-scroll">
            {leftPanelTab === "tools" ? (
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3
                    className="text-[#1E293B]"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    도면 그리기 도구
                  </h3>
                  <Grid3x3 className="w-5 h-5 text-[#6366F1]" />
                </div>
                <div className="space-y-2">
                  {drawingTools.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <motion.button
                        key={tool.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setEditMode(tool.id as any);
                          setSelectedTool(tool.id as DrawingTool);
                          setSelectedId(null); // [추가됨] 도구 변경 시 속성 패널 닫기
                        }}
                        className={`w-full p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${selectedTool === tool.id
                          ? "bg-[#6366F1]/10 border-[#6366F1]"
                          : "bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#6366F1]/50"
                          }`}
                      >
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center"
                          style={{
                            backgroundColor:
                              selectedTool === tool.id
                                ? `${tool.color}20`
                                : `${tool.color}10`,
                          }}
                        >
                          <Icon
                            className="w-6 h-6"
                            style={{ color: tool.color }}
                          />
                        </div>
                        <span
                          className={`${selectedTool === tool.id
                            ? "text-[#6366F1]"
                            : "text-[#1E293B]"
                            } `}
                          style={{ fontFamily: "GmarketSans, sans-serif" }}
                        >
                          {tool.name}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
                {/* Room Drawing Mode Toggle */}
                {selectedTool === "room" && (
                  <div className="mt-4 p-4 bg-[#F8FAFC] border-2 border-[#E2E8F0] rounded-xl">
                    <h4
                      className="text-[#1E293B] mb-3 text-sm"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      방 그리기 모드
                    </h4>
                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setIsPolygonMode(false)}
                        className={`flex-1 p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${!isPolygonMode
                          ? "bg-[#6366F1] text-white border-[#6366F1]"
                          : "bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#6366F1]/50"
                          }`}
                      >
                        <Square className="w-5 h-5" />
                        <span
                          className="text-xs"
                          style={{ fontFamily: "GmarketSans, sans-serif" }}
                        >
                          드래그
                        </span>
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setIsPolygonMode(true)}
                        className={`flex-1 p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${isPolygonMode
                          ? "bg-[#6366F1] text-white border-[#6366F1]"
                          : "bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#6366F1]/50"
                          }`}
                      >
                        <Pentagon className="w-5 h-5" />
                        <span
                          className="text-xs"
                          style={{ fontFamily: "GmarketSans, sans-serif" }}
                        >
                          다각형
                        </span>
                      </motion.button>
                    </div>
                  </div>
                )}
                {/* Instructions */}
                <div className="mt-6 p-4 bg-[#6366F1]/5 border border-[#6366F1]/20 rounded-xl">
                  <h4
                    className="text-[#1E293B] mb-2 text-sm"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    💡 사용 방법
                  </h4>
                  <ul
                    className="text-[#64748B] text-xs space-y-1"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    <li>• 벽 그리기: 클릭하여 벽 그리기</li>
                    <li>• 방 그리기: 드래그 또는 다각형 모드</li>
                    <li>
                      • 다각형 모드: 클릭으로 점 찍고 시작점 근처 클릭으로 완성
                    </li>
                    <li>• 문/창문: 벽에 클릭하여 추가</li>
                    <li>• 선택: 요소 이동 및 수정</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3
                    className="text-[#1E293B]"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    내 이삿짐 리스트
                  </h3>
                  <Package className="w-5 h-5 text-[#6366F1]" />
                </div>

                {/* Pagination Controls */}
                {inventory.length > 4 && (
                  <div className="flex items-center justify-between mb-3 px-1">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setInventoryPage(Math.max(0, inventoryPage - 1))}
                      disabled={inventoryPage === 0}
                      className={`p-2 rounded-lg transition-colors ${inventoryPage === 0
                        ? 'text-[#E2E8F0] cursor-not-allowed'
                        : 'text-[#6366F1] hover:bg-[#6366F1]/10'
                        }`}
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </motion.button>

                    <span className="text-sm text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      {inventoryPage + 1} / {Math.ceil(inventory.length / 4)}
                    </span>

                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setInventoryPage(Math.min(Math.ceil(inventory.length / 4) - 1, inventoryPage + 1))}
                      disabled={inventoryPage >= Math.ceil(inventory.length / 4) - 1}
                      className={`p-2 rounded-lg transition-colors ${inventoryPage >= Math.ceil(inventory.length / 4) - 1
                        ? 'text-[#E2E8F0] cursor-not-allowed'
                        : 'text-[#6366F1] hover:bg-[#6366F1]/10'
                        }`}
                    >
                      <ChevronRight className="w-5 h-5" />
                    </motion.button>
                  </div>
                )}

                <div className="space-y-2 min-h-[380px]">
                  {inventory.slice(inventoryPage * 4, inventoryPage * 4 + 4).map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border-2 transition-all ${item.status === "disposed"
                          ? "bg-gray-100 border-gray-300 opacity-50"
                          : item.status === "dispose"
                            ? "bg-red-50 border-red-200 opacity-60"
                            : item.placed
                              ? "bg-green-50 border-green-200"
                              : "bg-[#F8FAFC] border-[#E2E8F0]"
                          }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: `${item.color}20` }}
                          >
                            <Icon
                              className="w-5 h-5"
                              style={{ color: item.color }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-1 flex-1 min-w-0">
                                <h4
                                  className="text-[#1E293B] text-sm truncate"
                                  style={{
                                    fontFamily: "GmarketSans, sans-serif",
                                  }}
                                >
                                  {item.name}
                                </h4>
                                <button
                                  onClick={() => {
                                    setSelectedItem(item);
                                    setCurrentMemo(item.memo || "");
                                    setShowMemoModal(true);
                                  }}
                                  className="flex-shrink-0 p-1 hover:bg-[#6366F1]/10 rounded transition-colors"
                                  title="메모 추가/수정"
                                >
                                  <StickyNote
                                    className={`w-3.5 h-3.5 ${item.memo
                                      ? "text-[#6366F1]"
                                      : "text-[#94A3B8]"
                                      }`}
                                  />
                                </button>
                              </div>
                              <span
                                className="text-xs text-[#64748B] whitespace-nowrap"
                                style={{
                                  fontFamily: "GmarketSans, sans-serif",
                                }}
                              >
                                {calculateItemCBM(item)} CBM
                              </span>
                            </div>
                            {item.memo && (
                              <div className="mt-1 flex items-center gap-1 text-xs text-[#6366F1] bg-[#6366F1]/5 px-2 py-1 rounded">
                                <StickyNote className="w-3 h-3 flex-shrink-0" />
                                <span
                                  className="truncate"
                                  style={{
                                    fontFamily: "GmarketSans, sans-serif",
                                  }}
                                >
                                  {item.memo}
                                </span>
                              </div>
                            )}
                            <div className="flex gap-1 mt-2">
                              {item.status === "disposed" ? (
                                <button
                                  onClick={() =>
                                    handleStatusChange(item.id, "take")
                                  }
                                  className="px-3 py-1.5 text-xs rounded-lg bg-green-500 text-white hover:bg-green-600"
                                  style={{
                                    fontFamily: "GmarketSans, sans-serif",
                                  }}
                                >
                                  ✓ 복원
                                </button>
                              ) : (
                                <>
                                  <button
                                    onClick={() =>
                                      handleStatusChange(item.id, "take")
                                    }
                                    className={`px-2 py-1 text-xs rounded-lg ${item.status === "take"
                                      ? "bg-[#6366F1] text-white"
                                      : "bg-[#E2E8F0] text-[#64748B]"
                                      }`}
                                    style={{
                                      fontFamily: "GmarketSans, sans-serif",
                                    }}
                                  >
                                    가져감
                                  </button>
                                  <button
                                    onClick={() =>
                                      handleStatusChange(item.id, "disposed")
                                    }
                                    className="px-2 py-1 text-xs rounded-lg bg-[#E2E8F0] text-[#64748B] hover:bg-red-500 hover:text-white"
                                    style={{
                                      fontFamily: "GmarketSans, sans-serif",
                                    }}
                                  >
                                    폐기
                                  </button>
                                  {!item.placed && item.status === "take" && (
                                    <button
                                      onClick={() => handleAddToCanvas(item)}
                                      className="px-2 py-1 text-xs rounded-lg bg-green-500 text-white ml-auto"
                                      style={{
                                        fontFamily: "GmarketSans, sans-serif",
                                      }}
                                    >
                                      배치
                                    </button>
                                  )}
                                  {item.placed && item.status === "take" && (
                                    <button
                                      onClick={() => {
                                        setItemToDelete(item);
                                        setShowDeleteModal(true);
                                      }}
                                      className="px-2 py-1 text-xs rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white ml-auto flex items-center gap-1 transition-colors"
                                      style={{
                                        fontFamily: "GmarketSans, sans-serif",
                                      }}
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      삭제
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 가구 추가 */}
                <div className="mt-6 pt-6 border-t border-[#E2E8F0]">
                  <div className="mb-3">
                    <h4
                      className="text-[#1E293B] mb-2 flex items-center gap-2"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      <Plus className="w-4 h-4 text-[#6366F1]" />가구 추가
                    </h4>
                    <p
                      className="text-xs text-[#64748B]"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      가구를 검색하여 라이브러리에 추가하세요
                    </p>
                  </div>

                  {/* Search Input */}
                  <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                    <input
                      type="text"
                      value={furnitureSearch}
                      onChange={(e) => setFurnitureSearch(e.target.value)}
                      placeholder="가구 검색... (예: 세탁기, 냉장고)"
                      className="w-full pl-10 pr-4 py-2.5 border-2 border-[#E2E8F0] focus:border-[#6366F1] rounded-xl focus:outline-none transition-all text-sm"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    />
                  </div>

                  {/* Search Results */}
                  <div className="min-h-[300px]">
                    {furnitureSearch.trim() ? (
                      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                        {furnitureLibrary
                          .filter(item => item.name.toLowerCase().includes(furnitureSearch.toLowerCase()))
                          .map((item) => {
                            const Icon = item.icon;
                            return (
                              <motion.div
                                key={item.id}
                                whileHover={{ scale: 1.02 }}
                                onClick={() => {
                                  handleAddNewFurniture(item);
                                  setFurnitureSearch(''); // 검색창 초기화
                                }}
                                className="p-3 bg-[#6366F1]/5 border-2 border-[#6366F1]/20 rounded-xl cursor-pointer hover:bg-[#6366F1]/10 transition-all"
                              >
                                <div className="flex items-center gap-3">
                                  <div
                                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                                    style={{ backgroundColor: `${item.color}20` }}
                                  >
                                    <Icon className="w-5 h-5" style={{ color: item.color }} />
                                  </div>
                                  <div className="flex-1">
                                    <p className="text-[#1E293B] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                      {item.name}
                                    </p>
                                    <p className="text-xs text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                      {item.category} • {item.size} CBM
                                    </p>
                                  </div>
                                  <Plus className="w-4 h-4 text-[#6366F1]" />
                                </div>
                              </motion.div>
                            );
                          })}

                        {furnitureLibrary.filter(item => item.name.toLowerCase().includes(furnitureSearch.toLowerCase())).length === 0 && (
                          <div className="text-center py-8 px-4">
                            <Search className="w-12 h-12 text-[#64748B] mx-auto mb-2 opacity-30" />
                            <p className="text-[#64748B] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                              "{furnitureSearch}" 결과가 없습니다
                            </p>
                            <p className="text-[#64748B] text-xs mt-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                              다른 가구 이름을 검색해보세요
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-8 px-4 bg-[#F8FAFC] rounded-xl border-2 border-dashed border-[#E2E8F0]">
                        <Search className="w-12 h-12 text-[#6366F1] mx-auto mb-3" />
                        <p className="text-[#1E293B] text-sm mb-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                          가구를 검색하세요
                        </p>
                        <p className="text-[#64748B] text-xs" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                          소파, 침대, 냉장고 등 15개 가구 사용 가능
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>



        {/* Center - Canvas */}
        <div className="flex-1 relative overflow-hidden bg-[#F8FAFC]">
          {viewMode === "2d" ? (
            <>
              <canvas
                ref={canvasRef}
                className="w-full h-full block touch-none"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onDoubleClick={handleDoubleClick}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                style={{
                  cursor:
                    isPanning || isSpacePressed
                      ? "grab"
                      : editMode === "select"
                        ? isDraggingFurniture
                          ? "grabbing"
                          : "grab"
                        : "crosshair",
                }}
              />
            </>
          ) : (
            <Canvas3D ref={canvas3DRef} />
          )}
        </div>

        {/* Right Panel - Unified Properties */}
        <div className="w-80 shrink-0 bg-white border-l border-[#E2E8F0] overflow-y-auto flex flex-col">

          {/* opening- 으로 시작하는 아이디(문/창문)가 아닐 때만 속성 편집 보여주기 */}
          {selectedId && !selectedId.startsWith('opening-') ? (
            // --- Selection Mode ---
            <div className="p-4">
              <div className="flex items-center justify-between mb-6 border-b border-[#E2E8F0] pb-4">
                <h3
                  className="text-[#1E293B] font-bold"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  속성 편집
                </h3>
                <button
                  onClick={() => setSelectedId(null)}
                  className="p-1 hover:bg-[#F8FAFC] rounded-lg transition-colors"
                >
                  <span className="text-[#64748B]">×</span>
                </button>
              </div>
              {/* 가구 속성 편집 */}
              {canvasFurniture.find((f) => f.id === selectedId) &&
                (() => {
                  const item = canvasFurniture.find(
                    (f) => f.id === selectedId
                  )!;
                  return (
                    <div className="space-y-6">
                      <div>
                        <label className="block text-xs font-medium text-[#64748B] mb-1">
                          이름
                        </label>
                        <div className="text-[#1E293B] font-medium">
                          {item.name}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <label className="block text-xs font-medium text-[#64748B]">
                          크기 (cm)
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block text-[10px] text-[#94A3B8] mb-1">
                              가로 (W)
                            </label>
                            <input
                              type="number"
                              value={item.width}
                              onChange={(e) =>
                                handleUpdateFurniture(item.id, {
                                  width: Number(e.target.value),
                                })
                              }
                              className="w-full px-2 py-1.5 border border-[#E2E8F0] rounded-lg text-sm focus:outline-none focus:border-[#6366F1]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-[#94A3B8] mb-1">
                              높이 (H)
                            </label>
                            <input
                              type="number"
                              value={item.height}
                              onChange={(e) =>
                                handleUpdateFurniture(item.id, {
                                  height: Number(e.target.value),
                                })
                              }
                              className="w-full px-2 py-1.5 border border-[#E2E8F0] rounded-lg text-sm focus:outline-none focus:border-[#6366F1]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-[#94A3B8] mb-1">
                              깊이 (D)
                            </label>
                            <input
                              type="number"
                              value={item.depth}
                              onChange={(e) =>
                                handleUpdateFurniture(item.id, {
                                  depth: Number(e.target.value),
                                })
                              }
                              className="w-full px-2 py-1.5 border border-[#E2E8F0] rounded-lg text-sm focus:outline-none focus:border-[#6366F1]"
                            />
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#64748B] mb-2">
                          회전
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min="0"
                            max="360"
                            value={item.rotation}
                            onChange={(e) =>
                              handleUpdateFurniture(item.id, {
                                rotation: Number(e.target.value),
                              })
                            }
                            className="flex-1 accent-[#6366F1]"
                          />
                          <span className="text-xs w-8 text-right">
                            {Math.round(item.rotation)}°
                          </span>
                        </div>
                        <button
                          onClick={handleRotateFurniture}
                          className="mt-2 w-full py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-sm text-[#64748B] hover:bg-[#F1F5F9] flex items-center justify-center gap-2"
                        >
                          <RotateCw className="w-4 h-4" />
                          90도 회전
                        </button>
                      </div>
                      <div className="pt-4 border-t border-[#E2E8F0]">
                        <button
                          onClick={() => {
                            const placedItem = placedItems.find(
                              (p) => p.id === item.id
                            );
                            deleteFurniture(item.id);
                            setPlacedItems(
                              placedItems.filter((p) => p.id !== item.id)
                            );
                            if (placedItem && placedItem.originalId) {
                              setInventory(
                                inventory.map((inv) =>
                                  inv.id === placedItem.originalId
                                    ? { ...inv, placed: false }
                                    : inv
                                )
                              );
                            }
                            setSelectedId(null);
                          }}
                          className="w-full py-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          삭제하기
                        </button>
                      </div>
                    </div>
                  );
                })()}

              {/* 방 속성 편집 */}
              {rooms.find((r) => r.id === selectedId) &&
                (() => {
                  const room = rooms.find((r) => r.id === selectedId)!;
                  return (
                    <div className="space-y-6">
                      <div>
                        <label className="block text-xs font-medium text-[#64748B] mb-2">
                          방 이름
                        </label>
                        <input
                          type="text"
                          value={room.name}
                          onChange={(e) => {
                            const { updateRoom, saveHistory } = useEditorStore.getState();
                            updateRoom(room.id, { name: e.target.value });
                          }}
                          onBlur={() => {
                            // 입력이 끝나면 히스토리 저장
                            const { saveHistory } = useEditorStore.getState();
                            saveHistory();
                          }}
                          placeholder="예: 거실, 침실, 주방"
                          className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg text-sm focus:outline-none focus:border-[#6366F1]"
                          style={{ fontFamily: "GmarketSans, sans-serif" }}
                        />
                      </div>

                      <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
                        <div className="flex items-center gap-2 mb-2">
                          <Square className="w-4 h-4 text-[#6366F1]" />
                          <span className="text-xs font-medium text-[#64748B]">
                            방 정보
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-[#94A3B8]">꼭짓점 개수</span>
                            <span className="text-[#1E293B] font-medium">
                              {room.points.length}개
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[#E2E8F0]">
                        <button
                          onClick={() => {
                            const { deleteRoom, saveHistory } = useEditorStore.getState();
                            deleteRoom(room.id);
                            saveHistory();
                            setSelectedId(null);
                          }}
                          className="w-full py-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          방 삭제하기
                        </button>
                      </div>
                    </div>
                  );
                })()}
            </div>
          ) : (
            // --- Default Mode (Summary & Global Settings) ---
            <div className="p-4">
              <div className="flex items-center justify-between mb-6">
                <h3
                  className="text-[#1E293B]"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  프로젝트 설정
                </h3>
                <Settings className="w-5 h-5 text-[#64748B]" />
              </div>
              <div className="mb-6 p-4 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
                <h4 className="text-sm font-medium text-[#1E293B] mb-3">
                  기본 설정
                </h4>
                <div>
                  <label className="block text-xs text-[#64748B] mb-1">
                    벽 높이 (cm)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={wallHeight}
                      onChange={(e) => setWallHeight(Number(e.target.value))}
                      className="flex-1 px-3 py-2 border border-[#E2E8F0] rounded-lg text-sm focus:outline-none focus:border-[#6366F1]"
                    />
                  </div>
                </div>
              </div>
              <div className="w-full h-px bg-[#E2E8F0] mb-6" />
              <div className="flex items-center justify-between mb-4">
                <h3
                  className="text-[#1E293B]"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  예상 물량
                </h3>
                <Truck className="w-5 h-5 text-[#6366F1]" />
              </div>
              <div className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl p-6 text-white mb-4">
                <p
                  className="text-sm opacity-90 mb-2"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  총 물량
                </p>
                <h2
                  className="text-3xl mb-1"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  {volumeAnalysis
                    ? `${volumeAnalysis.totalVolume} m³`
                    : `${calculateTotalCBM(inventory)} CBM`}
                </h2>
                <p
                  className="text-sm opacity-90"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  {volumeAnalysis
                    ? volumeAnalysis.estimatedTrucks
                    : getTruckSize(parseFloat(calculateTotalCBM(inventory)))}
                </p>
                {volumeAnalysis && (
                  <div className="mt-3 pt-3 border-t border-white/20">
                    <p
                      className="text-xs opacity-75"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      ⚡ AI가 계산한 최적 조합
                    </p>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <div className="p-3 bg-[#F8FAFC] rounded-xl">
                  <div className="flex justify-between mb-1">
                    <span
                      className="text-[#64748B] text-sm"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      가져갈 가구
                    </span>
                    <span
                      className="text-[#1E293B]"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      {inventory.filter((i) => i.status === "take").length}개
                    </span>
                  </div>
                </div>
                <div className="p-3 bg-red-50 rounded-xl">
                  <div className="flex justify-between mb-1">
                    <span
                      className="text-red-600 text-sm"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      폐기할 가구
                    </span>
                    <span
                      className="text-red-600"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      {
                        inventory.filter(
                          (i) =>
                            i.status === "dispose" || i.status === "disposed"
                        ).length
                      }
                      개
                    </span>
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded-xl">
                  <div className="flex justify-between mb-1">
                    <span
                      className="text-blue-600 text-sm"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      배치된 가구
                    </span>
                    <span
                      className="text-blue-600"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      {/* placedItems 전체 개수로 변경 */}
                      {placedItems.length}개
                    </span>
                  </div>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleEstimateClick}
                className="w-full mt-6 py-4 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                견적 요청하기
              </motion.button>
            </div>
          )}
        </div>
      </div>

      {/* Memo Modal */}
      <MemoModal
        show={showMemoModal}
        selectedItem={selectedItem}
        currentMemo={currentMemo}
        onClose={() => setShowMemoModal(false)}
        onMemoChange={setCurrentMemo}
        onSave={handleAddMemo}
      />

      {/* Delete Modal */}
      <DeleteModal
        show={showDeleteModal}
        itemToDelete={itemToDelete}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteItem}
      />

      {/* 👇 [추가됨] 이름 입력 모달 */}
      <AnimatePresence>
        {showNameModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl w-[400px] overflow-hidden relative"
            >
              {/* 닫기 버튼 */}
              <button
                onClick={() => setShowNameModal(false)}
                className="absolute top-4 right-4 z-10 p-2 hover:bg-white/20 rounded-full transition-colors text-white"
              >
                <X className="w-5 h-5" />
              </button>

              {/* 헤더 */}
              <div className="relative bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] p-8 pb-6">
                {/* 배경 애니메이션 요소들 */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 1] }}
                  transition={{ duration: 0.6, times: [0, 0.6, 1] }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-white/10 rounded-full"
                />
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.4, 1.2] }}
                  transition={{ duration: 0.6, times: [0, 0.6, 1], delay: 0.1 }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-white/5 rounded-full"
                />

                {/* 아이콘 */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: "spring",
                    damping: 15,
                    stiffness: 200,
                    delay: 0.2,
                  }}
                  className="relative w-20 h-20 mx-auto mb-4 bg-white rounded-full flex items-center justify-center shadow-xl"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <FileText className="w-10 h-10 text-[#6366F1]" />
                  </motion.div>
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-2xl text-white text-center mb-2"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  도면 저장하기
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-white/90 text-center"
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
                >
                  도면 이름을 입력해주세요
                </motion.p>
              </div>

              {/* 컨텐츠 (Input + Button) */}
              <div className="p-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mb-6"
                >
                  <div className="relative">
                    <input
                      type="text"
                      value={floorPlanName}
                      onChange={(e) => setFloorPlanName(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === "Enter" && floorPlanName.trim()) {
                          handleNameSubmit(); // 엔터키 누르면 저장 실행
                        }
                      }}
                      placeholder="예: 서울 강남구 신축 아파트"
                      autoFocus
                      maxLength={50}
                      className="w-full px-4 py-4 border-2 border-[#E2E8F0] focus:border-[#6366F1] rounded-xl focus:outline-none transition-all"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] text-sm">
                      {floorPlanName.length}/50
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleNameSubmit} // 저장 버튼 누르면 실행
                    disabled={!floorPlanName.trim()}
                    className={`w-full py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 ${floorPlanName.trim()
                      ? "bg-[#6366F1] text-white hover:bg-[#5558E3]"
                      : "bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed"
                      }`}
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    <FileText className="w-5 h-5" />
                    저장하기
                  </motion.button>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CompleteModal 렌더링 */}
      <CompleteModal
        isOpen={isCompleteModalOpen}
        onClose={() => setCompleteModalOpen(false)}
      >
        {/* 제목 */}
        <h2 className="text-2xl text-center font-bold text-gray-900 mb-2">
          저장이 완료되었습니다!
        </h2>

        {/* 설명 텍스트 */}
        <p className="text-gray-500 text-center text-sm mb-8 leading-relaxed">
          도면이 성공적으로 저장되었습니다.
          <br />
          마이페이지에서 언제든지 확인하고 수정할 수 있습니다.
        </p>

        {/* 확인 버튼 */}
        <motion.button
          onClick={() => router.push("/userMyPage")}
          whileHover={{ scale: 1.02 }} // 호버시 약간 확대
          whileTap={{ scale: 0.95 }} // 클릭하는 순간 0.95배 축소
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
          className="w-full py-3.5 px-4 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white rounded-xl font-semibold shadow-md"
        >
          마이페이지로 이동
        </motion.button>
      </CompleteModal>
    </div>
  );
}
