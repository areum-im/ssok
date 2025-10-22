"use client";

import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { TransformControls } from "three/examples/jsm/controls/TransformControls.js";
import { ObjectMeshes } from "../types";



interface UseInteractionManagerProps {
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  renderer: THREE.WebGLRenderer | null;
  orbitControls: OrbitControls | null;
  placementPlane: THREE.Plane | null; // [수정] RefObject 대신 직접 Plane 객체를 받음
  floorY: React.RefObject<number>;
  isSceneReady: boolean;
  meshesRef: React.RefObject<ObjectMeshes>;
  interactionMode: "simple" | "precision";
  placementModelId: string | null; // 배치 모드인지 확인하기 위해 필요
  selectedObjectId: number | null;
  onSelectObject: (id: number | null) => void;
  onObjectMove: (id: number, position: { x: number; y: number; z: number }) => void;
  mountRef: React.RefObject<HTMLDivElement | null>;
  roomBoundaries: { minX: number; maxX: number; minZ: number; maxZ: number } | null; // [추가] 방의 경계 정보
  ceilingHeight: number; // [추가] 천장 높이
}

/**
 * 사용자의 입력(마우스, 키보드)에 따른 상호작용을 처리합니다. (객체 선택, 이동, 기즈모 조작 등)
 * @param props - 상호작용 처리에 필요한 씬 정보, 상태, 콜백 함수들
 */
export const useInteractionManager = ({
  scene,
  camera,
  renderer,
  orbitControls,
  placementPlane,
  floorY,
  isSceneReady,
  meshesRef,
  interactionMode,
  placementModelId,
  selectedObjectId,
  onSelectObject,
  onObjectMove,
  mountRef,
  roomBoundaries, // [추가] 방 경계 정보
  ceilingHeight, // [추가] 천장 높이
}: UseInteractionManagerProps) => {
  const transformControlsRef = useRef<TransformControls | null>(null);
  const [isDirectDragging, setIsDirectDragging] = useState(false);
  const [draggedObjectId, setDraggedObjectId] = useState<number | null>(null);



  // TransformControls(기즈모)를 초기화합니다.
  useEffect(() => {
    if (!camera || !renderer || !scene) return;

    const transformControls = new TransformControls(camera, renderer.domElement);
    transformControls.size = 0.6;
    transformControls.addEventListener("dragging-changed", (event) => {
      if (orbitControls) {
        orbitControls.enabled = !event.value;
      }
    });
    transformControls.addEventListener("change", () => {
      const object = transformControls.object;
      if (object && roomBoundaries && object.userData.halfSize) {
        console.log("Debug (change): Object position before clamping:", JSON.stringify(object.position));
        console.log("Debug (change): Object halfSize:", JSON.stringify(object.userData.halfSize));
        console.log("Debug (change): Room Boundaries:", JSON.stringify(roomBoundaries));
        console.log("Debug (change): Floor Y:", floorY.current);
        console.log("Debug (change): Ceiling Height:", ceilingHeight);

        let newX = object.position.x;
        let newZ = object.position.z;
        let newY = object.position.y; // Y축도 클램핑을 위해 가져옴
        const halfSize = object.userData.halfSize;

        // 방 경계 내로 X, Z 좌표 클램프 (객체 크기 고려)
        newX = Math.max(roomBoundaries.minX + halfSize.x, Math.min(roomBoundaries.maxX - halfSize.x, newX));
        newZ = Math.max(roomBoundaries.minZ + halfSize.z, Math.min(roomBoundaries.maxZ - halfSize.z, newZ));

        // Y축 위치 클램프 (객체 크기 고려)
        newY = Math.max(floorY.current + halfSize.y, Math.min(ceilingHeight - halfSize.y, newY));

        // 클램핑된 위치로 객체 위치 업데이트
        object.position.x = newX;
        object.position.z = newZ;
        object.position.y = newY; // Y축 위치도 업데이트

        console.log("Debug (change): Object position after clamping:", JSON.stringify(object.position));

        if (object.userData.helper) {
          object.userData.helper.update();
        }
      }
    });

    transformControls.addEventListener("mouseUp", () => {
      const object = transformControls.object;
      if (object && object.userData.id) {
        onObjectMove(object.userData.id, {
          x: object.position.x,
          y: object.position.y,
          z: object.position.z,
        });
      }
    });

    scene.add(transformControls.getHelper());
    transformControlsRef.current = transformControls;

    return () => {
      transformControls.dispose();
      scene.remove(transformControls.getHelper());
    };
  }, [camera, renderer, scene, orbitControls, onObjectMove, roomBoundaries, floorY, ceilingHeight]);

  // 선택된 객체나 상호작용 모드가 변경될 때 기즈모와 헬퍼(노란 박스)의 표시 여부를 관리합니다.
  useEffect(() => {
    const transformControls = transformControlsRef.current;
    if (!transformControls || !meshesRef.current) return;

    // 모든 객체의 헬퍼를 일단 숨깁니다.
    meshesRef.current.forEach((mesh) => {
      if (mesh.userData.helper) {
        mesh.userData.helper.visible = false;
      }
    });

    const selectedMesh = selectedObjectId !== null ? meshesRef.current.get(selectedObjectId) : null;

    if (selectedMesh) {
      // 정밀 모드일 때만 기즈모와 헬퍼를 활성화합니다.
      if (interactionMode === "precision") {
        if (selectedMesh.userData.helper) {
          selectedMesh.userData.helper.visible = true;
        }
        transformControls.attach(selectedMesh);
      } else {
        transformControls.detach();
      }
    } else {
      transformControls.detach();
    }
  }, [selectedObjectId, interactionMode, meshesRef]);

  // 마우스 이벤트를 통한 객체 선택 및 직접 드래그 로직
  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount || !camera || !placementPlane || !isSceneReady || !scene) return; // [수정] !scene 추가



    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const findTopLevelParent = (object: THREE.Object3D): THREE.Object3D | null => {
      let current = object;
      while (current.parent && current.parent.type !== "Scene") {
        current = current.parent;
      }
      return current.userData.id ? current : null;
    };

    const onPointerDown = (event: PointerEvent) => {
      // 배치 모드이거나 기즈모 사용 중일 때는 선택/드래그 로직을 실행하지 않습니다.
      if (placementModelId || transformControlsRef.current?.dragging) return;

      const rect = currentMount.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);

      const meshesToIntersect = Array.from(meshesRef.current?.values() || []);
      const intersects = raycaster.intersectObjects(meshesToIntersect, true);

      if (intersects.length > 0) {
        const topLevelParent = findTopLevelParent(intersects[0].object);
        if (topLevelParent && topLevelParent.userData.id) {
          const objectId = topLevelParent.userData.id;
          onSelectObject(objectId);

          // 간편 모드일 경우 직접 드래그 시작
          if (interactionMode === "simple") {
            setIsDirectDragging(true);
            setDraggedObjectId(objectId);
            if (orbitControls) orbitControls.enabled = false;


          }
        }
      } else {
        onSelectObject(null); // 빈 공간 클릭 시 선택 해제
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (interactionMode !== "simple" || !isDirectDragging || draggedObjectId === null) return;

      const rect = currentMount.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);



      const intersectPoint = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(placementPlane, intersectPoint)) {
        const draggedMesh = meshesRef.current?.get(draggedObjectId);
        if (draggedMesh) {
          let newX = intersectPoint.x;
          let newZ = intersectPoint.z;
          let targetY = draggedMesh.position.y; // Keep current Y position

          // [추가] 방 경계 내로 X, Z 좌표 클램프 (객체 크기 고려)
          if (roomBoundaries && draggedMesh.userData.halfSize) {
            const halfSize = draggedMesh.userData.halfSize;
            console.log("Debug (useInteractionManager): Dragged Object halfSize:", JSON.stringify(halfSize));
            console.log("Debug (useInteractionManager): Room Boundaries:", JSON.stringify(roomBoundaries));

            newX = Math.max(roomBoundaries.minX + halfSize.x, Math.min(roomBoundaries.maxX - halfSize.x, newX));
            newZ = Math.max(roomBoundaries.minZ + halfSize.z, Math.min(roomBoundaries.maxZ - halfSize.z, newZ));
          }

          const newPosition = {
            x: newX,
            y: targetY,
            z: newZ,
          };
          draggedMesh.position.set(newPosition.x, newPosition.y, newPosition.z);
          onObjectMove(draggedObjectId, newPosition);
        }
      }
    };
    const onPointerUp = () => {
      if (isDirectDragging && orbitControls) {
        orbitControls.enabled = true;
      }
      setIsDirectDragging(false);
      setDraggedObjectId(null);
    };

    currentMount.addEventListener("pointerdown", onPointerDown);
    currentMount.addEventListener("pointermove", onPointerMove);
    currentMount.addEventListener("pointerup", onPointerUp);

    return () => {
      currentMount.removeEventListener("pointerdown", onPointerDown);
      currentMount.removeEventListener("pointermove", onPointerMove);
      currentMount.removeEventListener("pointerup", onPointerUp);


    };
  }, [
    camera, placementPlane, isSceneReady, meshesRef, interactionMode, placementModelId, 
    onSelectObject, onObjectMove, mountRef, orbitControls, floorY, isDirectDragging, draggedObjectId, roomBoundaries
  ]);
};