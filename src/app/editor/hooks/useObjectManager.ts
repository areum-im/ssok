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
        const modelPath = `/models/${obj.modelId}.glb`;
        loader.load(
          modelPath,
          (gltf) => {
            const model = gltf.scene;

            // 모델의 원래 중심을 계산하고 모델의 피봇을 바닥 중앙으로 재설정
            const box = new THREE.Box3().setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());

            // 크기 정규화 (가장 긴 축을 1미터로 맞춤)
            const maxDim = Math.max(size.x, size.y, size.z);
            const scaleFactor = 1 / maxDim;
            model.scale.set(scaleFactor, scaleFactor, scaleFactor);

            // 재조정된 박스 기준으로 다시 계산
            const scaledBox = new THREE.Box3().setFromObject(model);
            const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
            const scaledSize = scaledBox.getSize(new THREE.Vector3());

            model.position.x -= scaledCenter.x;
            model.position.y -= scaledCenter.y;
            model.position.y += scaledSize.y / 2;
            model.position.z -= scaledCenter.z;

            // 사용자가 지정한 위치/회전/크기 적용
            if (obj.position) model.position.add(new THREE.Vector3(obj.position.x, obj.position.y, obj.position.z));
            if (obj.rotation) model.rotation.set(obj.rotation.x, obj.rotation.y, obj.rotation.z);
            // obj.scale은 사용자 조작 후의 값이므로 초기 로드 시에는 적용하지 않음

            // 상호작용에 필요한 메타데이터 저장
            model.userData.id = obj.id;
            model.userData.modelId = obj.modelId;

            // 최종 박스를 다시 계산하여 클램핑에 사용될 크기 정보 저장
            const finalBox = new THREE.Box3().setFromObject(model);
            const baseSize = finalBox.getSize(new THREE.Vector3());
            model.userData.baseSize = baseSize;
            model.userData.halfSize = baseSize.clone().multiplyScalar(0.5);

            // 씬과 참조에 추가
            scene.add(model);
            meshesRef.current.set(obj.id, model);

            // 헬퍼 생성 및 추가
            const helper = new THREE.BoxHelper(model, 0xffff00);
            helper.visible = (selectedObjectId === obj.id && interactionMode === 'precision');
            scene.add(helper);
            model.userData.helper = helper;
          },
          undefined,
          (error) => {
            console.error(`'${modelPath}' 모델을 불러오는 데 실패했습니다:`, error);
            // 로드 실패 시 대체용 박스 생성
            const fallbackGeometry = new THREE.BoxGeometry(1, 1, 1);
            const fallbackMaterial = new THREE.MeshStandardMaterial({ color: "red" });
            const fallbackModel = new THREE.Mesh(fallbackGeometry, fallbackMaterial);
            fallbackModel.userData.id = obj.id;
            if (obj.position) fallbackModel.position.set(obj.position.x, obj.position.y, obj.position.z);
            scene.add(fallbackModel);
            meshesRef.current.set(obj.id, fallbackModel);
          }
        );
      }
    });
  }, [objects, scene, isSceneReady, floorY, interactionMode, selectedObjectId]); // 의존성 배열 업데이트

  // 선택된 객체가 변경될 때 하이라이트 효과를 적용하고 헬퍼의 가시성을 조절합니다.
  useEffect(() => {
    meshesRef.current.forEach((mesh, id) => {
      const isSelected = id === selectedObjectId;

      // [수정] 정밀 모드에서 선택되었을 때만 박스를 표시합니다.
      if (mesh.userData.helper) {
        mesh.userData.helper.visible = isSelected && interactionMode === 'precision';
      }

      // [수정] 재질 색상을 덮어쓰는 대신 emissive 속성으로 하이라이트
      mesh.traverse((child) => {
        if (
          child instanceof THREE.Mesh &&
          child.material instanceof THREE.MeshStandardMaterial
        ) {
          child.material.emissive.set(isSelected ? 0xffff00 : 0x000000);
        }
      });
    });
  }, [selectedObjectId, interactionMode]);

  // [수정] 훅이 meshesRef와 함께 현재 선택된 메쉬(selectedMesh)도 반환하도록 변경합니다.
  const selectedMesh =
    selectedObjectId !== null ? meshesRef.current.get(selectedObjectId) || null : null;

  return { meshesRef, selectedMesh };
};
