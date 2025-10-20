// 인증 상태 관리를 위한 모든 로직을 담고 있는 파일입니다.
'use client';

import React, { createContext, useState, useContext, ReactNode } from 'react';

// 1. 가상 사용자 정보 타입 정의
interface User {
  name: string;
  email: string;
  profileImageUrl: string;
}

// 2. Context가 제공할 값들의 타입 정의
interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
}

// 3. AuthContext 객체 생성
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 4. AuthProvider 컴포넌트 생성
export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  // 로그인 함수
  const login = (userData: User) => {
    // [백엔드 연동] TODO: 실제 로그인 API 호출
    // ------------------------------------------------------------------
    // 1. 사용자가 입력한 email, password를 백엔드 API에 전송합니다.
    //    (예: POST /api/auth/login)
    // 2. 성공적으로 로그인되면, 백엔드에서 사용자 정보(userData)와
    //    인증 토큰(JWT 등)을 반환받습니다.
    // 3. 받은 인증 토큰은 브라우저의 안전한 곳(예: HttpOnly 쿠키)에 저장합니다.
    // 4. API로부터 받은 사용자 정보로 아래의 상태를 업데이트합니다.
    // ------------------------------------------------------------------

    // 현재는 가상으로 전달받은 사용자 정보로 상태를 업데이트합니다.
    setUser(userData);
    setIsAuthenticated(true);
  };

  // 로그아웃 함수
  const logout = () => {
    // [백엔드 연동] TODO: 실제 로그아웃 API 호출
    // ------------------------------------------------------------------
    // 1. 백엔드에 로그아웃 요청을 보냅니다. (예: POST /api/auth/logout)
    //    (서버에 저장된 세션/토큰을 무효화하기 위함)
    // 2. 브라우저에 저장된 인증 토큰을 삭제합니다.
    // ------------------------------------------------------------------

    // 현재는 가상으로 상태만 초기화합니다.
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = { isAuthenticated, user, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 5. useAuth Custom Hook 생성
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}