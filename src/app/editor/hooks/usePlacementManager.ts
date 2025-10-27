// src/app/editor/hooks/usePlacementManager.ts
"use client";

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useModelLoader, NormalizedModel } from './useModelLoader';
import { PlacementInfo } from './useEditorState';

interface UsePlacementManagerProps {
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  placementPlane: THREE.Plane | null;
  placementInfo: PlacementInfo;
  onPlaceObject: (position: THREE.Vector3, rotation: THREE.Euler, model: NormalizedModel) => void;
  onCancelPlacement: () => void;
  mountRef: React.RefObject<HTMLDivElement | null>;
  roomBoundaries: { minX: number; maxX: number; minZ: number; maxZ: number; } | null;
}

export const usePlacementManager = ({
  scene,
  camera,
  placementPlane,
  placementInfo,
  onPlaceObject,
  onCancelPlacement,
  mountRef,
  roomBoundaries,
}: UsePlacementManagerProps) => {
  const { getModel } = useModelLoader();
  const previewMeshRef = useRef<THREE.Group | null>(null);
  const lastKnownPosition = useRef(new THREE.Vector3());

  // --- 미리보기 객체 관리 ---
  useEffect(() => {
    if (placementInfo && !previewMeshRef.current) {
      const modelId = placementInfo.type === 'default' ? placementInfo.modelId : 'custom_box';
      getModel(modelId).then(normalizedModel => {
        // 모델 로드 중 배치 모드가 취소되었을 수 있음
        if (!placementInfo) return;

        const previewMesh = normalizedModel.scene.clone();
        if (placementInfo.type === 'default') {
          previewMesh.scale.multiplyScalar(placementInfo.defaultScale);
        }
        previewMesh.traverse(child => {
          if (child instanceof THREE.Mesh) {
            child.material = (child.material as THREE.Material).clone();
            child.material.transparent = true;
            child.material.opacity = 0.5;
          }
        });
        previewMesh.visible = false;
        scene?.add(previewMesh);
        previewMeshRef.current = previewMesh;
      });
    }

    // 배치 모드가 아닐 때 미리보기 객체 정리
    if (!placementInfo && previewMeshRef.current) {
      scene?.remove(previewMeshRef.current);
      previewMeshRef.current = null;
    }
  }, [placementInfo, scene, getModel]);

  // --- 이벤트 핸들러 ---
  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount || !camera || !placementPlane || !placementInfo) return;

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handlePointerMove = (event: PointerEvent) => {
      if (!previewMeshRef.current) return;

      const rect = currentMount.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);

      const intersectPoint = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(placementPlane, intersectPoint)) {
        previewMeshRef.current.position.copy(intersectPoint);
        // 클램핑 로직 (생략되었던 부분 복원)
        if (roomBoundaries) {
            const aabb = new THREE.Box3().setFromObject(previewMeshRef.current);
            if (aabb.min.x < roomBoundaries.minX) previewMeshRef.current.position.x += roomBoundaries.minX - aabb.min.x;
            if (aabb.max.x > roomBoundaries.maxX) previewMeshRef.current.position.x -= aabb.max.x - roomBoundaries.maxX;
            if (aabb.min.z < roomBoundaries.minZ) previewMeshRef.current.position.z += roomBoundaries.minZ - aabb.min.z;
            if (aabb.max.z > roomBoundaries.maxZ) previewMeshRef.current.position.z -= aabb.max.z - roomBoundaries.maxZ;
        }
        lastKnownPosition.current.copy(previewMeshRef.current.position);
        if (!previewMeshRef.current.visible) {
          previewMeshRef.current.visible = true;
        }
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (previewMeshRef.current?.visible) {
        const modelToPlace: NormalizedModel = {
          scene: previewMeshRef.current,
          baseSize: previewMeshRef.current.userData.baseSize as THREE.Vector3,
        };
        // 항상 기본 회전(0도)으로 배치
        const finalRotation = new THREE.Euler(0, 0, 0);
        onPlaceObject(lastKnownPosition.current, finalRotation, modelToPlace);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancelPlacement();
      }
    };

    currentMount.addEventListener('pointermove', handlePointerMove);
    currentMount.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      currentMount.removeEventListener('pointermove', handlePointerMove);
      currentMount.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [placementInfo, camera, placementPlane, onPlaceObject, onCancelPlacement, mountRef, roomBoundaries]);
};
