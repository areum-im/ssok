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

    // HW 추가: 미리보기 객체 색상 변경 헬퍼 함수
    const setPreviewColor = (model: THREE.Object3D, color: number) => {
      model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          // HW 수정: 모든 머티리얼 타입 지원
          const material = child.material;
          if (material) {
            if (Array.isArray(material)) {
              material.forEach((mat: any) => {
                if (mat.color) mat.color.setHex(color);
              });
            } else if ((material as any).color) {
              (material as any).color.setHex(color);
            }
          }
        }
      });
    };

    // HW 추가: 빨간색 깜빡임 애니메이션
    const flashRedPreview = (model: THREE.Object3D) => {
      setPreviewColor(model, 0xff0000); // 빨간색
      setTimeout(() => {
        setPreviewColor(model, 0xcccccc); // 원래 회색
      }, 300);
    };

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
                // HW 수정: 기존 머터리얼을 복사하여 반투명하게 만듭니다.
                // MeshBasicMaterial로 통일하여 setPreviewColor가 확실히 작동하도록
                const oldMaterial = child.material;
                child.material = new THREE.MeshBasicMaterial({
                  color: 0xcccccc,
                  transparent: true,
                  opacity: 0.5,
                });
                // 메모리 정리
                if (Array.isArray(oldMaterial)) {
                  oldMaterial.forEach((mat) => mat.dispose());
                } else if (oldMaterial) {
                  oldMaterial.dispose();
                }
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

        // 벽 두께 고려 (스냅 계산용)
        const wallInset = 0.05;
        const minX = roomBoundaries.minX + halfSize.x + wallInset;
        const maxX = roomBoundaries.maxX - halfSize.x - wallInset;
        const minZ = roomBoundaries.minZ + halfSize.z + wallInset;
        const maxZ = roomBoundaries.maxZ - halfSize.z - wallInset;

        // 클램핑 제거! 자유로운 드래그
        // (최종 배치 시에만 검증)

        // 모바일 감지
        const isMobile = 'ontouchstart' in window || window.innerWidth < 768;

        // 스냅 범위 축소 (자유로운 드래그 위해)
        const cornerSnapThreshold = isMobile ? 1.5 : 1.2;

        // 4개 모서리 위치
        type Corner = { x: number; z: number };
        const corners: Corner[] = [
          { x: minX, z: minZ },
          { x: maxX, z: minZ },
          { x: minX, z: maxZ },
          { x: maxX, z: maxZ },
        ];

        // 가장 가까운 모서리 찾기
        let minCornerDist = Infinity;
        let nearestCorner: Corner | null = null;

        corners.forEach((corner: Corner) => {
          const dist = Math.sqrt(
            Math.pow(intersectPoint.x - corner.x, 2) +
            Math.pow(intersectPoint.z - corner.z, 2)
          );
          if (dist < cornerSnapThreshold && dist < minCornerDist) {
            minCornerDist = dist;
            nearestCorner = corner;
          }
        });

        // 부드러운 스냅 (끌어당기기, 강제 아님!)
        if (nearestCorner) {
          const corner = nearestCorner as Corner;

          // 거리에 따라 스냅 강도 조절 (가까울수록 강함)
          const distance = minCornerDist;
          const maxDist = cornerSnapThreshold;
          const snapStrength = 1.0 - (distance / maxDist); // 0.0 ~ 1.0

          // 부드럽게 끌어당김 (40% 강도)
          const pullStrength = snapStrength * 0.4;
          intersectPoint.x += (corner.x - intersectPoint.x) * pullStrength;
          intersectPoint.z += (corner.z - intersectPoint.z) * pullStrength;
        }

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
      console.log("🖱️ [usePlacement] onPointerDown 실행됨");

      if (!previewMeshRef.current) {
        console.log("❌ [usePlacement] previewMeshRef.current 없음 - return");
        return;
      }

      console.log("✅ [usePlacement] previewMesh 존재");

      // HW 추가: 실제 클릭 위치 계산
      const rect = currentMount.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const clickPoint = new THREE.Vector3();

      // HW 추가: 클릭 위치가 바닥 평면과 교차하는지 확인
      if (!raycaster.ray.intersectPlane(placementPlane, clickPoint)) {
        console.log("❌ [usePlacement] 바닥 평면과 교차하지 않음 - return");
        return;
      }

      console.log("✅ [usePlacement] 바닥 평면 교차 성공:", {
        clickPoint: { x: clickPoint.x.toFixed(2), z: clickPoint.z.toFixed(2) },
      });

      const halfSize = previewMeshRef.current.userData.halfSize || {
        x: 0,
        y: 0,
        z: 0,
      };

      // HW 추가: 클릭 위치가 방 경계 안에 있는지 체크
      const isInsideRoom =
        clickPoint.x >= roomBoundaries.minX + halfSize.x &&
        clickPoint.x <= roomBoundaries.maxX - halfSize.x &&
        clickPoint.z >= roomBoundaries.minZ + halfSize.z &&
        clickPoint.z <= roomBoundaries.maxZ - halfSize.z;

      // HW 추가: 디버깅 로그 (더 자세하게)
      console.log("📊 [PlacementCheck] 방 경계 체크:", {
        clickPoint: { x: clickPoint.x.toFixed(2), z: clickPoint.z.toFixed(2) },
        roomBoundaries: {
          minX: roomBoundaries.minX.toFixed(2),
          maxX: roomBoundaries.maxX.toFixed(2),
          minZ: roomBoundaries.minZ.toFixed(2),
          maxZ: roomBoundaries.maxZ.toFixed(2),
        },
        halfSize: {
          x: halfSize.x.toFixed(2),
          z: halfSize.z.toFixed(2),
        },
        validRange: {
          minX: (roomBoundaries.minX + halfSize.x).toFixed(2),
          maxX: (roomBoundaries.maxX - halfSize.x).toFixed(2),
          minZ: (roomBoundaries.minZ + halfSize.z).toFixed(2),
          maxZ: (roomBoundaries.maxZ - halfSize.z).toFixed(2),
        },
        isInsideRoom: isInsideRoom,
      });

      // HW 수정: 방 밖 클릭 시 시각적 피드백
      if (!isInsideRoom) {
        console.log("❌ 방 밖 클릭 감지! 객체 생성 차단");
        // flashRedPreview(previewMeshRef.current); // TODO: 빨간색 깜빡임 함수 구현 필요
        // 부모 컴포넌트에 알림 (메시지 흔들림 트리거)
        window.dispatchEvent(new CustomEvent("placementOutsideRoom"));
        return;
      }

      console.log("✅ 방 안 클릭 - 객체 생성 진행");

      const position = previewMeshRef.current.position;
      const yOffset = previewMeshRef.current.userData.yOffset || 0;

      // 벽 두께 고려 - 완화된 제한
      const wallInset = 0.05; // 드래그와 동일하게 완화
      const clampedX = Math.max(
        roomBoundaries.minX + halfSize.x + wallInset,
        Math.min(roomBoundaries.maxX - halfSize.x - wallInset, position.x)
      );
      const clampedZ = Math.max(
        roomBoundaries.minZ + halfSize.z + wallInset,
        Math.min(roomBoundaries.maxZ - halfSize.z - wallInset, position.z)
      );

      let clampedY = floorY.current + yOffset;
      clampedY = Math.min(clampedY, ceilingHeight - halfSize.y);

      onPlaceObject(placementInfo, { x: clampedX, y: clampedY, z: clampedZ });
      onCancelPlacement();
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
