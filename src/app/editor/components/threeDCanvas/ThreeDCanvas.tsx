// src/app/editor/components/threeDCanvas/ThreeDCanvas.tsx
"use client";

import React, { useRef, useEffect, useState } from "react";
import * as THREE from 'three';
import { SceneObject } from "@/types";
import { Button } from "@/components/ui/button";
import { Hand, ZoomIn, RotateCcw, RefreshCw } from "lucide-react";
import { useThreeSetup } from "../../hooks/useThreeSetup";
import { useObjectManager } from "../../hooks/useObjectManager";
import { useInteractionManager } from "../../hooks/useInteractionManager";
import { PlacementInfo } from "../../hooks/useEditorState";
import { usePlacementManager } from "../../hooks/usePlacementManager";
import { NormalizedModel } from "../../hooks/useModelLoader";
import ObjectActionButtons from "../ObjectActionButtons";

interface ThreeDCanvasProps {
  layoutId: string | null;
  layouts: any; // [추가]
  objects: SceneObject[];
  selectedObjectId: number | null;
  hoveredObjectId: number | null;
  isDragging: boolean;
  isMoveMode: boolean;
  onSelectObject: (id: number | null) => void;
  setHoveredObjectId: (id: number | null) => void;
  onObjectUpdate: (id: number, newProps: Partial<SceneObject>) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  placementInfo: PlacementInfo;
  onPlaceObject: (position: THREE.Vector3, rotation: THREE.Euler, model: NormalizedModel) => void;
  onCancelPlacement: () => void;
  onMoveModeChange: (isMoveMode: boolean) => void;
  captureApiRef: React.RefObject<{ getTopDownCapture: () => string | null; getCurrentViewCapture: () => string | null; }>;
}

export default function ThreeDCanvas({
  layoutId,
  layouts, // [추가]
  objects,
  selectedObjectId,
  hoveredObjectId,
  isDragging,
  isMoveMode,
  onSelectObject,
  setHoveredObjectId,
  onObjectUpdate,
  onDragStart,
  onDragEnd,
  placementInfo,
  onPlaceObject,
  onCancelPlacement,
  onMoveModeChange,
  captureApiRef,
}: ThreeDCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const {
    scene,
    camera,
    renderer,
    orbitControls,
    placementPlane,
    floorY,
    floorMesh,
    wallMeshes,
    isSceneReady,
    ceilingHeight,
    getTopDownCapture,
    getCurrentViewCapture,
    roomBoundaries, // HW 추가
  } = useThreeSetup(mountRef, canvasRef, layoutId, layouts); // [수정]

  useEffect(() => {
    if (captureApiRef.current) {
      captureApiRef.current.getTopDownCapture = getTopDownCapture;
      captureApiRef.current.getCurrentViewCapture = getCurrentViewCapture;
    }
  }, [getTopDownCapture, getCurrentViewCapture, captureApiRef]);

  // 캔버스 크기 추적 (ObjectActionButtons 위치 계산용)
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  // 드래그 오버레이 활성화 상태
  const [isDragOverlayActive, setIsDragOverlayActive] = useState(false);
  const [isObjectDragging, setIsObjectDragging] = useState(false);

  useEffect(() => {
    if (!mountRef.current) return;

    const updateSize = () => {
      if (mountRef.current) {
        setCanvasSize({
          width: mountRef.current.clientWidth,
          height: mountRef.current.clientHeight,
        });
      }
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const { meshesRef, selectedMesh } = useObjectManager(
    scene,
    objects,
    selectedObjectId,
    hoveredObjectId,
    isDragging,
    isSceneReady
  );

  usePlacementManager({
    scene,
    camera,
    placementPlane: placementPlane.current,
    wallMeshes,
    placementInfo,
    onPlaceObject,
    onCancelPlacement,
    mountRef,
    roomBoundaries, // HW 추가
  });

  // 가구 90도 회전 함수
  const handleRotateObject = () => {
    if (!selectedObjectId || !selectedMesh) return;

    const newRotation = selectedMesh.rotation.y + Math.PI / 2; // 90도 회전

    // 먼저 mesh에 직접 회전 적용
    selectedMesh.rotation.y = newRotation;

    // helper 업데이트
    if (selectedMesh.userData.helper) {
      selectedMesh.userData.helper.update();
    }

    // 현재 객체의 scale을 명시적으로 포함하여 업데이트
    const currentObject = objects.find(obj => obj.id === selectedObjectId);
    onObjectUpdate(selectedObjectId, {
      rotation: {
        x: selectedMesh.rotation.x,
        y: newRotation,
        z: selectedMesh.rotation.z,
      },
      scale: currentObject?.scale, // 기존 scale 유지
    });
  };

  useInteractionManager({
    scene,
    camera,
    renderer,
    orbitControls,
    placementPlane: placementPlane.current,
    floorY,
    floorMesh,
    isSceneReady,
    objects,
    meshesRef,
    wallMeshes,
    placementInfo,
    selectedObjectId,
    selectedMesh,
    hoveredObjectId,
    isMoveMode,
    onSelectObject,
    setHoveredObjectId,
    onObjectUpdate,
    onDragStart,
    onDragEnd,
    onStopDrag: () => {
      setIsObjectDragging(false);
      setIsDragOverlayActive(false);
      onMoveModeChange(false);
    },
    onMoveModeChange,
    mountRef,
    canvasRef,
    ceilingHeight,
  });

  return (
    <div ref={mountRef} className="flex-1 relative">
      <canvas ref={canvasRef} className="w-full h-full" />

      {/* 드래그 오버레이 - 이동 모드일 때 전체 화면 덮음 */}
      {isDragOverlayActive && (
        <div
          className="absolute inset-0 z-[100] cursor-move"
          style={{
            backgroundColor: 'transparent',
            touchAction: 'none',
          }}
          onTouchStart={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onTouchMove={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        />
      )}

      {/* 가구 액션 버튼 오버레이 */}
      <ObjectActionButtons
        selectedMesh={selectedMesh}
        camera={camera}
        isDragging={isObjectDragging}
        onDelete={() => {
          if (selectedObjectId) {
            if (window.confirm("정말 이 객체를 삭제하시겠습니까?")) {
              onSelectObject(null);
              setTimeout(() => {
                window.dispatchEvent(
                  new CustomEvent("deleteSelectedObject", { detail: selectedObjectId })
                );
              }, 100);
            }
          }
        }}
        onOpenProperties={() => {
          if (window.innerWidth < 1024) {
            window.dispatchEvent(new CustomEvent("openPropertiesPanel"));
          }
        }}
        onStartDrag={() => {
          if (selectedObjectId !== null) {
            setIsObjectDragging(true);
            setIsDragOverlayActive(true);
            onMoveModeChange(true);
            onDragStart();
          }
        }}
        onStopDrag={() => {
          // 상태 리셋만 (위치 저장은 handleGlobalEnd에서 처리)
          setIsObjectDragging(false);
          setIsDragOverlayActive(false);
          onMoveModeChange(false);
        }}
        onRotate={handleRotateObject}
        canvasWidth={canvasSize.width}
        canvasHeight={canvasSize.height}
      />

      {/* 좌상단 툴 버튼 그룹 */}
      <div className="absolute top-4 left-4 flex flex-col gap-2 bg-white/90 backdrop-blur-md border border-beige-300 rounded-lg p-2 shadow-lg">
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 text-gray-700 hover:bg-purple-500/20 hover:text-purple-600"
          title="팬 툴"
        >
          <Hand className="w-5 h-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 text-gray-700 hover:bg-purple-500/20 hover:text-purple-600"
          title="줌 인"
        >
          <ZoomIn className="w-5 h-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 text-gray-700 hover:bg-purple-500/20 hover:text-purple-600"
          title="회전"
        >
          <RotateCcw className="w-5 h-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 text-gray-700 hover:bg-purple-500/20 hover:text-purple-600"
          title="초기화"
        >
          <RefreshCw className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}