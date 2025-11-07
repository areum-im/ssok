"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SceneObject, ObjectMeshes } from "@/types";
import { useModelLoader } from "./useModelLoader";

export const useObjectManager = (
  scene: THREE.Scene | null,
  objects: SceneObject[],
  selectedObjectId: number | null,
  hoveredObjectId: number | null,
  isDragging: boolean,
  isSceneReady: boolean
) => {
  const { getModel } = useModelLoader();
  const meshesRef = useRef<ObjectMeshes>(new Map());

  useEffect(() => {
    if (!scene || !isSceneReady) return;

    const currentObjectIds = new Set(objects.map((obj) => obj.id));

    meshesRef.current.forEach((mesh, id) => {
      if (!currentObjectIds.has(id)) {
        scene.remove(mesh);

        // Three.js 메모리 정리
        mesh.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry?.dispose();
            if (Array.isArray(child.material)) {
              child.material.forEach(m => m.dispose());
            } else {
              child.material?.dispose();
            }
          }
        });

        // Helper도 정리
        if (mesh.userData.helper) {
          scene.remove(mesh.userData.helper);
          mesh.userData.helper.dispose();
        }

        meshesRef.current.delete(id);
      }
    });

    objects.forEach((obj) => {
      const existingMesh = meshesRef.current.get(obj.id);

      if (existingMesh) {
        if (obj.position) existingMesh.position.set(obj.position.x, obj.position.y, obj.position.z);
        if (obj.rotation) existingMesh.rotation.set(obj.rotation.x, obj.rotation.y, obj.rotation.z);
        if (obj.scale) existingMesh.scale.set(obj.scale.x, obj.scale.y, obj.scale.z);
        if (existingMesh.userData.helper) {
          existingMesh.userData.helper.update();
        }
      } else {
        getModel(obj.modelId)
          .then(normalizedModel => {
            if (!scene || !objects.some(o => o.id === obj.id)) return;

            const model = normalizedModel.scene.clone();
            model.userData.id = obj.id;
            model.userData.modelId = obj.modelId;
            model.userData.baseSize = normalizedModel.baseSize;

            if (obj.position) model.position.set(obj.position.x, obj.position.y, obj.position.z);
            if (obj.rotation) model.rotation.set(obj.rotation.x, obj.rotation.y, obj.rotation.z);
            if (obj.scale) {
              // scale을 기존 모델 scale의 승수로 적용
              model.scale.set(
                model.scale.x * obj.scale.x,
                model.scale.y * obj.scale.y,
                model.scale.z * obj.scale.z
              );
            }

            scene.add(model);
            meshesRef.current.set(obj.id, model);

            // [핵심 수정] BoxHelper 생성 로직 복원
            const helper = new THREE.BoxHelper(model, 0xffff00);
            helper.visible = false;
            scene.add(helper);
            model.userData.helper = helper;
          })
          .catch(error => {
            console.error(`'${obj.modelId}' 모델 로딩 실패:`, error);
            const fallbackGeo = new THREE.BoxGeometry(1, 1, 1);
            const fallbackMat = new THREE.MeshStandardMaterial({ color: "red" });
            const fallbackModel = new THREE.Mesh(fallbackGeo, fallbackMat);
            fallbackModel.userData.id = obj.id;
            if (obj.position) fallbackModel.position.set(obj.position.x, obj.position.y, obj.position.z);
            scene.add(fallbackModel);
            meshesRef.current.set(obj.id, fallbackModel);
          });
      }
    });
  }, [objects, scene, isSceneReady, getModel]);

  useEffect(() => {
    meshesRef.current.forEach((mesh, id) => {
      const isSelected = id === selectedObjectId;
      const isHovered = id === hoveredObjectId;

      // [핵심 수정] BoxHelper 가시성 제어
      if (mesh.userData.helper) {
        mesh.userData.helper.visible = isSelected;
      }

      mesh.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
          if (isSelected) {
            // 선택 시 노란색 칠하지 않고 BoxHelper만 보이도록
            child.material.emissive.set(0x000000);
            child.material.emissiveIntensity = 0;
          } else if (isHovered && !isDragging) {
            child.material.emissive.set(0xffffff);
            child.material.emissiveIntensity = 0.5;
          } else {
            child.material.emissive.set(0x000000);
            child.material.emissiveIntensity = 0;
          }
        }
      });
    });
  }, [selectedObjectId, hoveredObjectId, isDragging]);

  const selectedMesh =
    selectedObjectId !== null ? meshesRef.current.get(selectedObjectId) || null : null;

  return { meshesRef, selectedMesh };
};