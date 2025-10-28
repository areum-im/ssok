"use client";

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useModelLoader, NormalizedModel } from './useModelLoader';
import { PlacementInfo } from './useEditorState';

interface UsePlacementManagerProps {
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  placementPlane: THREE.Plane | null;
  wallMeshes: THREE.Mesh[]; // [수정]
  placementInfo: PlacementInfo;
  onPlaceObject: (position: THREE.Vector3, rotation: THREE.Euler, model: NormalizedModel) => void;
  onCancelPlacement: () => void;
  mountRef: React.RefObject<HTMLDivElement | null>;
}

export const usePlacementManager = ({
  scene,
  camera,
  placementPlane,
  wallMeshes, // [수정]
  placementInfo,
  onPlaceObject,
  onCancelPlacement,
  mountRef,
}: UsePlacementManagerProps) => {
  const { getModel } = useModelLoader();
  const previewMeshRef = useRef<THREE.Group | null>(null);
  const lastKnownPosition = useRef(new THREE.Vector3());

  // [추가] 충돌 감지 함수
  const checkCollision = (targetMesh: THREE.Object3D): boolean => {
    if (!targetMesh || wallMeshes.length === 0) return false;
    const targetBox = new THREE.Box3().setFromObject(targetMesh);
    for (const wallMesh of wallMeshes) {
      const wallBox = new THREE.Box3().setFromObject(wallMesh);
      if (targetBox.intersectsBox(wallBox)) {
        return true;
      }
    }
    return false;
  };

  useEffect(() => {
    if (placementInfo && !previewMeshRef.current) {
      const modelId = placementInfo.type === 'default' ? placementInfo.modelId : 'custom_box';
      getModel(modelId).then(normalizedModel => {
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

    if (!placementInfo && previewMeshRef.current) {
      scene?.remove(previewMeshRef.current);
      previewMeshRef.current = null;
    }
  }, [placementInfo, scene, getModel]);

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
        const previousPosition = previewMeshRef.current.position.clone();
        previewMeshRef.current.position.copy(intersectPoint);
        
        // [수정] 벽 충돌 로직
        if (checkCollision(previewMeshRef.current)) {
          previewMeshRef.current.position.copy(previousPosition);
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
        // [수정] 충돌 상태에서는 배치하지 않음
        if (checkCollision(previewMeshRef.current)) {
          return;
        }
        const modelToPlace: NormalizedModel = {
          scene: previewMeshRef.current,
          baseSize: previewMeshRef.current.userData.baseSize as THREE.Vector3,
        };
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
  }, [placementInfo, camera, placementPlane, onPlaceObject, onCancelPlacement, mountRef, wallMeshes]); // [수정]
};