// /src/types/index.ts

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
