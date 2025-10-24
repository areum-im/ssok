"use client";

import { useRef, useEffect } from "react";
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
  gizmoMode: "translate" | "rotate" | "scale";
  placementInfo: PlacementInfo;
  selectedObjectId: number | null;
  selectedMesh: THREE.Object3D | null;
  onSelectObject: (id: number | null) => void;
  onObjectUpdate: (
    id: number,
    newProps: {
      position: THREE.Vector3;
      rotation: THREE.Euler;
      scale: THREE.Vector3;
    }
  ) => void;
  mountRef: React.RefObject<HTMLDivElement | null>;
  roomBoundaries: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  } | null;
  ceilingHeight: number;
  roomDimensions: { width: number; depth: number; height: number } | null;
}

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
  selectedMesh,
  onSelectObject,
  onObjectUpdate,
  mountRef,
  roomBoundaries,
  ceilingHeight,
}: UseInteractionManagerProps) => {
  const dragState = useRef({
    isDragging: false,
    objectId: null as number | null,
  });

  useEffect(() => {
    if (!isSceneReady || !camera || !renderer || !scene || !mountRef.current)
      return;

    const currentMount = mountRef.current;
    const onObjectUpdateRef = { current: onObjectUpdate };

    const transformControls = new TransformControls(
      camera,
      renderer.domElement
    );
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    // --- 기즈모(정밀 모드) 이벤트 리스너 ---
    transformControls.addEventListener("dragging-changed", (event) => {
      if (orbitControls) orbitControls.enabled = !event.value;
    });

    transformControls.addEventListener("change", () => {
      const object = transformControls.object;
      if (!object) return;

      // roomBoundaries가 있을 때만 위치 및 크기 제한 로직 실행
      if (roomBoundaries) {
        // 1. 위치 제한 (AABB 기반)
        const aabb = new THREE.Box3().setFromObject(object);
        if (aabb.min.y < floorY.current)
          object.position.y += floorY.current - aabb.min.y;
        if (aabb.max.y > ceilingHeight)
          object.position.y -= aabb.max.y - ceilingHeight;
        if (aabb.min.x < roomBoundaries.minX)
          object.position.x += roomBoundaries.minX - aabb.min.x;
        if (aabb.max.x > roomBoundaries.maxX)
          object.position.x -= aabb.max.x - roomBoundaries.maxX;
        if (aabb.min.z < roomBoundaries.minZ)
          object.position.z += roomBoundaries.minZ - aabb.min.z;
        if (aabb.max.z > roomBoundaries.maxZ)
          object.position.z -= aabb.max.z - roomBoundaries.maxZ;

        // 2. 크기 제한 (baseSize가 있어야만 실행)
        if (object.userData.baseSize) {
          // Math.abs를 사용하여 음수 스케일에서도 크기를 올바르게 계산
          const halfSize = new THREE.Vector3(
            (object.userData.baseSize.x * Math.abs(object.scale.x)) / 2,
            (object.userData.baseSize.y * Math.abs(object.scale.y)) / 2,
            (object.userData.baseSize.z * Math.abs(object.scale.z)) / 2
          );
          const maxHalfX = Math.min(
            object.position.x - roomBoundaries.minX,
            roomBoundaries.maxX - object.position.x
          );
          const maxHalfY = Math.min(
            object.position.y - floorY.current,
            ceilingHeight - object.position.y
          );
          const maxHalfZ = Math.min(
            object.position.z - roomBoundaries.minZ,
            roomBoundaries.maxZ - object.position.z
          );

          if (halfSize.x > maxHalfX) {
            // 원래 스케일의 부호를 유지
            const sign = Math.sign(object.scale.x);
            object.scale.x = (sign * maxHalfX * 2) / object.userData.baseSize.x;
          }
          if (halfSize.y > maxHalfY) {
            const sign = Math.sign(object.scale.y);
            object.scale.y = (sign * maxHalfY * 2) / object.userData.baseSize.y;
          }
          if (halfSize.z > maxHalfZ) {
            const sign = Math.sign(object.scale.z);
            object.scale.z = (sign * maxHalfZ * 2) / object.userData.baseSize.z;
          }
        }
      }

      if (object.userData.helper) {
        object.userData.helper.update();
      }
    });

    scene.add(transformControls.getHelper());

    // --- 공용 헬퍼 함수 ---
    const findTopLevelParent = (
      object: THREE.Object3D
    ): THREE.Object3D | null => {
      let current = object;
      while (current.parent && current.parent.type !== "Scene") {
        current = current.parent;
      }
      return current.userData.id ? current : null;
    };

    // --- 최종 이벤트 핸들러 ---
    const handlePointerMove = (event: PointerEvent) => {
      if (!dragState.current.isDragging) return;

      const rect = currentMount.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);

      const intersectPoint = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(placementPlane!, intersectPoint)) {
        const draggedMesh = meshesRef.current.get(dragState.current.objectId!);
        if (draggedMesh) {
          // 위치 우선 이동
          draggedMesh.position.x = intersectPoint.x;
          draggedMesh.position.z = intersectPoint.z;

          // AABB 기반으로 위치 제한 (정밀 모드와 동일한 로직)
          if (roomBoundaries) {
            const aabb = new THREE.Box3().setFromObject(draggedMesh);
            if (aabb.min.x < roomBoundaries.minX)
              draggedMesh.position.x += roomBoundaries.minX - aabb.min.x;
            if (aabb.max.x > roomBoundaries.maxX)
              draggedMesh.position.x -= aabb.max.x - roomBoundaries.maxX;
            if (aabb.min.z < roomBoundaries.minZ)
              draggedMesh.position.z += roomBoundaries.minZ - aabb.min.z;
            if (aabb.max.z > roomBoundaries.maxZ)
              draggedMesh.position.z -= aabb.max.z - roomBoundaries.maxZ;
          }
        }
      }
    };

    const handlePointerUp = () => {
      if (dragState.current.isDragging) {
        const draggedMesh = meshesRef.current.get(dragState.current.objectId!);
        if (draggedMesh && onObjectUpdateRef.current) {
          onObjectUpdateRef.current(draggedMesh.userData.id, {
            position: draggedMesh.position,
            rotation: draggedMesh.rotation,
            scale: draggedMesh.scale,
          });
        }

        if (orbitControls) {
          orbitControls.enabled = true;
        }

        dragState.current.isDragging = false;
        dragState.current.objectId = null;
      }
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (placementInfo) return;
      if (interactionMode === "precision" && transformControls.dragging) return;

      const rect = currentMount.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(
        Array.from(meshesRef.current.values()),
        true
      );

      if (intersects.length > 0) {
        // 객체 클릭
        const topLevelParent = findTopLevelParent(intersects[0].object);
        if (topLevelParent?.userData.id) {
          onSelectObject(topLevelParent.userData.id);

          if (interactionMode === "simple") {
            if (orbitControls) {
              orbitControls.enabled = false;
            }
            dragState.current.isDragging = true;
            dragState.current.objectId = topLevelParent.userData.id;
            window.addEventListener("pointermove", handlePointerMove);
            window.addEventListener("pointerup", handlePointerUp);
          }
        }
      } else {
        // 배경 클릭
        onSelectObject(null);
      }
    };

    currentMount.addEventListener("pointerdown", handlePointerDown);

    if (interactionMode === "precision" && selectedMesh) {
      transformControls.attach(selectedMesh);
      transformControls.setMode(gizmoMode);
    } else {
      transformControls.detach();
    }

    return () => {
      currentMount.removeEventListener("pointerdown", handlePointerDown);
      // 드래그가 진행 중일 때는 리스너를 제거하지 않아야, 렌더링 시 이벤트가 유실되지 않음
      if (!dragState.current.isDragging) {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
      }
      transformControls.dispose();
      scene.remove(transformControls.getHelper());
    };
  }, [
    isSceneReady,
    camera,
    renderer,
    scene,
    mountRef,
    orbitControls,
    placementPlane,
    meshesRef,
    interactionMode,
    gizmoMode,
    selectedMesh,
    onObjectUpdate,
    onSelectObject,
    placementInfo,
  ]);
};
