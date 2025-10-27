// src/app/editor/components/threeDCanvas/ThreeDCanvas.tsx
"use client";

import React, { useRef, useEffect, forwardRef, useImperativeHandle } from "react";
import { SceneObject } from "@/types";
import { RoomData } from "../RoomSelectionModal";
import { useThreeSetup } from "../../hooks/useThreeSetup";
import { useObjectManager } from "../../hooks/useObjectManager";
import { useInteractionManager } from "../../hooks/useInteractionManager";
import { PlacementInfo } from "../../hooks/useEditorState";
import { usePlacementManager } from "../../hooks/usePlacementManager"; // [추가]
import { NormalizedModel } from "../../hooks/useModelLoader"; // [추가]

interface ThreeDCanvasProps {
  roomDimensions: RoomData["dimensions"] | null;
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
  captureApiRef: React.RefObject<{ getTopDownCapture: () => string | null; }>;
}

export default function ThreeDCanvas({
  roomDimensions,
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
    roomBoundaries,
    isSceneReady,
    ceilingHeight,
    getTopDownCapture,
    getCurrentViewCapture, // [추가]
  } = useThreeSetup(mountRef, canvasRef, roomDimensions);

  useEffect(() => {
    if (captureApiRef.current) {
      captureApiRef.current.getTopDownCapture = getTopDownCapture;
      captureApiRef.current.getCurrentViewCapture = getCurrentViewCapture; // [추가]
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
    placementInfo,
    onPlaceObject,
    onCancelPlacement,
    mountRef,
    roomBoundaries,
  });

  useInteractionManager({
    scene,
    camera,
    renderer,
    orbitControls,
    placementPlane: placementPlane.current,
    floorY,
    isSceneReady,
    objects, // [추가]
    meshesRef,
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
    roomBoundaries,
    ceilingHeight,
  });

  return (
    <div ref={mountRef} className="flex-1 relative">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}
