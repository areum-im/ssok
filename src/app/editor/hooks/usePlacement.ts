"use client";

import { useRef, useEffect } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const OBJECT_Y_OFFSET = 0.50; // [수정] 객체의 수직 위치를 조절하는 값 (0.50으로 변경)

interface UsePlacementProps {
  scene: THREE.Scene | null;
  camera: THREE.Camera | null;
  placementPlane: THREE.Plane | null; // [수정] RefObject 대신 직접 Plane 객체를 받음
  floorY: React.RefObject<number>;
  isSceneReady: boolean;
  placementModelId: string | null;
  onPlaceObject: (modelId: string, position: { x: number; y: number; z: number }) => void;
  onCancelPlacement: () => void;
  mountRef: React.RefObject<HTMLDivElement | null>;
  roomBoundaries: { minX: number; maxX: number; minZ: number; maxZ: number } | null; // [추가] 방의 경계 정보
  ceilingHeight: number; // [추가] 천장 높이
}

/**
 * 새로운 객체를 씬에 배치하는 것과 관련된 로직을 관리합니다. (미리보기, 위치 선정 등)
 * @param props - 객체 배치에 필요한 씬 정보, 상태, 콜백 함수들
 */
export const usePlacement = ({
  scene,
  camera,
  placementPlane,
  floorY,
  isSceneReady,
  placementModelId,
  onPlaceObject,
  onCancelPlacement,
  mountRef,
  roomBoundaries, // [추가] 방 경계 정보
  ceilingHeight, // [추가] 천장 높이
}: UsePlacementProps) => {
  const loaderRef = useRef<GLTFLoader | null>(null);
  const previewMeshRef = useRef<THREE.Object3D | null>(null);

  // GLTFLoader 인스턴스를 한 번만 생성합니다.
  useEffect(() => {
    if (!loaderRef.current) {
      loaderRef.current = new GLTFLoader();
    }
  }, []);

  // placementModelId가 변경될 때 미리보기 객체를 로드하거나 제거합니다.
  useEffect(() => {
    if (!scene || !loaderRef.current || !isSceneReady) return;

    // 기존 미리보기 객체가 있다면 먼저 제거
    if (previewMeshRef.current) {
      scene.remove(previewMeshRef.current);
      previewMeshRef.current = null;
    }

    // 새로운 placementModelId가 있으면 해당 모델을 로드하여 미리보기로 표시
    if (placementModelId) {
      const modelPath = `/models/${placementModelId}.glb`;
      loaderRef.current.load(modelPath, (gltf) => {
        // 모델 로딩 중에 사용자가 배치를 취소했을 경우, 씬에 추가하지 않음
        if (!placementModelId) return;

        const model = gltf.scene;
        // [추가] 객체의 바운딩 박스 크기를 계산하여 userData에 저장
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        model.userData.halfSize = { x: size.x / 2, y: size.y / 2, z: size.z / 2 }; // Y halfSize 추가

        // 미리보기 재질 설정 (반투명)
        model.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.material = new THREE.MeshBasicMaterial({
              color: 0xcccccc,
              transparent: true,
              opacity: 0.5,
            });
          }
        });

        // Y축 위치 클램핑
        let targetY = floorY.current + model.userData.halfSize.y;
        console.log("Debug (usePlacement - Y-clamping): Initial targetY:", targetY);
        console.log("Debug (usePlacement - Y-clamping): floorY.current:", floorY.current);
        console.log("Debug (usePlacement - Y-clamping): model.userData.halfSize.y:", model.userData.halfSize.y);
        console.log("Debug (usePlacement - Y-clamping): ceilingHeight:", ceilingHeight);

        targetY = Math.max(targetY, floorY.current + model.userData.halfSize.y);
        targetY = Math.min(targetY, ceilingHeight - model.userData.halfSize.y);
        console.log("Debug (usePlacement - Y-clamping): Final targetY:", targetY);

        model.position.y = targetY;
        scene.add(model);
        previewMeshRef.current = model;
      }, undefined, (error) => {
        console.error(`Error loading preview model ${modelPath}:`, error);
      });
    }
  }, [placementModelId, scene, isSceneReady, floorY, ceilingHeight]); // ceilingHeight 추가

  // 마우스 커서 스타일 및 Escape 키 이벤트를 관리합니다.
  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    // 배치 모드일 때 커서 숨김
    if (placementModelId) {
      currentMount.style.cursor = "none";
    }
    else {
      currentMount.style.cursor = "grab";
    }

    // Escape 키로 배치 모드 취소
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && placementModelId) {
        onCancelPlacement();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      // 컴포넌트 언마운트 시 커서 스타일 복원
      if (currentMount) {
        currentMount.style.cursor = "auto";
      }
    };
  }, [placementModelId, onCancelPlacement, mountRef]);

  // 마우스 움직임에 따라 미리보기 객체를 이동시키고, 클릭 시 객체를 배치합니다.
  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount || !scene || !camera || !placementPlane || !placementModelId || !roomBoundaries) return; // [수정] roomBoundaries 추가

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    // 마우스 이동 이벤트: 미리보기 객체 위치 업데이트
    const onPointerMove = (event: PointerEvent) => {
      if (!previewMeshRef.current) return;

      const rect = currentMount.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersectPoint = new THREE.Vector3();

      if (raycaster.ray.intersectPlane(placementPlane, intersectPoint)) {
        // [추가] 객체의 halfSize를 가져옵니다.
        const halfSize = previewMeshRef.current.userData.halfSize || { x: 0, y: 0, z: 0 }; // Y halfSize 추가

        // [추가] 방 경계 내로 X, Z 좌표 클램프 (객체 크기 고려)
        intersectPoint.x = Math.max(roomBoundaries.minX + halfSize.x, Math.min(roomBoundaries.maxX - halfSize.x, intersectPoint.x));
        intersectPoint.z = Math.max(roomBoundaries.minZ + halfSize.z, Math.min(roomBoundaries.maxZ - halfSize.z, intersectPoint.z));

        // Y축 위치 클램핑
        let targetY = floorY.current + halfSize.y;
        targetY = Math.max(targetY, floorY.current + halfSize.y);
        targetY = Math.min(targetY, ceilingHeight - halfSize.y);

        previewMeshRef.current.position.set(
          intersectPoint.x,
          targetY,
          intersectPoint.z
        );
      }
    };

    // 클릭 이벤트: 객체 배치
    const onPointerDown = (event: PointerEvent) => {
      if (previewMeshRef.current) {
        const position = previewMeshRef.current.position;
        const halfSize = previewMeshRef.current.userData.halfSize || { x: 0, y: 0, z: 0 }; // Y halfSize 추가

        // [추가] 방 경계 내로 X, Z 좌표 클램프 (최종 배치 시, 객체 크기 고려)
        const clampedX = Math.max(roomBoundaries.minX + halfSize.x, Math.min(roomBoundaries.maxX - halfSize.x, position.x));
        const clampedZ = Math.max(roomBoundaries.minZ + halfSize.z, Math.min(roomBoundaries.maxZ - halfSize.z, position.z));

        // Y축 위치 클램핑
        let clampedY = floorY.current + halfSize.y;
        clampedY = Math.max(clampedY, floorY.current + halfSize.y);
        clampedY = Math.min(clampedY, ceilingHeight - halfSize.y);

        onPlaceObject(placementModelId, {
          x: clampedX,
          y: clampedY,
          z: clampedZ,
        });
        // 배치 후에는 배치 모드를 종료합니다.
        onCancelPlacement();
      }
    };

    currentMount.addEventListener("pointermove", onPointerMove);
    currentMount.addEventListener("pointerdown", onPointerDown);

    return () => {
      currentMount.removeEventListener("pointermove", onPointerMove);
      currentMount.removeEventListener("pointerdown", onPointerDown);
    };
  }, [scene, camera, placementPlane, placementModelId, onPlaceObject, onCancelPlacement, floorY, mountRef, roomBoundaries, ceilingHeight]); // ceilingHeight 추가
};