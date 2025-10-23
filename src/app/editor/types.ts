// src/app/editor/types.ts
// 에디터 전반에서 사용되는 공통 타입을 정의합니다.

import * as THREE from 'three';

/** 3D 씬에 배치되는 단일 객체에 대한 인터페이스 */
export interface SceneObject {
  id: number;
  modelId: string;
  position?: { x: number; y: number; z: number };
  rotation?: { x: number; y: number; z: number };
  scale?: { x: number; y: number; z: number };
}

/** 3D 씬에 추가된 메쉬 객체들을 관리하기 위한 맵 타입 */
export type ObjectMeshes = Map<number, THREE.Object3D>;
