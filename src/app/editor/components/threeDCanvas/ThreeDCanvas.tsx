"use client";

import React, { useRef, useEffect } from "react";
import { SceneObject } from "@/types";
import { useThreeSetup } from "../../hooks/useThreeSetup";
import { useObjectManager } from "../../hooks/useObjectManager";
import { usePlacement } from "../../hooks/usePlacement";
import { useInteractionManager } from "../../hooks/useInteractionManager";
import { RoomData } from "../RoomCard";
import * as THREE from "three";
export type ObjectMeshes = Map<number, THREE.Object3D>;

import { PlacementInfo } from "../../hooks/useEditorState";

// ThreeDCanvas 컴포넌트가 받을 props 타입을 정의합니다.
interface ThreeDCanvasProps {
  captureApiRef: React.MutableRefObject<{ getTopDownCapture: () => string | null; }>; // [추가]
  roomDimensions: RoomData["dimensions"] | null;
  objects: SceneObject[];
  selectedObjectId: number | null;
  onSelectObject: (id: number | null) => void;
  onObjectUpdate: (id: number, newProps: Partial<SceneObject>) => void; // [수정]
  placementInfo: PlacementInfo;
  onPlaceObject: (
    info: PlacementInfo,
    position: { x: number; y: number; z: number }
  ) => void;
  onCancelPlacement: () => void;
  interactionMode: "simple" | "precision";
  gizmoMode: "translate" | "rotate" | "scale";
}

/**
 * 3D 에디터의 메인 캔버스 컴포넌트입니다.
 * 자체적으로 복잡한 로직을 수행하는 대신, 기능별 Custom Hook들을 호출하여 조립하는 역할을 합니다.
 */
export default function ThreeDCanvas(props: ThreeDCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 1. 기본 3D 환경(씬, 카메라, 렌더러 등)을 설정합니다.
  const {
    scene,
    camera,
    renderer,
    orbitControls,
    placementPlane: placementPlaneRef,
    floorY,
    roomBoundaries,
    isSceneReady,
    ceilingHeight,
    getTopDownCapture,
  } = useThreeSetup(mountRef, canvasRef, props.roomDimensions);

  // [추가] captureApiRef에 캡처 함수를 할당합니다.
  if (props.captureApiRef) {
    props.captureApiRef.current = { getTopDownCapture };
  }

  // 2. 씬의 3D 객체들을 관리합니다.
  const { meshesRef, selectedMesh } = useObjectManager(
    scene,
    props.objects,
    props.selectedObjectId,
    floorY,
    isSceneReady,
    props.interactionMode
  );

  // 3. 새로운 객체를 씬에 배치하는 로직을 관리합니다.
  usePlacement({
    scene,
    camera,
    placementPlane: placementPlaneRef.current,
    floorY,
    isSceneReady,
    placementInfo: props.placementInfo,
    onPlaceObject: props.onPlaceObject,
    onCancelPlacement: props.onCancelPlacement,
    mountRef,
    roomBoundaries,
    ceilingHeight,
  });

  // 4. 사용자의 상호작용(객체 선택, 이동, 기즈모 조작)을 관리합니다.
  useInteractionManager({
    scene,
    camera,
    renderer,
    orbitControls,
    placementPlane: placementPlaneRef.current,
    floorY,
    isSceneReady,
    meshesRef,
    interactionMode: props.interactionMode,
    gizmoMode: props.gizmoMode,
    placementInfo: props.placementInfo,
    selectedObjectId: props.selectedObjectId,
    selectedMesh, // [추가]
    onSelectObject: props.onSelectObject,
    onObjectUpdate: props.onObjectUpdate, // [추가] 누락된 prop을 다시 추가합니다.
    mountRef,
    roomBoundaries,
    ceilingHeight,
    roomDimensions: props.roomDimensions, // [추가]
  });

  return (
    <div
      ref={mountRef}
      className="flex-1 bg-gray-800 relative flex items-center justify-center"
    >
      <canvas id="floorplan-capture-area" ref={canvasRef} className="w-full h-full" />

      {/* 캔버스 위 UI 요소가 필요하다면 여기에 추가할 수 있습니다. */}
      {/* [추가] 디버그 정보 오버레이 */}
      <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white p-2 rounded text-xs z-10">
        <div>Room Boundaries:</div>
        {roomBoundaries ? (
          <div className="ml-2">
            <div>
              X: [{roomBoundaries.minX.toFixed(2)},{" "}
              {roomBoundaries.maxX.toFixed(2)}]
            </div>
            <div>
              Z: [{roomBoundaries.minZ.toFixed(2)},{" "}
              {roomBoundaries.maxZ.toFixed(2)}]
            </div>
          </div>
        ) : (
          <div>Loading...</div>
        )}
        {props.selectedObjectId !== null &&
          meshesRef.current &&
          meshesRef.current.get(props.selectedObjectId) && (
            <div className="mt-2">
              <div>Selected Object HalfSize:</div>
              <div className="ml-2">
                <div>
                  X:{" "}
                  {meshesRef.current
                    .get(props.selectedObjectId)
                    ?.userData.halfSize?.x?.toFixed(2) || "N/A"}
                </div>
                <div>
                  Z:{" "}
                  {meshesRef.current
                    .get(props.selectedObjectId)
                    ?.userData.halfSize?.z?.toFixed(2) || "N/A"}
                </div>
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
