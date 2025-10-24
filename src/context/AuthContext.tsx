// /src/context/AuthContext.tsx

"use client";

import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
} from "react";
// 💡 [수정] @/types에서 백엔드 응답 타입인 UserResponse를 가져와 사용자 상태로 사용합니다.
import { UserResponse } from "@/types";
// 💡 [추가] JWT 토큰 관리 함수를 가져옵니다. (로그아웃 시 토큰 제거)
import { removeAuthToken, getAuthToken } from "@/app/api/authConfig";

// 💡 [추가] 기본 프로필 이미지 URL 정의 (public 폴더 내 경로를 가정)
const DEFAULT_PROFILE_IMAGE_URL = "/images/journey/go.png";

// 1. Context에서 사용할 사용자 정보 타입은 UserResponse를 기반으로 합니다.
type AuthUser = UserResponse;

// 2. Context가 제공할 값들의 타입 정의
interface AuthContextType {
  isAuthenticated: boolean;
  user: AuthUser | null;
  // 💡 [수정] 로그인 함수: email과 role을 받아 상태를 구성합니다.
  login: (email: string, role: AuthUser["role"]) => void;
  logout: () => void;
}

// 3. AuthContext 객체 생성
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 4. AuthProvider 컴포넌트 생성
export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  // [TODO] 초기 마운트 시 토큰 확인 로직 (선택적)
  // 실제 운영 환경에서는 여기에서 토큰 유효성 검사 및 /users/me API를 호출하여
  // 새로고침 시에도 로그인 상태를 유지해야 합니다.
  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      // (현재는 구현 생략: 토큰 유효성 검사 및 사용자 정보 fetch 로직)
      // 토큰이 있다면, 기본적으로 로그인 상태를 true로 유지하되,
      // API 호출을 통해 ID, Name 등의 전체 정보를 가져와야 합니다.
    }
  }, []);

  // 로그인 함수 (LoginForm.tsx에서 API 호출 성공 후 호출됨)
  const login = (email: string, role: AuthUser["role"]) => {
    // 💡 [핵심 수정] profileImageUrl 필드를 DEFAULT_PROFILE_IMAGE_URL로 설정합니다.
    const tempUser: AuthUser = {
      // 실제 ID는 별도의 API 호출(/users/me)이 필요하지만, 여기서는 임시 ID를 사용합니다.
      id: "temp-id-" + Date.now().toString(),
      email: email,
      // 실제 이름도 별도의 API 호출이 필요하지만, 임시 이름을 사용합니다.
      name: "로그인 사용자",
      role: role,
      // ✅ [수정] 기본 프로필 이미지 URL을 강제 할당하여 404 에러를 방지합니다.
      profileImageUrl: DEFAULT_PROFILE_IMAGE_URL,
    };

    setUser(tempUser);
    setIsAuthenticated(true);
  };

  // 로그아웃 함수
  const logout = () => {
    // 💡 [수정] 브라우저에 저장된 JWT 토큰을 삭제합니다.
    removeAuthToken();

    // 상태 초기화
    setUser(null);
    setIsAuthenticated(false);
    alert("로그아웃 되었습니다.");
  };

  const value = { isAuthenticated, user, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 5. useAuth Custom Hook 생성
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
