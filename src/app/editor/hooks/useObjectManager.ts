"use client";

import { useRef, useEffect } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { SceneObject, ObjectMeshes } from "@/types";

/**
 * 씬에 포함된 3D 객체들을 관리(추가, 수정, 삭제, 하이라이트)합니다.
 * @param scene - 3D 장면 객체입니다.
 * @param objects - 씬에 표시될 객체 데이터 배열입니다.
 * @param selectedObjectId - 현재 선택된 객체의 ID입니다.
 * @param floorY - 바닥의 Y축 위치입니다.
 * @param isSceneReady - 씬의 기본 설정(특히 방 모델 로딩)이 완료되었는지 여부입니다.
 * @returns 씬에 추가된 객체 메쉬들을 담고 있는 ref를 반환합니다.
 */
export const useObjectManager = (
  scene: THREE.Scene | null,
  objects: SceneObject[],
  selectedObjectId: number | null,
  floorY: React.RefObject<number>,
  isSceneReady: boolean,
  interactionMode: "simple" | "precision" // [추가]
) => {
  const loaderRef = useRef<GLTFLoader | null>(null);
  const meshesRef = useRef<ObjectMeshes>(new Map());

  // GLTFLoader 인스턴스를 한 번만 생성합니다.
  useEffect(() => {
    if (!loaderRef.current) {
      loaderRef.current = new GLTFLoader();
    }
  }, []);

  // `objects` 배열이 변경될 때 씬의 객체들을 동기화합니다.
  useEffect(() => {
    // 씬과 로더가 준비되지 않았으면 아무 작업도 하지 않습니다.
    if (!scene || !loaderRef.current || !isSceneReady) return;

    const loader = loaderRef.current;
    const currentObjectIds = new Set(objects.map((obj) => obj.id));

    // 1. 제거된 객체 처리: `meshesRef`에는 있지만 `objects` 배열에는 없는 객체를 씬에서 제거합니다.
    meshesRef.current.forEach((mesh, id) => {
      if (!currentObjectIds.has(id)) {
        // [수정] 헬퍼가 있으면 헬퍼도 함께 제거
        if (mesh.userData.helper) {
          scene.remove(mesh.userData.helper);
        }
        scene.remove(mesh);
        meshesRef.current.delete(id);
      }
    });

    // 2. 추가/수정된 객체 처리
    objects.forEach((obj) => {
      const existingMesh = meshesRef.current.get(obj.id);

      if (existingMesh) {
        // 이미 씬에 객체가 존재하면 위치, 회전, 크기를 업데이트합니다.
        if (obj.position) {
          existingMesh.position.set(
            obj.position.x,
            obj.position.y,
            obj.position.z
          );
        }
        if (obj.rotation) {
          existingMesh.rotation.set(
            obj.rotation.x,
            obj.rotation.y,
            obj.rotation.z
          );
        }
        if (obj.scale) {
          existingMesh.scale.set(obj.scale.x, obj.scale.y, obj.scale.z);
        }
        // [수정] 객체 정보가 변경되었으므로 헬퍼도 업데이트합니다.
        if (existingMesh.userData.helper) {
          existingMesh.userData.helper.update();
        }
      } else {
        let objectGeometry;
        let baseSize: THREE.Vector3;
        // [수정] 사용자 정의 가구와 기본 가구를 분기하여 처리
        if (obj.dimensions) {
          // 사용자 정의 가구 (cm -> m 변환)
          const { width, height, depth } = obj.dimensions;
          const w = width / 100;
          const h = height / 100;
          const d = depth / 100;
          objectGeometry = new THREE.BoxGeometry(w, h, d);
          baseSize = new THREE.Vector3(w, h, d);
        } else {
          // 기본 가구 (1x1x1 미터)
          objectGeometry = new THREE.BoxGeometry(1, 1, 1);
          baseSize = new THREE.Vector3(1, 1, 1);
        }

        const objectMaterial = new THREE.MeshStandardMaterial({
          color: "#aaaaaa",
        });
        const model = new THREE.Mesh(objectGeometry, objectMaterial);

        model.userData.id = obj.id;
        model.userData.modelId = obj.modelId;
        model.userData.isCustom = !!obj.dimensions;

        // [완료] 크기 제한 기능을 위해, 객체의 초기 크기(scale 1일 때)를 'baseSize'로 저장합니다.
        // 이 값은 useInteractionManager에서 크기 조절 시 최대/최소 크기를 계산하는 데 사용됩니다.
        model.userData.baseSize = baseSize;

        // [추가] 객체의 바운딩 박스 크기를 계산하여 userData에 저장
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        console.log(
          "Debug (useObjectManager): Box size:",
          JSON.stringify(size)
        );
        model.userData.halfSize = {
          x: size.x / 2,
          y: size.y / 2,
          z: size.z / 2,
        }; // Y halfSize 추가
        console.log(
          "Debug (useObjectManager): Created Object halfSize:",
          JSON.stringify(model.userData.halfSize)
        );

        // 위치 설정 (전달된 값 사용)
        if (obj.position) {
          model.position.set(obj.position.x, obj.position.y, obj.position.z);
        }
        // TODO: 회전 및 스케일 설정

        scene.add(model);
        meshesRef.current.set(obj.id, model);

        // [추가] 객체 선택 시 표시될 헬퍼 (노란색 박스) 생성
        const helper = new THREE.BoxHelper(model, 0xffff00); // 노란색
        helper.visible = false; // 기본적으로 숨김
        scene.add(helper);
        model.userData.helper = helper;
      }
    });
  }, [objects, scene, isSceneReady, floorY]);

  // 선택된 객체가 변경될 때 하이라이트 효과를 적용하고 헬퍼의 가시성을 조절합니다.
  useEffect(() => {
    meshesRef.current.forEach((mesh, id) => {
      const isSelected = id === selectedObjectId;

      // [수정] 정밀 모드에서 선택되었을 때만 박스를 표시합니다.
      if (mesh.userData.helper) {
        mesh.userData.helper.visible = isSelected && interactionMode === 'precision';
      }

      // 재질 색상을 변경하여 선택 상태를 표시합니다.
      mesh.traverse((child) => {
        if (
          child instanceof THREE.Mesh &&
          child.material instanceof THREE.MeshStandardMaterial
        ) {
          child.material.color.set(isSelected ? "#ff0000" : "#aaaaaa");
        }
      });
    });
  }, [selectedObjectId, interactionMode]);

  // [수정] 훅이 meshesRef와 함께 현재 선택된 메쉬(selectedMesh)도 반환하도록 변경합니다.
  const selectedMesh =
    selectedObjectId !== null ? meshesRef.current.get(selectedObjectId) || null : null;

  return { meshesRef, selectedMesh };
};
