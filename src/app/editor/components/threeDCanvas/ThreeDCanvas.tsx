// src/app/editor/components/threeDCanvas/ThreeDCanvas.tsx
"use client";

import React, { useRef, useEffect } from "react";
import * as THREE from 'three'; // [추가]
import { SceneObject } from "@/types";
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
    </div>
  );
}