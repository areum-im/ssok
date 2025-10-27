// src/app/editor/hooks/useModelLoader.ts
"use client";

import { useRef, useCallback } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// 로드 완료된 모델의 정규화된 정보
export interface NormalizedModel {
  scene: THREE.Group; // 정규화된 3D 모델 씬
  baseSize: THREE.Vector3; // 정규화 후의 기본 크기
}

// 모델 로딩 및 캐싱을 관리하는 훅
export const useModelLoader = () => {
  const loaderRef = useRef(new GLTFLoader());
  // 한 번 로드하고 정규화한 모델은 메모리에 저장하여 재사용 (캐시)
  const modelCacheRef = useRef<Map<string, Promise<NormalizedModel>>>(new Map());

  /**
   * 모델을 로드하고 정규화(크기 및 위치 보정)하는 내부 함수
   * @param url - 로드할 모델 파일의 경로
   */
  const loadAndNormalizeModel = (url: string): Promise<NormalizedModel> => {
    return new Promise((resolve, reject) => {
      loaderRef.current.load(
        url,
        (gltf) => {
          const model = gltf.scene;

          // 1. 모델의 경계 박스(AABB)를 계산하여 크기와 중심점을 구함
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());

          // 2. 크기 정규화: 모델의 가장 긴 축을 1미터(1 unit)로 맞춤
          const maxDim = Math.max(size.x, size.y, size.z);
          // 크기가 0인 경우 스케일링 방지
          const scaleFactor = maxDim > 0 ? 1 / maxDim : 1;
          model.scale.set(scaleFactor, scaleFactor, scaleFactor);

          // 3. 위치 정규화: 모델의 피봇(원점)을 바닥의 중앙으로 재설정
          // 스케일이 적용된 후의 경계 박스를 다시 계산
          const scaledBox = new THREE.Box3().setFromObject(model);
          const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
          const scaledSize = scaledBox.getSize(new THREE.Vector3());

          // 모델의 현재 지오메트리 중심을 월드 원점(0,0,0)으로 이동시킨 후,
          // 모델의 가장 낮은 지점이 y=0이 되도록 y 위치를 조정
          model.position.x -= scaledCenter.x;
          model.position.y -= scaledBox.min.y;
          model.position.z -= scaledCenter.z;

          // 정규화된 모델 정보 반환
          resolve({
            scene: model,
            baseSize: scaledSize,
          });
        },
        undefined, // onProgress 콜백 (현재 사용 안 함)
        (error) => {
          console.error(`'${url}' 모델 로딩 실패:`, error);
          reject(error);
        }
      );
    });
  };

  /**
   * 지정된 modelId에 해당하는 모델을 가져옵니다.
   * 캐시에 모델이 있으면 즉시 반환하고, 없으면 새로 로드하고 캐시에 저장합니다.
   * @param modelId - 가져올 모델의 ID (예: 'bed', 'chair')
   */
  const getModel = useCallback((modelId: string): Promise<NormalizedModel> => {
    const cache = modelCacheRef.current;
    const modelPath = `/models/${modelId}.glb`;

    // 캐시에 이미 로딩 요청이 있는지 확인
    if (!cache.has(modelPath)) {
      // 없다면 새로 로드하고, 그 Promise를 캐시에 저장
      const promise = loadAndNormalizeModel(modelPath);
      cache.set(modelPath, promise);
    }

    // 캐시에 저장된 Promise를 반환
    return cache.get(modelPath)!;
  }, []);

  return { getModel };
};
