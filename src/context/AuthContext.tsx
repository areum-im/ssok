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
  login: (user: AuthUser) => void; // login 함수의 매개변수를 AuthUser 객체로 변경
  logout: () => void;
  updateUser: (newUser: AuthUser) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true); 

  useEffect(() => {
    // ⭐ 수정: 자동 로그인 기능 비활성화를 위해 localStorage에서 사용자 정보를 읽는 로직을 주석 처리
    // const storedUserJson = localStorage.getItem(USER_STORAGE_KEY);
    
    // if (storedUserJson) {
    //   try {
    //     const storedUser = JSON.parse(storedUserJson) as AuthUser;
    //     setUser(storedUser);
    //     setIsAuthenticated(true);
    //   } catch (error) {
    //     console.error("Failed to parse user data from localStorage:", error);
    //     removeAuthToken();
    //     localStorage.removeItem(USER_STORAGE_KEY);
    //   }
    // }
    
    setIsLoading(false);
  }, []);

  // 로그인 함수 (수정됨)
  const login = (loggedInUser: AuthUser) => {
    // API 서비스에서 가져온 완전한 사용자 객체를 상태와 로컬 스토리지에 저장
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(loggedInUser));
    setUser(loggedInUser);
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
      setUser(currentUser => {
        const updatedUser = {
          ...currentUser,
          ...newUser,
          // 백엔드에서 온 새로운 유저 정보에 프로필 이미지가 없다면, 기존 상태의 이미지 URL을 유지합니다.
          profileImageUrl: newUser.profileImageUrl || currentUser?.profileImageUrl,
        };
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
        return updatedUser as AuthUser;
      });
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