// /src/types/index.ts
import * as THREE from "three";

// ===========================================
// 1. 인증/사용자 관련 DTO (백엔드와 통신)
// ===========================================

/** [요청] POST /users/login */
export interface UserLoginRequest {
  email: string;
  password: string;
}

/** [요청] POST /users/signup */
export interface UserSignUpRequest {
  email: string;
  password: string;
  name: string;
  role: "USER" | "VENDOR";
  profileImageUrl?: string | null;

  // VENDOR 전용 필드 (선택적)
  companyName?: string | null;
  businessRegistrationNumber?: string | null;
  businessLicenseUrl?: string | null;
  serviceAreas?: string | null;
}

/** [응답] POST /users/login */
export interface UserLoginResponse {
  token: string;
  email: string;
  role: "USER" | "VENDOR";
}

/** [응답] POST /users/signup 또는 사용자 정보 */
export interface UserResponse {
  id: string;
  email: string;
  name: string;
  role: "USER" | "VENDOR";
  profileImageUrl?: string | null;
  // ... 기타 사용자 정보 필드
}

// ===========================================
// 2. 프론트엔드 Context/상태 타입
// ===========================================

/** AuthContext에서 관리할 사용자 상태 */
export interface AuthState {
  user: UserResponse | null;
  isAuthenticated: boolean;
}

// ===========================================
// 3. 레이아웃 및 3D 씬 관련 타입 (SceneObject의 위치 이동 및 ObjectMeshes 추가)
// ===========================================

export type ObjectMeshes = Map<number, THREE.Object3D>;
/**
 * 3D 씬에 배치된 개체의 속성 (Three.js Mesh 정보)
 */
export interface SceneObject {
  id: number;
  modelId: string;
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  scale: { x: number; y: number; z: number };
  stackable?: boolean; // [추가]
  surface?: boolean;   // [추가]
  nestable?: boolean;  // [추가]
  dimensions?: {
    width: number;
    depth: number;
    height: number;
  };
}

/** [요청] POST /api/v1/layouts - 레이아웃 저장 요청 */
export interface LayoutSaveRequest {
  /** 레이아웃 이름 (필수) */
  name: string;
  /** 3D 씬의 전체 JSON 데이터 (필수) */
  layoutData: string;
  /** 사용자의 메모/설명 (선택 사항) */
  description?: string | null;
}

/** [응답] GET/POST /api/v1/layouts - 레이아웃 조회/저장 응답 */
export interface LayoutResponse {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  layoutData: string;
  /** 백엔드의 LocalDateTime -> ISO Date String */
  createdAt: string;
  /** 백엔드의 LocalDateTime -> ISO Date String */
  updatedAt: string;
}
