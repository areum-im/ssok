"use client";

import { useRef, useEffect } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { SceneObject, ObjectMeshes } from "../types";

const OBJECT_Y_OFFSET = 0.50; // [수정] 객체의 수직 위치를 조절하는 값 (0.50으로 변경)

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
  isSceneReady: boolean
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
        scene.remove(mesh);
        meshesRef.current.delete(id);
      }
    });

    // 2. 추가/수정된 객체 처리
    objects.forEach((obj) => {
      const existingMesh = meshesRef.current.get(obj.id);

      if (existingMesh) {
        // 이미 씬에 객체가 존재하면 위치만 업데이트합니다.
        // (주의: 현재는 드래그 중에 부모 컴포넌트의 상태를 업데이트하지 않으므로, 이 코드는 주로 초기 위치 설정에 사용됩니다.)
        if (obj.position) {
          existingMesh.position.set(
            obj.position.x,
            obj.position.y,
            obj.position.z
          );
        }
      } else {
        // 새로운 객체: 로드하여 씬에 추가 (GLTFLoader 대신 BoxGeometry로 간단한 박스 생성)
        const objectWidth = 1; // 객체의 너비
        const objectDepth = 1; // 객체의 깊이
        const objectHeight = 1; // 객체의 높이

        const objectGeometry = new THREE.BoxGeometry(objectWidth, objectHeight, objectDepth);
        const objectMaterial = new THREE.MeshStandardMaterial({ color: 0x00ff00 }); // 초록색 박스
        const model = new THREE.Mesh(objectGeometry, objectMaterial);

        model.userData.id = obj.id; // 객체 ID 저장
        model.userData.modelId = obj.modelId; // 모델 ID 저장

        // [추가] 객체의 바운딩 박스 크기를 계산하여 userData에 저장
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        console.log("Debug (useObjectManager): Box size:", JSON.stringify(size));
        model.userData.halfSize = { x: size.x / 2, y: size.y / 2, z: size.z / 2 }; // Y halfSize 추가
        console.log("Debug (useObjectManager): Created Object halfSize:", JSON.stringify(model.userData.halfSize));

        // 위치 설정 (기본값 또는 전달된 값)
        if (obj.position) {
          model.position.set(obj.position.x, obj.position.y, obj.position.z);
        } else {
          model.position.set(0, floorY.current + (objectHeight / 2), 0); // 기본 위치 (바닥에 닿도록)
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

  // 선택된 객체가 변경될 때 하이라이트 효과(색상 변경)를 적용합니다.
  useEffect(() => {
    meshesRef.current.forEach((mesh, id) => {
      const isSelected = id === selectedObjectId;
      mesh.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
          // 선택 여부에 따라 색상을 변경합니다.
          child.material.color.set(isSelected ? "#ff0000" : "#aaaaaa");
        }
      });
    });
  }, [selectedObjectId]);

  return meshesRef;
};