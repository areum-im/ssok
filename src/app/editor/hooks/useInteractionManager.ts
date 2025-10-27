"use client";

import { useRef, useEffect } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { ObjectMeshes, SceneObject } from "@/types"; // SceneObject 추가
import { PlacementInfo } from "./useEditorState";

// props에 objects 추가
interface UseInteractionManagerProps {
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  renderer: THREE.WebGLRenderer | null;
  orbitControls: OrbitControls | null;
  placementPlane: THREE.Plane | null;
  floorY: React.RefObject<number>;
  isSceneReady: boolean;
  objects: SceneObject[]; // [추가]
  meshesRef: React.RefObject<ObjectMeshes>;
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
  roomBoundaries: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  } | null;
  ceilingHeight: number;
}

export const useInteractionManager = ({
  scene,
  camera,
  renderer,
  orbitControls,
  placementPlane,
  floorY,
  isSceneReady,
  objects, // [추가]
  meshesRef,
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
  roomBoundaries,
  ceilingHeight,
}: UseInteractionManagerProps) => {
  const dragState = useRef({ isDragging: false, objectId: null as number | null });
  const rotationGuideRef = useRef<THREE.Mesh | null>(null);
  const rotationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isSceneReady || !camera || !renderer || !scene || !canvasRef.current || !orbitControls) return;

    const currentCanvas = canvasRef.current;
    const onObjectUpdateRef = { current: onObjectUpdate };

    if (hoveredObjectId !== null) {
      orbitControls.enableZoom = false;
    } else {
      orbitControls.enableZoom = true;
    }

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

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
          draggedMesh.position.x = intersectPoint.x;
          draggedMesh.position.z = intersectPoint.z;

          // --- 최종 상호작용 로직 ---
          let highestY = floorY.current;
          const draggedBox = new THREE.Box3().setFromObject(draggedMesh);
          let shouldStack = true;

          meshesRef.current.forEach(otherMesh => {
            if (otherMesh.userData.id === draggedMesh.userData.id) return;
            const otherObjectData = objects.find(obj => obj.id === otherMesh.userData.id);
            if (!otherObjectData) return;

            const otherBox = new THREE.Box3().setFromObject(otherMesh);
            
            if (draggedBox.min.x < otherBox.max.x && draggedBox.max.x > otherBox.min.x &&
                draggedBox.min.z < otherBox.max.z && draggedBox.max.z > otherBox.min.z) {
              
              // 규칙 확인: nestable 객체가 surface를 만나면 쌓기 로직 무시
              if (draggedObjectData.nestable && otherObjectData.surface) {
                shouldStack = false;
              }
              
              if (shouldStack) {
                highestY = Math.max(highestY, otherBox.max.y);
              }
            }
          });

          // 정밀 높이 보정
          const offset = highestY - draggedBox.min.y;
          draggedMesh.position.y += offset;
          // --- 최종 상호작용 로직 끝 ---

          if (roomBoundaries) {
            const correctedAabb = new THREE.Box3().setFromObject(draggedMesh);
            if (correctedAabb.min.x < roomBoundaries.minX) draggedMesh.position.x += roomBoundaries.minX - correctedAabb.min.x;
            if (correctedAabb.max.x > roomBoundaries.maxX) draggedMesh.position.x -= correctedAabb.max.x - roomBoundaries.maxX;
            if (correctedAabb.min.z < roomBoundaries.minZ) draggedMesh.position.z += roomBoundaries.minZ - correctedAabb.min.z;
            if (correctedAabb.max.z > roomBoundaries.maxZ) draggedMesh.position.z -= correctedAabb.max.z - roomBoundaries.maxZ;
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
      const intersects = raycaster.intersectObjects(Array.from(meshesRef.current.values()), true);
      if (intersects.length > 0) {
        const topLevelParent = findTopLevelParent(intersects[0].object);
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
        if (!selectedMesh || !roomBoundaries) return;

        event.preventDefault();

        const rotationAmount = Math.PI / 4 * (event.deltaY > 0 ? -1 : 1);

        const dummy = selectedMesh.clone();
        dummy.rotation.y += rotationAmount;
        dummy.updateMatrixWorld();

        const rotatedBox = new THREE.Box3().setFromObject(dummy);

        let dx = 0;
        let dz = 0;

        if (rotatedBox.min.x < roomBoundaries.minX) {
          dx = roomBoundaries.minX - rotatedBox.min.x;
        } else if (rotatedBox.max.x > roomBoundaries.maxX) {
          dx = roomBoundaries.maxX - rotatedBox.max.x;
        }

        if (rotatedBox.min.z < roomBoundaries.minZ) {
          dz = roomBoundaries.minZ - rotatedBox.min.z;
        } else if (rotatedBox.max.z > roomBoundaries.maxZ) {
          dz = roomBoundaries.maxZ - rotatedBox.max.z;
        }

        selectedMesh.rotation.y += rotationAmount;
        selectedMesh.position.x += dx;
        selectedMesh.position.z += dz;

        if (rotationGuideRef.current) {
          rotationGuideRef.current.position.copy(selectedMesh.position);
          rotationGuideRef.current.rotation.y = selectedMesh.rotation.y;
        }

        if (rotationTimeoutRef.current) {
          clearTimeout(rotationTimeoutRef.current);
        }

        rotationTimeoutRef.current = setTimeout(() => {
          onObjectUpdateRef.current(selectedMesh.userData.id, {
            position: selectedMesh.position,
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
    objects, // [추가]
  ]);
};
