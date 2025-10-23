// src/app/editor/types.ts
// 에디터 전반에서 사용되는 공통 타입을 정의합니다.

import * as THREE from 'three';

/** 3D 씬에 배치되는 단일 객체에 대한 인터페이스 */
export interface SceneObject {
  id: number;
  modelId: string;
  position: { x: number; y: number; z: number }; // [수정] 필수 속성으로 변경
  rotation?: { x: number; y: number; z: number };
  scale?: { x: number; y: number; z: number };
  dimensions?: { width: number; depth: number; height: number; }; // [추가] 사용자 정의 가구 크기
}

/** 3D 씬에 추가된 메쉬 객체들을 관리하기 위한 맵 타입 */
export type ObjectMeshes = Map<number, THREE.Object3D>;
