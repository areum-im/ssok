"use client";

import { useRef, useEffect } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { ObjectMeshes, SceneObject } from "@/types";
import { PlacementInfo } from "./useEditorState";

// ... (interface UseInteractionManagerProps remains the same)
interface UseInteractionManagerProps {
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    renderer: THREE.WebGLRenderer | null;
    orbitControls: OrbitControls | null;
    placementPlane: THREE.Plane | null;
    floorY: React.RefObject<number>;
    floorMesh: React.RefObject<THREE.Mesh | null>;
    isSceneReady: boolean;
    objects: SceneObject[];
    meshesRef: React.RefObject<ObjectMeshes>;
    wallMeshes: THREE.Mesh[];
    placementInfo: PlacementInfo;
    selectedObjectId: number | null;
    selectedMesh: THREE.Object3D | null;
    hoveredObjectId: number | null;
    onSelectObject: (id: number | null) => void;
    setHoveredObjectId: (id: number | null) => void;
    onObjectUpdate: (
      id: number,
      newProps: Partial<{
        position: THREE.Vector3;
        rotation: THREE.Euler;
        scale: THREE.Vector3;
      }>
    ) => void;
    onDragStart: () => void;
    onDragEnd: () => void;
    mountRef: React.RefObject<HTMLDivElement | null>;
    canvasRef: React.RefObject<HTMLCanvasElement | null>;
    ceilingHeight: number;
  }

export const useInteractionManager = ({
  scene,
  camera,
  renderer,
  orbitControls,
  placementPlane,
  floorY,
  floorMesh,
  isSceneReady,
  objects,
  meshesRef,
  wallMeshes,
  placementInfo,
  selectedObjectId,
  selectedMesh,
  hoveredObjectId,
  onSelectObject,
  setHoveredObjectId,
  onObjectUpdate,
  onDragStart,
  onDragEnd,
  mountRef,
  canvasRef,
  ceilingHeight,
}: UseInteractionManagerProps) => {
  const dragState = useRef({
    isDragging: false,
    objectId: null as number | null,
  });
  const rotationGuideRef = useRef<THREE.Mesh | null>(null);
  const rotationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());

  const checkCollision = (targetMesh: THREE.Object3D): THREE.Box3 | null => {
    if (!targetMesh || wallMeshes.length === 0) return null;
    const targetBox = new THREE.Box3().setFromObject(targetMesh);
    for (const wallMesh of wallMeshes) {
      const wallBox = new THREE.Box3().setFromObject(wallMesh);
      if (targetBox.intersectsBox(wallBox)) {
        return wallBox;
      }
    }
    return null;
  };

  // HW 추가: 안전한 위치 계산 (벽 통과 방지)
  const getSafePosition = (
    from: THREE.Vector3,
    to: THREE.Vector3,
    targetMesh: THREE.Object3D
  ): THREE.Vector3 => {
    if (wallMeshes.length === 0) return to.clone();

    const direction = new THREE.Vector3().subVectors(to, from);
    const distance = direction.length();

    if (distance < 0.0001) return from.clone(); // 거의 같은 위치면 이동 안 함

    direction.normalize();
    const raycaster = new THREE.Raycaster(from, direction, 0, distance);

    // 벽과의 교차점 체크
    const intersects = raycaster.intersectObjects(wallMeshes, true);

    if (intersects.length > 0) {
      // 벽과 교차하면 벽 바로 앞까지만 이동 (안전 마진 0.15 추가)
      const safeDistance = Math.max(0, intersects[0].distance - 0.15);
      return from.clone().add(direction.multiplyScalar(safeDistance));
    }

    // 교차 없으면 목표 위치 반환
    return to.clone();
  };

  useEffect(() => {
    if (!isSceneReady || !camera || !renderer || !scene || !canvasRef.current || !orbitControls) return;

    const currentCanvas = canvasRef.current;
    const onObjectUpdateRef = { current: onObjectUpdate };

    const shouldEnableZoom = hoveredObjectId === null;
    if (orbitControls.enableZoom !== shouldEnableZoom) {
      orbitControls.enableZoom = shouldEnableZoom;
    }

    const raycaster = raycasterRef.current;
    const mouse = mouseRef.current;

    if (!rotationGuideRef.current) {
      const geometry = new THREE.RingGeometry(0.8, 1, 32);
      const material = new THREE.MeshBasicMaterial({ color: 0xffff00, side: THREE.DoubleSide, transparent: true, opacity: 0.5 });
      const guide = new THREE.Mesh(geometry, material);
      guide.rotation.x = -Math.PI / 2;
      guide.visible = false;
      scene.add(guide);
      rotationGuideRef.current = guide;
    }

    const findTopLevelParent = (object: THREE.Object3D): THREE.Object3D | null => {
      let current = object;
      while (current.parent && current.parent.type !== "Scene") {
        current = current.parent;
      }
      return current.userData.id ? current : null;
    };
    
    const handleHoverMove = (event: PointerEvent) => {
      if (dragState.current.isDragging) return;
      const rect = currentCanvas.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(Array.from(meshesRef.current.values()), true);
      if (intersects.length > 0) {
        const topLevelParent = findTopLevelParent(intersects[0].object);
        setHoveredObjectId(topLevelParent?.userData.id || null);
      } else {
        setHoveredObjectId(null);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      handleHoverMove(event);
      if (!dragState.current.isDragging) return;
      const rect = currentCanvas.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersectPoint = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(placementPlane!, intersectPoint)) {
        const draggedMesh = meshesRef.current.get(dragState.current.objectId!);
        const draggedObjectData = objects.find(obj => obj.id === dragState.current.objectId);
        if (draggedMesh && draggedObjectData) {

          const previousPosition = draggedMesh.position.clone();

          // HW 수정: 안전한 위치 계산 (벽 통과 방지)
          const targetPosition = new THREE.Vector3(intersectPoint.x, draggedMesh.position.y, intersectPoint.z);
          const safePosition = getSafePosition(
            new THREE.Vector3(previousPosition.x, 0, previousPosition.z),
            new THREE.Vector3(targetPosition.x, 0, targetPosition.z),
            draggedMesh
          );

          draggedMesh.position.x = safePosition.x;
          draggedMesh.position.z = safePosition.z;

          let highestY = floorY.current;
          const draggedBox = new THREE.Box3().setFromObject(draggedMesh);
          let shouldStack = true;

          meshesRef.current.forEach(otherMesh => {
            if (otherMesh.userData.id === draggedMesh.userData.id) return;
            const otherObjectData = objects.find(obj => obj.id === otherMesh.userData.id);
            if (!otherObjectData) return;
            const otherBox = new THREE.Box3().setFromObject(otherMesh);
            if (draggedBox.intersectsBox(otherBox)) {
              if (draggedObjectData.nestable && otherObjectData.surface) {
                shouldStack = false;
              }
              if (shouldStack) {
                highestY = Math.max(highestY, otherBox.max.y);
              }
            }
          });

          const Z_FIGHTING_OFFSET = 0.0001;
          const offset = highestY - new THREE.Box3().setFromObject(draggedMesh).min.y + Z_FIGHTING_OFFSET;
          draggedMesh.position.y += offset;

          // HW 수정: 최종 안전 체크 (백업 안전장치)
          // getSafePosition이 대부분 막지만, 혹시 모를 경우를 대비한 이중 체크
          const wallBox = checkCollision(draggedMesh);
          if (wallBox) {
            // 충돌 발견 시 이전 위치로 즉시 복구
            draggedMesh.position.x = previousPosition.x;
            draggedMesh.position.z = previousPosition.z;
          }
          
          if (draggedMesh.userData.helper) {
            draggedMesh.userData.helper.update();
          }
        }
      }
    };

    const handlePointerUp = () => {
      if (dragState.current.isDragging) {
        onDragEnd();
        const draggedMesh = meshesRef.current.get(dragState.current.objectId!);
        if (draggedMesh && onObjectUpdateRef.current) {
          onObjectUpdateRef.current(draggedMesh.userData.id, {
            position: draggedMesh.position,
            rotation: draggedMesh.rotation,
            scale: draggedMesh.scale,
          });
        }
        if (orbitControls) orbitControls.enabled = true;
        dragState.current.isDragging = false;
        dragState.current.objectId = null;
      }
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (placementInfo) return;
      const rect = currentCanvas.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      
      const allClickable = [...Array.from(meshesRef.current.values())];
      if (floorMesh.current) {
        allClickable.push(floorMesh.current);
      }
      const intersects = raycaster.intersectObjects(allClickable, true);

      if (intersects.length > 0) {
        const firstHit = intersects[0].object;
        
        if (floorMesh.current && (firstHit === floorMesh.current || floorMesh.current.children.includes(firstHit))) {
          onSelectObject(null);
          return;
        }

        const topLevelParent = findTopLevelParent(firstHit);
        if (topLevelParent?.userData.id) {
          onSelectObject(topLevelParent.userData.id);
          if (orbitControls) orbitControls.enabled = false;
          onDragStart();
          dragState.current.isDragging = true;
          dragState.current.objectId = topLevelParent.userData.id;
          window.addEventListener("pointermove", handlePointerMove);
          window.addEventListener("pointerup", handlePointerUp);
        }
      } else {
        onSelectObject(null);
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (selectedObjectId !== null && selectedObjectId === hoveredObjectId) {
        const selectedMesh = meshesRef.current.get(selectedObjectId);
        if (!selectedMesh) return;

        event.preventDefault();

        const originalRotationY = selectedMesh.rotation.y;
        const rotationAmount = Math.PI / 4 * (event.deltaY > 0 ? -1 : 1);
        selectedMesh.rotation.y += rotationAmount;

        if (checkCollision(selectedMesh)) {
          selectedMesh.rotation.y = originalRotationY;
          return;
        }

        if (rotationGuideRef.current) {
          rotationGuideRef.current.position.copy(selectedMesh.position);
          rotationGuideRef.current.rotation.y = selectedMesh.rotation.y;
        }
        if (selectedMesh.userData.helper) {
          selectedMesh.userData.helper.update();
        }

        if (rotationTimeoutRef.current) {
          clearTimeout(rotationTimeoutRef.current);
        }

        rotationTimeoutRef.current = setTimeout(() => {
          onObjectUpdateRef.current(selectedMesh.userData.id, {
            rotation: selectedMesh.rotation,
          });
        }, 150);
      }
    };

    currentCanvas.addEventListener("pointerdown", handlePointerDown);
    currentCanvas.addEventListener('wheel', handleWheel);
    currentCanvas.addEventListener('pointermove', handleHoverMove);

    if (rotationGuideRef.current) rotationGuideRef.current.visible = false;

    if (selectedMesh && rotationGuideRef.current) {
      rotationGuideRef.current.position.copy(selectedMesh.position);
      rotationGuideRef.current.rotation.y = selectedMesh.rotation.y;
      rotationGuideRef.current.visible = true;
    }

    return () => {
      currentCanvas.removeEventListener("pointerdown", handlePointerDown);
      currentCanvas.removeEventListener('wheel', handleWheel);
      currentCanvas.removeEventListener('pointermove', handleHoverMove);
      if (!dragState.current.isDragging) {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
      }
      if(orbitControls) orbitControls.enableZoom = true;
    };
  }, [
    isSceneReady, camera, renderer, scene, canvasRef, orbitControls,
    placementPlane, meshesRef, selectedMesh, hoveredObjectId,
    onObjectUpdate, onSelectObject, setHoveredObjectId, placementInfo, onDragStart, onDragEnd,
    objects, wallMeshes, floorMesh,
  ]);
};
