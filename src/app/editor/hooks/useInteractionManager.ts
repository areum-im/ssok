"use client";

import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { TransformControls } from "three/examples/jsm/controls/TransformControls.js";
import { ObjectMeshes } from "@/types";

import { PlacementInfo } from "./useEditorState";

interface UseInteractionManagerProps {
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  renderer: THREE.WebGLRenderer | null;
  orbitControls: OrbitControls | null;
  placementPlane: THREE.Plane | null;
  floorY: React.RefObject<number>;
  isSceneReady: boolean;
  meshesRef: React.RefObject<ObjectMeshes>;
  interactionMode: "simple" | "precision";
  gizmoMode: "translate" | "rotate" | "scale"; // [추가]
  placementInfo: PlacementInfo;
  selectedObjectId: number | null;
  onSelectObject: (id: number | null) => void;
  onObjectUpdate: (
    id: number,
    newProps: {
      position: THREE.Vector3;
      rotation: THREE.Euler;
      scale: THREE.Vector3;
    }
  ) => void; // [수정]
  mountRef: React.RefObject<HTMLDivElement | null>;
  roomBoundaries: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  } | null;
  ceilingHeight: number;
}

/**
 * 사용자의 입력(마우스, 키보드)에 따른 상호작용을 처리합니다. (객체 선택, 이동, 기즈모 조작 등)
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
  gizmoMode,
  placementInfo,
  selectedObjectId,
  onSelectObject,
  onObjectUpdate, // [수정]
  mountRef,
  roomBoundaries,
  ceilingHeight,
}: UseInteractionManagerProps) => {
  const transformControlsRef = useRef<TransformControls | null>(null);
  const [isDirectDragging, setIsDirectDragging] = useState(false);
  const [draggedObjectId, setDraggedObjectId] = useState<number | null>(null);

  // TransformControls(기즈모)를 초기화합니다.
  useEffect(() => {
    if (!camera || !renderer || !scene) return;

    const transformControls = new TransformControls(
      camera,
      renderer.domElement
    );
    transformControls.size = 0.6;
    transformControls.addEventListener("dragging-changed", (event) => {
      if (orbitControls) {
        orbitControls.enabled = !event.value;
      }
    });

    // [수정] 기즈모 조작 시 실시간 클램핑 (위치, 회전, 크기 통합)
    transformControls.addEventListener("change", () => {
      const object = transformControls.object;
      if (!object || !roomBoundaries) return;

      // 실시간으로 객체의 현재 월드 매트릭스를 기준으로 AABB(축 정렬 경계 상자)를 계산합니다.
      // 이 방법은 회전과 크기 조절을 모두 반영하므로 더 정확합니다.
      const aabb = new THREE.Box3().setFromObject(object);

      // --- 바닥 높이 보정 (사용자 요청 기능) ---
      // 객체의 가장 낮은 지점이 바닥보다 아래로 내려갔는지 확인합니다.
      const floorPenetration = floorY.current - aabb.min.y;
      if (floorPenetration > 0) {
        // 뚫고 내려간 만큼 객체를 위로 올립니다.
        object.position.y += floorPenetration;
        // 위치가 변경되었으므로 AABB를 다시 계산해야 정확한 벽 충돌 처리가 가능합니다.
        aabb.setFromObject(object);
      }

      // --- 벽 및 천장 위치 클램핑 ---
      // 현재 객체의 실제 크기(회전/스케일 반영)의 절반을 계산합니다.
      const currentHalfSize = new THREE.Vector3();
      aabb.getSize(currentHalfSize).multiplyScalar(0.5);

      // 보정된 AABB를 기준으로 벽과 천장 경계 내에 위치하도록 클램핑합니다.
      object.position.x = Math.max(
        roomBoundaries.minX + currentHalfSize.x,
        Math.min(roomBoundaries.maxX - currentHalfSize.x, object.position.x)
      );
      object.position.z = Math.max(
        roomBoundaries.minZ + currentHalfSize.z,
        Math.min(roomBoundaries.maxZ - currentHalfSize.z, object.position.z)
      );
      object.position.y = Math.max(
        floorY.current + currentHalfSize.y,
        Math.min(ceilingHeight - currentHalfSize.y, object.position.y)
      );

      // 헬퍼 업데이트
      if (object.userData.helper) {
        object.userData.helper.update();
      }
    });

    // 마우스를 놓았을 때 최종 상태를 업데이트합니다.
    transformControls.addEventListener("mouseUp", () => {
      const object = transformControls.object;
      if (object && object.userData.id) {
        onObjectUpdate(object.userData.id, {
          position: object.position,
          rotation: object.rotation,
          scale: object.scale,
        });
      }
    });

    scene.add(transformControls.getHelper());
    transformControlsRef.current = transformControls;

    return () => {
      transformControls.dispose();
      scene.remove(transformControls.getHelper());
    };
  }, [
    camera,
    renderer,
    scene,
    orbitControls,
    onObjectUpdate,
    roomBoundaries,
    floorY,
    ceilingHeight,
  ]);

  // [추가] 기즈모 모드(이동, 회전, 크기)가 변경될 때 TransformControls의 모드를 업데이트합니다.
  useEffect(() => {
    if (transformControlsRef.current) {
      transformControlsRef.current.setMode(gizmoMode);
    }
  }, [gizmoMode]);

  // 선택된 객체나 상호작용 모드가 변경될 때 기즈모와 헬퍼(노란 박스)의 표시 여부를 관리합니다.
  useEffect(() => {
    const transformControls = transformControlsRef.current;
    if (!transformControls || !meshesRef.current) return;

    meshesRef.current.forEach((mesh) => {
      if (mesh.userData.helper) {
        mesh.userData.helper.visible = false;
      }
    });

    const selectedMesh =
      selectedObjectId !== null
        ? meshesRef.current.get(selectedObjectId)
        : null;

    if (selectedMesh) {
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
    if (!currentMount || !camera || !placementPlane || !isSceneReady || !scene)
      return;

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const findTopLevelParent = (
      object: THREE.Object3D
    ): THREE.Object3D | null => {
      let current = object;
      while (current.parent && current.parent.type !== "Scene") {
        current = current.parent;
      }
      return current.userData.id ? current : null;
    };

    const onPointerDown = (event: PointerEvent) => {
      // [수정] 배치 모드이거나 기즈모 사용 중일 때는 선택/드래그 로직을 실행하지 않습니다.
      if (placementInfo || transformControlsRef.current?.dragging) return;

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
      if (
        interactionMode !== "simple" ||
        !isDirectDragging ||
        draggedObjectId === null
      )
        return;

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
          let targetY = draggedMesh.position.y;

          // [추가] 방 경계 내로 X, Z 좌표 클램프 (객체 크기 고려)
          if (roomBoundaries && draggedMesh.userData.halfSize) {
            const halfSize = draggedMesh.userData.halfSize;
            console.log(
              "Debug (useInteractionManager): Dragged Object halfSize:",
              JSON.stringify(halfSize)
            );
            console.log(
              "Debug (useInteractionManager): Room Boundaries:",
              JSON.stringify(roomBoundaries)
            );

            newX = Math.max(
              roomBoundaries.minX + halfSize.x,
              Math.min(roomBoundaries.maxX - halfSize.x, newX)
            );
            newZ = Math.max(
              roomBoundaries.minZ + halfSize.z,
              Math.min(roomBoundaries.maxZ - halfSize.z, newZ)
            );
          }

          const newPosition = {
            x: newX,
            y: targetY,
            z: newZ,
          };
          draggedMesh.position.set(newPosition.x, newPosition.y, newPosition.z);
          onObjectUpdate(draggedObjectId, { position: newPosition } as any); // [수정] Partial update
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
    camera,
    placementPlane,
    isSceneReady,
    meshesRef,
    interactionMode,
    placementInfo,
    onSelectObject,
    onObjectUpdate,
    mountRef,
    orbitControls,
    floorY,
    isDirectDragging,
    draggedObjectId,
    roomBoundaries,
  ]);
};
