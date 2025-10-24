// /src/components/Header.tsx

// Context를 사용하려면 클라이언트 컴포넌트여야 합니다.
"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext"; // 우리가 만든 useAuth Hook을 가져옵니다.
import React, { memo } from "react"; // React와 memo를 import 합니다.

// 💡 [추가] 기본 프로필 이미지 URL 정의 (AuthContext와 동일하게 설정)
const DEFAULT_PROFILE_IMAGE_URL = "/images/go.png";

// memo로 컴포넌트를 감싸서 불필요한 리렌더링을 방지합니다.
const Header = memo(function Header() {
  // 1. useAuth Hook을 호출하여 인증 상태와 함수들을 가져옵니다.
  const { isAuthenticated, user, login, logout } = useAuth();

  // 2. (임시) 테스트를 위한 가상 로그인 함수
  const handleSimulateLogin = () => {
    // 💡 [수정] AuthContext의 login 함수 시그니처 (email, role)에 맞춰 호출합니다.
    const mockUserEmail = "mock@user.com";
    const mockUserRole = "USER"; // 또는 "VENDOR"

    // AuthContext의 login 함수를 호출하여 상태를 변경합니다.
    login(mockUserEmail, mockUserRole);
  };

  // 💡 [추가] 실제 사용자 프로필 이미지 URL을 결정하는 변수
  const profileImage = user?.profileImageUrl || DEFAULT_PROFILE_IMAGE_URL;

  return (
    <header className="bg-surface-dark/80 backdrop-blur-sm sticky top-0 z-50 border-b border-border-dark">
      <nav className="container mx-auto px-6 py-3 flex justify-between items-center">
        {/* 로고 */}
        <div className="flex items-center gap-3">
          <svg
            className="h-8 w-8 text-primary"
            fill="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M12 2L2 7L12 12L22 7L12 2Z M2 17L12 22L22 17L12 12L2 17Z M2 12L12 17L22 12L12 7L2 12Z"></path>
          </svg>
          <Link href="/main" className="text-xl font-bold text-white">
            SSoK
          </Link>
        </div>

        {/* 네비게이션 링크 */}
        <div className="hidden md:flex items-center gap-8">
          <Link
            className="text-sm font-medium text-gray-300 hover:text-primary transition-colors"
            href="/editor"
          >
            3D Space Design
          </Link>
          <Link
            className="text-sm font-medium text-gray-300 hover:text-primary transition-colors"
            href="/request"
          >
            Get Moving Quotes
          </Link>
          <Link
            className="text-sm font-medium text-gray-300 hover:text-primary transition-colors"
            href="/review"
          >
            Reviews
          </Link>
        </div>

        {/* 3. 로그인 상태에 따라 다른 UI를 렌더링 (조건부 렌더링) */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated && user ? (
            // 3-1. 로그인 했을 때 보여줄 UI
            <>
              <span className="text-sm text-white">Welcome, {user.name}!</span>
              {/* 💡 [수정] profileImage 변수를 사용하여 배경 이미지를 설정합니다. */}
              <div
                className="h-10 w-10 rounded-full bg-cover bg-center border-2 border-primary"
                style={{ backgroundImage: `url(${profileImage})` }}
              ></div>
              <button
                onClick={logout}
                className="px-4 py-2 text-sm font-bold bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            // 3-2. 로그아웃 했을 때 보여줄 UI
            <>
              <Link
                className="px-4 py-2 text-sm font-bold bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors"
                href="/join"
              >
                Sign Up
              </Link>
              <Link
                className="px-4 py-2 text-sm font-bold bg-[#374151] text-white rounded-lg hover:bg-[#4B5563] transition-colors"
                href="/login"
              >
                Login
              </Link>
              {/* 임시 로그인 버튼 */}
              <button
                onClick={handleSimulateLogin}
                className="px-4 py-2 text-sm font-bold bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                Simulate Login
              </button>
            </>
          )}
        </div>

        {/* 모바일 메뉴 버튼 (햄버거) */}
        <button className="md:hidden text-white">
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4 6h16M4 12h16m-7 6h7"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
            ></path>
          </svg>
        </button>
      </nav>
    </header>
  );
});

export default Header;
