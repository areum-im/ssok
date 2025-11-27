// /src/components/Header.tsx

// Context를 사용하려면 클라이언트 컴포넌트여야 합니다.
"use client";

import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext"; // 우리가 만든 useAuth Hook을 가져옵니다.
import React, { memo } from "react"; // React와 memo를 import 합니다.

// 기본 프로필 이미지 URL 정의
const DEFAULT_PROFILE_IMAGE_URL = "/images/journey/go.png";

// memo로 컴포넌트를 감싸서 불필요한 리렌더링을 방지합니다.
const Header = memo(function Header() {
  // 1. useAuth Hook을 호출하여 인증 상태와 함수들을 가져옵니다.
  const { isAuthenticated, user, login, logout } = useAuth();

  // 2. (임시) 테스트를 위한 가상 로그인 함수
  const handleSimulateLogin = () => {
    const mockUser = {
      id: "mock-id-123",
      email: "mock@user.com",
      name: "테스트 사용자",
      role: "USER" as const,
      profileImageUrl: DEFAULT_PROFILE_IMAGE_URL,
    };
    login(mockUser);
  };

  // 실제 사용자 프로필 이미지 URL을 결정하는 변수
  const profileImage = user?.profileImageUrl || DEFAULT_PROFILE_IMAGE_URL;

  // 사용자 role에 따라 마이페이지 경로를 결정하는 변수
  const myPagePath = user?.role === "VENDOR" ? "/partnerMyPage" : "/userMyPage";

  return (
    <header className="bg-[#f5ebe4] backdrop-blur-sm sticky top-0 z-50 border-b border-border-light dark:border-border-dark px-4">
      <nav className="container mx-auto px-6 py-3 flex justify-between items-center">
        {/* 로고 */}
        <div className="flex items-center gap-1">
          <Link href="/main" className="flex items-center gap-1">
            <Image src="/boxmodi.svg" alt="SSoK Logo" width={62} height={62} />
            <span className="text-xl font-bold text-[#212121]">SSoK</span>
          </Link>
        </div>

        {/* 네비게이션 링크 */}
        <div className="hidden md:flex items-center gap-8">
          <Link
            className="text-sm font-medium text-[#5D5753] hover:text-amber-600 transition-colors"
            href="/editor"
          >
            3D 배치도 만들기
          </Link>
          <Link
            className="text-sm font-medium text-[#5D5753] hover:text-amber-600 transition-colors"
            href="/request"
          >
            이사 견적 받기
          </Link>
          <Link
            className="text-sm font-medium text-[#5D5753] hover:text-amber-500 transition-colors"
            href="/partners"
          >
            파트너 업체 보기
          </Link>
          <Link
            className="text-sm font-medium text-[#5D5753] hover:text-amber-600 transition-colors"
            href="/review"
          >
            이용후기
          </Link>
        </div>

        {/* 3. 로그인 상태에 따라 다른 UI를 렌더링 (조건부 렌더링) */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated && user ? (
            // ----------------------------------------------------
            // 💡 [수정 1] 로그인 했을 때 UI (마이페이지 아이콘 + 로그아웃 텍스트)
            // ----------------------------------------------------
            <>
              {/* 프로필 이미지 클릭 시 사용자 유형에 따라 다른 페이지로 이동 */}
              <Link
                href={
                  user?.role === "VENDOR" ? "/partnerMyPage" : "/userMyPage"
                }
                passHref
              >
                <div
                  className="h-10 w-10 rounded-full bg-cover bg-center border-2 border-[#5f00c7] hover:opacity-80 transition-opacity cursor-pointer"
                  style={{ backgroundImage: `url(${profileImage})` }}
                  title={
                    user?.role === "VENDOR"
                      ? "업체 마이페이지로 이동"
                      : "마이페이지로 이동"
                  }
                ></div>
              </Link>

              {/* "Logout" 버튼을 "로그아웃" 아이콘 버튼으로 변경합니다. */}
              <button
                onClick={logout}
                // 다른 네비게이션 링크와 스타일을 통일합니다.
                className="text-sm font-medium text-black hover:text-amber-600 transition-colors"
              >
                <Image src="/exit.svg" alt="로그아웃" width={34} height={34} />
              </button>
            </>
          ) : (
            // ----------------------------------------------------
            // 💡 [수정 2] 로그아웃 했을 때 UI ("로그인 | 회원가입")
            // ----------------------------------------------------
            <>
              {/* "Login" 버튼을 "로그인" 텍스트 링크로 변경합니다. */}
              <Link
                // 다른 네비게이션 링크와 스타일을 통일합니다.
                className="text-sm font-medium text-black hover:text-amber-600 transition-colors"
                href="/login"
              >
                로그인
              </Link>

              {/* " | " 구분자를 추가합니다. */}
              <span className="text-gray-600">|</span>

              {/* "Sign Up" 버튼을 "회원가입" 텍스트 링크로 변경합니다. */}
              <Link
                // 다른 네비게이션 링크와 스타일을 통일합니다.
                className="text-sm font-medium text-gray-300 hover:text-amber-600 transition-colors"
                href="/join"
              >
                회원가입
              </Link>

              <span className="text-gray-600">|</span>

              {/* <Link 
                className="text-sm font-medium text-gray-300 hover:text-amber-500 transition-colors"
                href="/person.svg"
              /> */}

              <button
                onClick={handleSimulateLogin}
                className="px-4 py-2 text-sm font-bold bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
              >
                Simulate Login
              </button>
            </>
            // ----------------------------------------------------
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
