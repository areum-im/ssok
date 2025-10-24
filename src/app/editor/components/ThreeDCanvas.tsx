"use client";

import React, { useRef, useEffect } from "react";
import { SceneObject } from "@/types";
import { useThreeSetup } from "../hooks/useThreeSetup";
import { useObjectManager } from "../hooks/useObjectManager";
import { usePlacement } from "../hooks/usePlacement";
import { useInteractionManager } from "../hooks/useInteractionManager";
import { RoomData } from "./RoomCard";
import * as THREE from "three";
export type ObjectMeshes = Map<number, THREE.Object3D>;

import { PlacementInfo } from "../hooks/useEditorState";

// ThreeDCanvas 컴포넌트가 받을 props 타입을 정의합니다.
interface ThreeDCanvasProps {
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
  const canvasRef = useRef<HTMLCanvasElement>(null); // 1. canvas를 위한 ref 생성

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
  } = useThreeSetup(mountRef, canvasRef, props.roomDimensions); // 3. useThreeSetup에 canvasRef 전달
  console.log("ThreeDCanvas received placementInfo prop:", props.placementInfo); // [추가] ThreeDCanvas에서 받은 placementInfo 확인

  // 2. 씬의 3D 객체들을 관리합니다. (추가, 삭제, 하이라이트 등)
  const meshesRef = useObjectManager(
    scene,
    props.objects,
    props.selectedObjectId,
    floorY,
    isSceneReady
  );

  // 3. 새로운 객체를 씬에 배치하는 로직을 관리합니다. (미리보기, 위치 선정 등)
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
    onSelectObject: props.onSelectObject,
    onObjectUpdate: props.onObjectUpdate, // [수정]
    mountRef,
    roomBoundaries,
    ceilingHeight,
  });

  return (
    <div
      id="floorplan-capture-area" // 캡처할 영역으로 지정
      ref={mountRef}
      className="flex-1 bg-gray-800 relative flex items-center justify-center"
    >
      {/* 2. canvas 요소를 JSX에 직접 렌더링 */}
      <canvas ref={canvasRef} className="w-full h-full" />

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
