"use client";

import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
} from "react";
// 가정된 타입 및 유틸리티
import { UserResponse } from "@/types";
import { removeAuthToken, getAuthToken } from "@/app/api/authConfig";

const DEFAULT_PROFILE_IMAGE_URL = "/images/journey/go.png";
// ⭐ 추가: LocalStorage 키 정의
const USER_STORAGE_KEY = 'ssok_auth_user'; 

type AuthUser = UserResponse;

// ⭐ 수정: isLoading을 Context 타입에 추가
interface AuthContextType {
  isAuthenticated: boolean;
  user: AuthUser | null;
  isLoading: boolean; 
  login: (email: string, role: AuthUser["role"]) => void;
  logout: () => void;
  updateUser: (newUser: AuthUser) => void; // ⭐ 추가
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  // ⭐ 추가: 초기값은 true로 설정
  const [isLoading, setIsLoading] = useState(true); 

  // ⭐ 핵심 수정/추가: 마운트 시 LocalStorage에서 상태 복원
  useEffect(() => {
    const storedUserJson = localStorage.getItem(USER_STORAGE_KEY);
    
    if (storedUserJson) {
      try {
        const storedUser = JSON.parse(storedUserJson) as AuthUser;
        setUser(storedUser);
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Failed to parse user data from localStorage:", error);
        removeAuthToken();
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    }
    
    // ⭐ 중요: 상태 복원 시도 완료 후, 로딩 상태 해제
    setIsLoading(false);
  }, []);

  // 로그인 함수
  const login = (email: string, role: AuthUser["role"]) => {
    const tempUser: AuthUser = {
      id: "temp-id-" + Date.now().toString(),
      email: email,
      name: "로그인 사용자",
      role: role,
      profileImageUrl: DEFAULT_PROFILE_IMAGE_URL,
    };

    // ⭐ 추가: LocalStorage에 사용자 정보 저장
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(tempUser));

    setUser(tempUser);
    setIsAuthenticated(true);
  };

    // 로그아웃 함수
    const logout = () => {
      removeAuthToken();
      // ⭐ 추가: LocalStorage에서 사용자 정보 제거
      localStorage.removeItem(USER_STORAGE_KEY); 
  
      setUser(null);
      setIsAuthenticated(false);
      alert("로그아웃 되었습니다.");
    };
  
    // ⭐ 추가: 사용자 정보 업데이트 함수
    const updateUser = (newUser: AuthUser) => {
      // 현재 사용자 정보와 새로운 정보를 병합
      const updatedUser = { ...user, ...newUser };
      setUser(updatedUser as AuthUser);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
    };
  
    // ⭐ 수정: value에 isLoading과 updateUser를 추가
    const value = { isAuthenticated, user, login, logout, isLoading, updateUser };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}