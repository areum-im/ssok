"use client";

import { useRef, useEffect } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { PlacementInfo } from "./useEditorState";
import { CustomFurnitureData } from "../components/CustomFurnitureModal";

const USE_DEBUG_CUBES = false; // true로 설정하면 테스트용 큐브를, false로 설정하면 .glb 모델을 로드합니다.

interface UsePlacementProps {
  scene: THREE.Scene | null;
  camera: THREE.Camera | null;
  placementPlane: THREE.Plane | null;
  floorY: React.RefObject<number>;
  isSceneReady: boolean;
  placementInfo: PlacementInfo | null; // null 타입 명시
  onPlaceObject: (
    info: PlacementInfo,
    position: { x: number; y: number; z: number }
  ) => void;
  onCancelPlacement: () => void;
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
 * 새로운 객체를 씬에 배치하는 것과 관련된 로직을 관리합니다. (미리보기, 위치 선정 등)
 */
export const usePlacement = ({
  scene,
  camera,
  placementPlane,
  floorY,
  isSceneReady,
  placementInfo,
  onPlaceObject,
  onCancelPlacement,
  mountRef,
  roomBoundaries,
  ceilingHeight,
}: UsePlacementProps) => {
  const loaderRef = useRef<GLTFLoader | null>(null);
  const previewMeshRef = useRef<THREE.Object3D | null>(null);

  // GLTFLoader 인스턴스 초기화 (한 번만 실행)
  useEffect(() => {
    if (!loaderRef.current) {
      loaderRef.current = new GLTFLoader();
    }
  }, []);

  // placementInfo가 변경될 때 미리보기 객체를 로드하거나 제거합니다.
  useEffect(() => {
    // 💡 [수정 1] 비동기 작업 취소를 위한 플래그
    let isCurrent = true;

    if (!scene || !isSceneReady) return;

    // 기존 미리보기 객체가 있다면 먼저 제거
    if (previewMeshRef.current) {
      scene.remove(previewMeshRef.current);
      // 메모리 해제
      if (previewMeshRef.current instanceof THREE.Mesh) {
        previewMeshRef.current.geometry.dispose();
        if (Array.isArray(previewMeshRef.current.material)) {
          previewMeshRef.current.material.forEach((m) => m.dispose());
        } else {
          previewMeshRef.current.material.dispose();
        }
      }
      previewMeshRef.current = null;
    }

    if (!placementInfo) return;

    // 미리보기 Mesh 생성 헬퍼 함수
    const createPreviewModel = (model: THREE.Object3D) => {
      // 💡 [수정 2] 모델 크기 계산 로직 재사용성을 위해 함수 인자로 받음
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());

      // 큐브 Geometry는 중심이 원점(0,0,0)이지만, GLB 모델은 아닐 수 있습니다.
      const yOffset = model.userData.isBox ? size.y / 2 : -box.min.y;

      model.userData.halfSize = { x: size.x / 2, y: size.y / 2, z: size.z / 2 };
      model.userData.yOffset = yOffset;
      model.userData.actualHeight = size.y; // 실제 높이 저장

      // 바닥(floorY)과 천장 높이(ceilingHeight)를 고려하여 y 위치 조정
      let targetY = floorY.current + yOffset;
      targetY = Math.min(targetY, ceilingHeight - size.y + yOffset); // 천장 경계 클램핑 (yOffset을 다시 더해줘야 합니다)

      model.position.y = targetY;
      scene.add(model);
      previewMeshRef.current = model;
    };

    // [수정] 배치 정보 타입에 따라 분기
    if (placementInfo.type === "custom") {
      // 사용자 정의 가구: cm 단위를 m로 변환하여 큐브 생성
      const { width, height, depth } = placementInfo.data;
      const geometry = new THREE.BoxGeometry(
        width / 100,
        height / 100,
        depth / 100
      );
      const material = new THREE.MeshBasicMaterial({
        color: 0xcccccc,
        transparent: true,
        opacity: 0.5,
      });
      const model = new THREE.Mesh(geometry, material);
      model.userData.isBox = true;

      createPreviewModel(model);
    } else if (placementInfo.type === "default") {
      // 기본 가구: 기존 로직 수행
      if (USE_DEBUG_CUBES) {
        // 디버그 큐브 생성
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        const material = new THREE.MeshBasicMaterial({
          color: 0xcccccc,
          transparent: true,
          opacity: 0.5,
        });
        const model = new THREE.Mesh(geometry, material);
        model.userData.isBox = true;

        createPreviewModel(model);
      } else {
        // GLB 모델 로딩
        if (!loaderRef.current) return;
        const modelPath = `/models/${placementInfo.modelId}.glb`;
        const currentModelId = placementInfo.modelId; // 현재 모델 ID 캡쳐

        console.log("Attempting to load model:", modelPath);
        loaderRef.current.load(
          modelPath,
          (gltf) => {
            // 💡 [수정 3] 로딩 완료 시점에 현재 effect가 유효한지 확인
            // isCurrent가 false이거나, 그 사이에 placementInfo가 다른 모델로 바뀌었다면 무시
            if (!isCurrent || placementInfo.modelId !== currentModelId) {
              console.log("Stale model load skipped:", currentModelId);
              return;
            }

            const model = gltf.scene;

            model.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                // 기존 머터리얼을 복사하여 반투명하게 만듭니다.
                child.material = new THREE.MeshBasicMaterial({
                  color: 0xcccccc,
                  transparent: true,
                  opacity: 0.5,
                });
              }
            });

            createPreviewModel(model);
          },
          undefined,
          (error) => {
            if (!isCurrent) return; // 이미 취소된 상태라면 에러 로깅 불필요
            console.error(`Error loading preview model ${modelPath}:`, error);
          }
        );
      }
    }

    // 💡 [수정 4] Cleanup 함수: 비동기 로딩 중 취소/변경이 발생했을 때 처리
    return () => {
      isCurrent = false;
    };
  }, [
    placementInfo,
    scene,
    isSceneReady,
    floorY,
    ceilingHeight,
    loaderRef.current,
  ]);
  // 마우스 커서 및 Escape 키 이벤트 관리
  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    if (placementInfo) {
      currentMount.style.cursor = "none";
    } else {
      currentMount.style.cursor = "grab";
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && placementInfo) {
        onCancelPlacement();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (currentMount) {
        currentMount.style.cursor = "auto";
      }
    };
  }, [placementInfo, onCancelPlacement, mountRef]);

  // 마우스 이동 및 클릭 이벤트
  useEffect(() => {
    const currentMount = mountRef.current;
    if (
      !currentMount ||
      !scene ||
      !camera ||
      !placementPlane ||
      !placementInfo ||
      !roomBoundaries
    )
      return;

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onPointerMove = (event: PointerEvent) => {
      if (!previewMeshRef.current) return;

      const rect = currentMount.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersectPoint = new THREE.Vector3();

      if (raycaster.ray.intersectPlane(placementPlane, intersectPoint)) {
        const halfSize = previewMeshRef.current.userData.halfSize || {
          x: 0,
          y: 0,
          z: 0,
        };
        const yOffset = previewMeshRef.current.userData.yOffset || 0;

        intersectPoint.x = Math.max(
          roomBoundaries.minX + halfSize.x,
          Math.min(roomBoundaries.maxX - halfSize.x, intersectPoint.x)
        );
        intersectPoint.z = Math.max(
          roomBoundaries.minZ + halfSize.z,
          Math.min(roomBoundaries.maxZ - halfSize.z, intersectPoint.z)
        );

        let targetY = floorY.current + yOffset;
        targetY = Math.min(targetY, ceilingHeight - halfSize.y);

        previewMeshRef.current.position.set(
          intersectPoint.x,
          targetY,
          intersectPoint.z
        );
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (previewMeshRef.current) {
        const position = previewMeshRef.current.position;
        const halfSize = previewMeshRef.current.userData.halfSize || {
          x: 0,
          y: 0,
          z: 0,
        };
        const yOffset = previewMeshRef.current.userData.yOffset || 0;

        const clampedX = Math.max(
          roomBoundaries.minX + halfSize.x,
          Math.min(roomBoundaries.maxX - halfSize.x, position.x)
        );
        const clampedZ = Math.max(
          roomBoundaries.minZ + halfSize.z,
          Math.min(roomBoundaries.maxZ - halfSize.z, position.z)
        );

        let clampedY = floorY.current + yOffset;
        clampedY = Math.min(clampedY, ceilingHeight - halfSize.y);

        onPlaceObject(placementInfo, { x: clampedX, y: clampedY, z: clampedZ });
        onCancelPlacement();
      }
    };

    currentMount.addEventListener("pointermove", onPointerMove);
    currentMount.addEventListener("pointerdown", onPointerDown);

    return () => {
      currentMount.removeEventListener("pointermove", onPointerMove);
      currentMount.removeEventListener("pointerdown", onPointerDown);
    };
  }, [
    scene,
    camera,
    placementPlane,
    placementInfo,
    onPlaceObject,
    onCancelPlacement,
    floorY,
    mountRef,
    roomBoundaries,
    ceilingHeight,
  ]);
};
