// src/app/editor/components/threeDCanvas/ThreeDCanvas.tsx
"use client";

import React, { useRef, useEffect } from "react";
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

interface ThreeDCanvasProps {
  layoutId: string | null;
  layouts: any; // [추가]
  objects: SceneObject[];
  selectedObjectId: number | null;
  hoveredObjectId: number | null;
  isDragging: boolean;
  onSelectObject: (id: number | null) => void;
  setHoveredObjectId: (id: number | null) => void;
  onObjectUpdate: (id: number, newProps: Partial<SceneObject>) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  placementInfo: PlacementInfo;
  onPlaceObject: (position: THREE.Vector3, rotation: THREE.Euler, model: NormalizedModel) => void;
  onCancelPlacement: () => void;
  captureApiRef: React.RefObject<{ getTopDownCapture: () => string | null; getCurrentViewCapture: () => string | null; }>;
}

export default function ThreeDCanvas({
  layoutId,
  layouts, // [추가]
  objects,
  selectedObjectId,
  hoveredObjectId,
  isDragging,
  onSelectObject,
  setHoveredObjectId,
  onObjectUpdate,
  onDragStart,
  onDragEnd,
  placementInfo,
  onPlaceObject,
  onCancelPlacement,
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
    onSelectObject,
    setHoveredObjectId,
    onObjectUpdate,
    onDragStart,
    onDragEnd,
    mountRef,
    canvasRef,
    ceilingHeight,
  });

  return (
    <div ref={mountRef} className="flex-1 relative">
      <canvas ref={canvasRef} className="w-full h-full" />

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