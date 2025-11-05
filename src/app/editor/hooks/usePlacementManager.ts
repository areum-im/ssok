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
  roomBoundaries: { minX: number; maxX: number; minZ: number; maxZ: number } | null; // HW 추가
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
  roomBoundaries, // HW 추가
}: UsePlacementManagerProps) => {
  const { getModel } = useModelLoader();
  const previewMeshRef = useRef<THREE.Group | null>(null);
  const lastKnownPosition = useRef(new THREE.Vector3());
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());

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
    let isCurrent = true;

    if (placementInfo && !previewMeshRef.current) {
      const modelId = placementInfo.type === 'default' ? placementInfo.modelId : 'custom_box';
      getModel(modelId).then(normalizedModel => {
        if (!isCurrent || !placementInfo) return;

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

    return () => {
      isCurrent = false;

      if (previewMeshRef.current) {
        scene?.remove(previewMeshRef.current);

        // Three.js 메모리 정리
        previewMeshRef.current.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry?.dispose();
            if (Array.isArray(child.material)) {
              child.material.forEach(m => m.dispose());
            } else {
              child.material?.dispose();
            }
          }
        });

        previewMeshRef.current = null;
      }
    };
  }, [placementInfo, scene, getModel]);

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount || !camera || !placementPlane || !placementInfo) return;

    const raycaster = raycasterRef.current;
    const mouse = mouseRef.current;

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
      console.log('🖱️ [usePlacementManager] handlePointerDown 실행됨');

      if (event.button !== 0) {
        console.log('❌ [usePlacementManager] 왼쪽 버튼 아님 - return');
        return;
      }

      if (!previewMeshRef.current?.visible) {
        console.log('❌ [usePlacementManager] previewMesh 보이지 않음 - return');
        return;
      }

      console.log('✅ [usePlacementManager] previewMesh 보임');

      // HW 수정: 벽 충돌 체크
      if (checkCollision(previewMeshRef.current)) {
        console.log('❌ [usePlacementManager] 벽 충돌 감지 - return');
        return;
      }

      console.log('✅ [usePlacementManager] 벽 충돌 없음');

      // HW 추가: 방 경계 체크
      if (roomBoundaries) {
        const position = lastKnownPosition.current;
        const box = new THREE.Box3().setFromObject(previewMeshRef.current);
        const size = box.getSize(new THREE.Vector3());
        const halfSizeX = size.x / 2;
        const halfSizeZ = size.z / 2;

        const isInsideRoom =
          position.x - halfSizeX >= roomBoundaries.minX &&
          position.x + halfSizeX <= roomBoundaries.maxX &&
          position.z - halfSizeZ >= roomBoundaries.minZ &&
          position.z + halfSizeZ <= roomBoundaries.maxZ;

        console.log('📊 [PlacementCheck] 방 경계 체크:', {
          position: { x: position.x.toFixed(2), z: position.z.toFixed(2) },
          roomBoundaries: {
            minX: roomBoundaries.minX.toFixed(2),
            maxX: roomBoundaries.maxX.toFixed(2),
            minZ: roomBoundaries.minZ.toFixed(2),
            maxZ: roomBoundaries.maxZ.toFixed(2),
          },
          halfSize: { x: halfSizeX.toFixed(2), z: halfSizeZ.toFixed(2) },
          isInsideRoom: isInsideRoom,
        });

        if (!isInsideRoom) {
          console.log('❌ [usePlacementManager] 방 밖 클릭 감지! 객체 생성 차단');
          // 빨간색 깜빡임
          previewMeshRef.current.traverse((child) => {
            if (child instanceof THREE.Mesh && child.material) {
              const material = child.material as THREE.Material & { color?: THREE.Color };
              if (material.color) {
                const originalColor = material.color.getHex();
                material.color.setHex(0xff0000);
                setTimeout(() => {
                  material.color.setHex(originalColor);
                }, 300);
              }
            }
          });
          // 메시지 흔들림
          window.dispatchEvent(new CustomEvent('placementOutsideRoom'));
          return;
        }

        console.log('✅ [usePlacementManager] 방 안 클릭 - 객체 생성 진행');
      }

      const modelToPlace: NormalizedModel = {
        scene: previewMeshRef.current,
        baseSize: previewMeshRef.current.userData.baseSize as THREE.Vector3,
      };
      const finalRotation = new THREE.Euler(0, 0, 0);
      onPlaceObject(lastKnownPosition.current, finalRotation, modelToPlace);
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
  }, [placementInfo, camera, placementPlane, onPlaceObject, onCancelPlacement, mountRef, wallMeshes, roomBoundaries]); // HW 수정
};