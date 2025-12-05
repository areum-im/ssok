"use client";

import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCanvas2D } from "../../hooks/useCanvas2D";
import { useEditorStore } from "@/store/editorStore";
import Canvas3D from "../../components/Canvas3D";
import { saveLayout, analyzeLayout } from "@/app/api/layoutService";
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
import type { FurnitureOption } from "./FurnitureSelection";
interface FloorPlanEditorProps {
  floorPlan: any;
  mode: "draw" | "search" | "ai-scan";
  onBack: () => void;
  initialInventory?: FurnitureOption[];
}

export default function FloorPlanEditor({
  floorPlan,
  mode,
  onBack,
  initialInventory,
}: FloorPlanEditorProps) {
  const [inventory, setInventory] = useState<FurnitureItem[]>(() => {
    if (initialInventory && initialInventory.length > 0) {
      return initialInventory.map((item) => ({
        ...item,
        status: "take" as const,
        placed: false,
        category: item.category || "living", // Use item's category or default to "living"
        rotation: item.rotation || 0,
        position: item.position || { x: 0, y: 0 },
        size: String(item.size), // Convert number to string
      }));
    }
    return myFurnitureInventory;
  });
  const [placedItems, setPlacedItems] = useState<FurnitureItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<FurnitureItem | null>(null);
  const [zoom, setZoom] = useState(100);
  const [showMemoModal, setShowMemoModal] = useState(false);
  const [currentMemo, setCurrentMemo] = useState("");
  // const [rooms, setRooms] = useState<any[]>([]); // Removed conflict
  const [selectedTool, setSelectedTool] = useState<DrawingTool>("select");
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<FurnitureItem | null>(null);
  const [history, setHistory] = useState<
    { inventory: FurnitureItem[]; placedItems: FurnitureItem[] }[]
  >([]);
  const isDeletingRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedId, setLastSavedId] = useState<string | null>(null);
  const [volumeAnalysis, setVolumeAnalysis] = useState<{
    totalVolume: number;
    estimatedTrucks: string;
  } | null>(null);

  // 캔버스에서 Delete 키로 삭제 시 호출되는 함수
  const onCanvasDelete = useCallback((id: string) => {
    setPlacedItems((prevPlacedItems) => {
      // 1. 삭제될 아이템을 placedItems 목록에서 찾습니다.
      const targetItem = prevPlacedItems.find((item) => item.id === id);

      // 2. 삭제될 아이템이 존재하고, '내 이삿짐'에서 온 아이템이라면 (originalId가 존재)
      if (targetItem && targetItem.originalId) {
        // Inventory 상태 업데이트: 해당 아이템의 배치 상태(placed)를 false로 되돌립니다.
        setInventory((prevInventory) =>
          prevInventory.map((invItem) =>
            invItem.id === targetItem.originalId
              ? { ...invItem, placed: false, memo: undefined } // 다시 배치 버튼이 뜨도록 변경
              : invItem
          )
        );
      }

      // 3. 우측 패널(placedItems) 목록에서 해당 아이템을 제거하여 리턴합니다.
      return prevPlacedItems.filter((item) => item.id !== id);
    });
  }, []);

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
    handleDrop,
    handleDragOver,
    handleRotateFurniture,
    walls,
    rooms,
    furniture: canvasFurniture, // Rename to avoid conflict with local inventory
    addWall,
    addRoom,
    addFurniture,
    updateFurniture,
    deleteFurniture,
    deleteWall,
    // Drawing State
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
  } = useCanvas2D(onCanvasDelete);

  const { viewMode, setViewMode, wallHeight, setWallHeight } = useEditorStore();

  // AI 도면 데이터 초기화
  React.useEffect(() => {
    if (floorPlan && floorPlan.uv) {
      console.log("AI Floor Plan Data Loaded:", floorPlan);

      // 1. 기존 데이터 초기화
      useEditorStore.getState().reset();

      // 2. 좌표 변환 (UV -> XY)
      const CAMERA_HEIGHT = 160; // cm (가정)
      const points: { x: number; y: number }[] = [];

      // uv[1], uv[3], ... 홀수 인덱스가 바닥 코너
      for (let i = 1; i < floorPlan.uv.length; i += 2) {
        const [u, v] = floorPlan.uv[i];

        // u: 0~1 -> -PI ~ PI (Theta)
        const theta = (u - 0.5) * 2 * Math.PI;

        // v: 0~1 -> -PI/2 ~ PI/2 (Phi, Horizon is 0)
        // v > 0.5 is floor
        const phi = (v - 0.5) * Math.PI;

        // Distance on floor
        // tan(phi) = height / dist -> dist = height / tan(phi)
        // phi is positive for floor (v > 0.5)
        const dist = CAMERA_HEIGHT / Math.tan(phi);

        // Polar to Cartesian
        const x = dist * Math.sin(theta);
        const y = -dist * Math.cos(theta);

        points.push({ x, y });
      }

      // 3. 중심점 보정 (화면 중앙 정렬)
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

        // 4. 방 생성
        const newRoom = {
          id: `room-${Date.now()}`,
          name: "AI 분석 룸",
          points: centeredPoints,
          color: "rgba(96, 165, 250, 0.2)",
        };
        useEditorStore.getState().addRoom(newRoom);

        // 5. 벽 생성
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

        // 6. 뷰포트 오프셋 초기화 (중앙)
        setOffset({ x: 0, y: 0 });

        // 7. 스케일 조정 (방 크기에 맞춰서)
        // 방의 너비/높이가 화면의 80%를 차지하도록
        const roomWidth = maxX - minX;
        const roomHeight = maxY - minY;
        if (canvasRef.current) {
          const canvasWidth = canvasRef.current.width;
          const canvasHeight = canvasRef.current.height;
          const scaleX = (canvasWidth * 0.6) / roomWidth;
          const scaleY = (canvasHeight * 0.6) / roomHeight;
          const newScale = Math.min(scaleX, scaleY, 1.5); // 최대 1.5배
          setScale(Math.max(newScale, 0.2)); // 최소 0.2배
        }
      }
    }
  }, [floorPlan]);

  // Canvas Drawing Effect
  React.useEffect(() => {
    const renderCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Canvas 크기 설정 (부모 요소에 맞춤)
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.offsetWidth;
        canvas.height = parent.offsetHeight;
      }

      // 배경 클리어
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.translate(offset.x, offset.y);
      ctx.scale(scale, scale);

      // 그리드 그리기
      const startX = -offset.x / scale;
      const startY = -offset.y / scale;
      const endX = (canvas.width - offset.x) / scale;
      const endY = (canvas.height - offset.y) / scale;
      drawGrid(ctx, startX, startY, endX, endY, scale);

      // 방 그리기
      drawRooms(ctx, rooms, scale);

      // 가구 그리기
      drawFurniture(ctx, canvasFurniture, selectedId, scale);

      // 벽 그리기
      drawWalls(ctx, walls, selectedId, scale);

      // 임시 벽 점 그리기
      if (tempWallPoint && editMode === "wall") {
        drawPoint(ctx, tempWallPoint, "#ef4444", scale);

        // 임시 벽 선 그리기 (진행 중)
        if (tempWallEnd) {
          drawTempWall(ctx, tempWallPoint, tempWallEnd, scale);
        }
      }

      // 임시 방 그리기 (드래그 중)
      if (isDraggingRoom && roomStartPoint && roomEndPoint) {
        drawTempRectangle(ctx, roomStartPoint, roomEndPoint, scale);
      }

      // 다각형 방 그리기 (진행 중)
      if (editMode === "room" && isPolygonMode && polygonPoints.length > 0) {
        drawTempPolygon(ctx, polygonPoints, tempWallPoint, scale);
      }

      // 임시 문/창문 그리기 (미리보기)
      if (tempOpening && (editMode === "door" || editMode === "window")) {
        drawTempOpening(ctx, tempOpening, walls, scale);
      }

      ctx.restore();
    };

    // 초기 렌더링 및 리사이즈 감지
    const canvas = canvasRef.current;
    if (canvas) {
      // 레이아웃이 완전히 잡힌 후 렌더링하기 위해 지연 실행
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
  ]);

  // '그리기 모드' 판단 로직 강화
  // floorPlan 데이터가 없거나, 있더라도 실제 도면 정보(uv 또는 floorPlanUrl)가 없는 모든 경우를 '그리기 모드'로 간주합니다.
  const hasExistingPlan = floorPlan && (floorPlan.uv || floorPlan.floorPlanUrl);
  const isDrawingMode = !hasExistingPlan;

  // 모드에 따라 초기 탭 설정
  const [leftPanelTab, setLeftPanelTab] = useState<"tools" | "furniture">(
    isDrawingMode ? "tools" : "furniture"
  );

  // '그리기 모드'일 때만 도구 탭을 표시합니다.
  const showToolsTab = isDrawingMode;

  // Ctrl+Z 실행 취소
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

  // 히스토리 저장
  const saveHistory = () => {
    setHistory((prev) => [
      ...prev.slice(-9),
      { inventory: [...inventory], placedItems: [...placedItems] },
    ]);
  };

  // 실행 취소
  const handleUndo = () => {
    if (history.length > 0) {
      const previousState = history[history.length - 1];
      setInventory(previousState.inventory);
      setPlacedItems(previousState.placedItems);
      setHistory((prev) => prev.slice(0, -1));
    }
  };

  // 계산 함수들은 utils/calculations.ts로 이동됨

  const handleStatusChange = (
    id: string,
    newStatus: "take" | "dispose" | "new" | "disposed"
  ) => {
    saveHistory();

    // disposed 상태로 변경 시 캔버스에서도 제거
    if (newStatus === "disposed") {
      // placedItems에서 해당 originalId를 가진 아이템 찾기
      const itemsToRemove = placedItems.filter(
        (item) => item.originalId === id
      );

      // zustand store에서도 삭제
      itemsToRemove.forEach((item) => {
        if (item.id) {
          useEditorStore.getState().deleteFurniture(item.id);
        }
      });

      // placedItems에서 해당 originalId를 가진 아이템 제거
      setPlacedItems(placedItems.filter((item) => item.originalId !== id));

      // inventory 업데이트
      setInventory(
        inventory.map((item) =>
          item.id === id
            ? { ...item, status: newStatus, placed: false, memo: undefined }
            : item
        )
      );
    }
    // disposed에서 dispose로 복원 시
    else if (newStatus === "dispose") {
      setInventory(
        inventory.map((item) =>
          item.id === id ? { ...item, status: newStatus } : item
        )
      );
    }
    // 일반 상태 변경
    else {
      setInventory(
        inventory.map((item) =>
          item.id === id ? { ...item, status: newStatus } : item
        )
      );
    }
  };

  // 3D 모드에서 사용할 레이아웃 중심점 계산
  // getLayoutCenter는 utils/calculations.ts로 이동됨
  // 로컬에서 사용하는 버전 (zustand store에서 데이터 가져오기)
  const getLayoutCenterLocal = () => {
    const { walls, rooms, furniture } = useEditorStore.getState();
    return getLayoutCenter(walls, rooms, furniture);
  };

  const handleAddToCanvas = (item: FurnitureItem) => {
    saveHistory();

    const viewCenter =
      viewMode === "3d"
        ? getLayoutCenter(walls, rooms, canvasFurniture)
        : getViewCenter();
    // Offset each new item to avoid stacking them.
    // We'll create a simple horizontal row. A 150cm (1.5m) gap should be enough for most items.
    const offsetX = canvasFurniture.length * 150;

    const newPosition = {
      x: viewCenter.x + offsetX,
      y: viewCenter.y,
    };

    // 1. Add to Canvas Store
    const newFurniture = {
      id: `furniture-${Date.now()}`,
      type: item.type || item.category, // Use type if available, else category
      name: item.name,
      position: newPosition,
      rotation: 0,
      width: item.width || 100, // Use item width or default
      depth: item.depth || 60, // Use item depth or default
      height: item.height || 80, // Use item height or default
    };
    addFurniture(newFurniture);

    // 2. Update Local State (for Summary & Inventory UI)
    const newItem = {
      ...item,
      id: newFurniture.id, // Sync ID
      originalId: item.id, // Keep track of original inventory ID
      placed: true,
      x: 50, // Dummy values for local state (not used for rendering anymore)
      y: 50,
    };
    setPlacedItems([...placedItems, newItem]);

    // Update inventory if it's from inventory
    if (!item.id.startsWith("lib-")) {
      setInventory(
        inventory.map((i) => (i.id === item.id ? { ...i, placed: true } : i))
      );
    }
  };

  const handleAddNewFurniture = (libItem: any) => {
    handleAddToCanvas({
      ...libItem,
      status: "new",
    });
  };

  const handleUpdateFurniture = (
    id: string,
    updates: Partial<FurnitureItem>
  ) => {
    // 1. Update Canvas State (Visuals)
    updateFurniture(id, updates);

    // 2. Update Local State to trigger CBM recalculation
    // Find the placed item to get the originalId
    const placedItem = placedItems.find((p) => p.id === id);

    if (placedItem) {
      // Update placedItems
      setPlacedItems((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
      );

      // Update Inventory if it exists there
      if (placedItem.originalId) {
        setInventory((prev) =>
          prev.map((i) =>
            i.id === placedItem.originalId ? { ...i, ...updates } : i
          )
        );
      }
    }
  };

  const handleSave = async () => {
    if (isSaving) return; // 중복 저장 방지

    try {
      setIsSaving(true);

      // 1. Zustand Store에서 현재 도면 데이터 가져오기
      const { getLayoutData } = useEditorStore.getState();
      const layoutData = getLayoutData();

      // 2. 데이터 검증
      if (
        layoutData.walls.length === 0 &&
        layoutData.rooms.length === 0 &&
        layoutData.furniture.length === 0
      ) {
        alert("저장할 도면 데이터가 없습니다.");
        setIsSaving(false);
        return;
      }

      // 3. 부피 분석 API 호출 (가구가 있을 때만)
      let volumeResult = null;
      if (layoutData.furniture.length > 0) {
        try {
          // cm → m 변환 및 API 형식으로 변환
          const rawLayoutData = {
            objects: layoutData.furniture.map((item) => ({
              dims: [
                item.width / 100, // cm → m
                item.height / 100,
                item.depth / 100,
              ] as [number, number, number],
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
          console.error("부피 분석 실패 (저장은 계속 진행):", error);
        }
      }

      // 4. JSON 문자열로 변환
      const layoutDataString = JSON.stringify(layoutData);

      // 5. 레이아웃 이름 생성 (날짜 기반)
      const now = new Date();
      const layoutName = `도면 ${now.getFullYear()}-${String(
        now.getMonth() + 1
      ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(
        now.getHours()
      ).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

      // 6. API 요청 객체 생성
      const request: LayoutSaveRequest = {
        name: layoutName,
        layoutData: layoutDataString,
        description: `에디터에서 생성한 도면 - 벽: ${layoutData.walls.length}개, 방: ${layoutData.rooms.length}개, 가구: ${layoutData.furniture.length}개`,
      };

      // 7. API 호출
      console.log("Saving layout...", request);
      const response = await saveLayout(request);

      // 8. 저장 성공
      setLastSavedId(response.id);
      console.log("Layout saved successfully:", response);

      // 부피 분석 결과 포함한 알림
      let message = `도면이 저장되었습니다!\nID: ${response.id}\n이름: ${response.name}`;
      if (volumeResult) {
        message += `\n\n📦 총 부피: ${volumeResult.totalVolume} m³\n🚚 추천 트럭: ${volumeResult.estimatedTrucks}`;
      }
      alert(message);
    } catch (error: any) {
      console.error("Save layout error:", error);
      alert(
        `저장 중 오류가 발생했습니다.\n${error.message || "알 수 없는 오류"}`
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddMemo = () => {
    if (selectedItem) {
      // 메모가 비어있으면 undefined로 설정 (메모 삭제)
      const memoValue = currentMemo.trim() || undefined;

      setPlacedItems(
        placedItems.map((item) =>
          item.id === selectedItem.id ? { ...item, memo: memoValue } : item
        )
      );
      setInventory(
        inventory.map((item) =>
          item.id === selectedItem.id ? { ...item, memo: memoValue } : item
        )
      );
      setShowMemoModal(false);
      setCurrentMemo("");
      setSelectedItem(null);
    }
  };

  const handleDeleteItem = () => {
    if (itemToDelete) {
      // 삭제할 아이템이 placedItems에 있는 경우
      const placedItem = placedItems.find(
        (item) => item.id === itemToDelete.id
      );

      if (placedItem) {
        // placedItems에서 삭제
        setPlacedItems(
          placedItems.filter((item) => item.id !== itemToDelete.id)
        );

        // inventory에서 placed 상태 업데이트 (originalId 사용)
        if (placedItem.originalId) {
          setInventory(
            inventory.map((item) =>
              item.id === placedItem.originalId
                ? { ...item, placed: false, memo: undefined }
                : item
            )
          );
        }

        // zustand store에서 삭제
        useEditorStore.getState().deleteFurniture(placedItem.id);
      } else {
        // inventory에서 직접 삭제 버튼을 누른 경우
        // originalId로 placedItems 찾기
        const itemsToRemove = placedItems.filter(
          (item) => item.originalId === itemToDelete.id
        );

        itemsToRemove.forEach((item) => {
          // zustand store에서 삭제
          useEditorStore.getState().deleteFurniture(item.id);
        });

        // placedItems에서 삭제
        setPlacedItems(
          placedItems.filter((item) => item.originalId !== itemToDelete.id)
        );

        // inventory 업데이트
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
                className={`p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors ${
                  history.length === 0 ? "opacity-50 cursor-not-allowed" : ""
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
                onClick={() => setScale(Math.min(scale + 0.1, 2))}
                className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
              >
                <ZoomIn className="w-5 h-5 text-[#64748B]" />
              </motion.button>
              <span
                className="text-[#64748B] min-w-[60px] text-center"
                style={{ fontFamily: "GmarketSans, sans-serif" }}
              >
                {Math.round(scale * 100)}%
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
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  viewMode === "3d"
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
              <motion.button
                whileHover={{ scale: isSaving ? 1 : 1.05 }}
                whileTap={{ scale: isSaving ? 1 : 0.95 }}
                onClick={handleSave}
                disabled={isSaving}
                className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
                  isSaving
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
        {/* Left Panel - Tools and Furniture Tabs */}
        <div className="w-80 bg-white border-r border-[#E2E8F0] flex flex-col">
          {/* Tab Switcher */}
          <div className="flex border-b border-[#E2E8F0] p-2 gap-2">
            {showToolsTab && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setLeftPanelTab("tools")}
                className={`flex-1 px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                  leftPanelTab === "tools"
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
              className={`flex-1 px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                leftPanelTab === "furniture"
                  ? "bg-[#6366F1] text-white shadow-md"
                  : "bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]"
              }`}
              style={{ fontFamily: "GmarketSans, sans-serif" }}
            >
              <Package className="w-4 h-4" />
              <span className="text-sm">가구</span>
            </motion.button>
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto">
            {leftPanelTab === "tools" ? (
              /* Drawing Tools Panel */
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
                        }}
                        className={`w-full p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${
                          selectedTool === tool.id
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
                          className={`${
                            selectedTool === tool.id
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
                        className={`flex-1 p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                          !isPolygonMode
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
                        className={`flex-1 p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                          isPolygonMode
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
              /* Furniture Inventory Panel */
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

                <div className="space-y-2">
                  {inventory.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border-2 transition-all ${
                          item.status === "disposed"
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
                                    className={`w-3.5 h-3.5 ${
                                      item.memo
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
                                // 폐기됨 상태: 복원 버튼만 표시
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
                                // 일반 상태: 가져감/폐기 버튼
                                <>
                                  <button
                                    onClick={() =>
                                      handleStatusChange(item.id, "take")
                                    }
                                    className={`px-2 py-1 text-xs rounded-lg ${
                                      item.status === "take"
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

                {/* New Furniture Library */}
                <div className="mt-6 pt-6 border-t border-[#E2E8F0]">
                  <h4
                    className="text-[#1E293B] mb-3"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    가구 라이브러리 (새 가구)
                  </h4>
                  <div className="space-y-2">
                    {furnitureLibrary.map((item) => {
                      const Icon = item.icon;
                      return (
                        <motion.div
                          key={item.id}
                          whileHover={{ scale: 1.02 }}
                          onClick={() => handleAddNewFurniture(item)}
                          className="p-3 bg-[#6366F1]/5 border-2 border-[#6366F1]/20 rounded-xl cursor-pointer hover:bg-[#6366F1]/10"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-lg flex items-center justify-center"
                              style={{ backgroundColor: `${item.color}20` }}
                            >
                              <Icon
                                className="w-5 h-5"
                                style={{ color: item.color }}
                              />
                            </div>
                            <div className="flex-1">
                              <p
                                className="text-[#1E293B] text-sm"
                                style={{
                                  fontFamily: "GmarketSans, sans-serif",
                                }}
                              >
                                {item.name}
                              </p>
                              <p
                                className="text-xs text-[#64748B]"
                                style={{
                                  fontFamily: "GmarketSans, sans-serif",
                                }}
                              >
                                운반 제외 (0 CBM)
                              </p>
                            </div>
                            <Plus className="w-4 h-4 text-[#6366F1]" />
                          </div>
                        </motion.div>
                      );
                    })}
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
            <Canvas3D />
          )}
        </div>

        {/* Right Panel - Unified Properties */}
        <div className="w-80 bg-white border-l border-[#E2E8F0] overflow-y-auto flex flex-col">
          {selectedId ? (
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

              {/* Furniture Properties */}
              {canvasFurniture.find((f) => f.id === selectedId) &&
                (() => {
                  const item = canvasFurniture.find(
                    (f) => f.id === selectedId
                  )!;
                  return (
                    <div className="space-y-6">
                      {/* Name */}
                      <div>
                        <label className="block text-xs font-medium text-[#64748B] mb-1">
                          이름
                        </label>
                        <div className="text-[#1E293B] font-medium">
                          {item.name}
                        </div>
                      </div>

                      {/* Dimensions */}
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

                      {/* Rotation */}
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

                      {/* Actions */}
                      <div className="pt-4 border-t border-[#E2E8F0]">
                        <button
                          onClick={() => {
                            // placedItems에서 찾기
                            const placedItem = placedItems.find(
                              (p) => p.id === item.id
                            );

                            // zustand store에서 삭제
                            deleteFurniture(item.id);

                            // placedItems에서 삭제
                            setPlacedItems(
                              placedItems.filter((p) => p.id !== item.id)
                            );

                            // inventory에서 placed 상태 업데이트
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

              {/* Global Settings */}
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
                      {
                        inventory.filter((i) => i.placed && i.status === "take")
                          .length
                      }
                      개
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-green-50 rounded-xl">
                  <div className="flex justify-between mb-1">
                    <span
                      className="text-green-600 text-sm"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      새 가구 (운반 제외)
                    </span>
                    <span
                      className="text-green-600"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      {placedItems.filter((i) => i.status === "new").length}개
                    </span>
                  </div>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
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
    </div>
  );
}
