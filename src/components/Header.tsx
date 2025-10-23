// /src/app/components/Header.tsx

"use client";

import Link from "next/link";
// 💡 [추가] Next.js Image 컴포넌트 사용을 위해 import
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
// 💡 [추가] Next.js Image의 width/height 상수 정의
const DEFAULT_ICON_SIZE = 36;

export default function Header() {
  // 1. useAuth Hook을 호출하여 인증 상태와 함수들을 가져옵니다.
  // 💡 [수정] login은 Header에서 직접 사용하지 않으므로 제거합니다.
  const { isAuthenticated, user, logout } = useAuth();

  // 2. [수정] 임시 로그인 함수 제거: 실제 로그인 플로우를 사용한다고 가정합니다.

  // 💡 AuthContext에서 이미 profileImageUrl을 기본값으로 설정했으므로,
  // user가 존재하면 profileImageSrc는 항상 유효합니다.
  const profileImageSrc = user?.profileImageUrl || "/images/go.png";

  return (
    <header className="bg-surface-dark/80 backdrop-blur-sm sticky top-0 z-50 border-b border-border-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center">
          <Link href="/" className="flex items-center space-x-2">
            {/* ... 로고/제목 ... */}
            <span className="text-xl font-bold text-white">SSOK MoveQuote</span>
          </Link>
          <nav className="hidden md:ml-10 md:flex md:space-x-8">
            <Link
              href="/editor"
              className="text-gray-300 hover:text-white transition-colors"
            >
              3D Editor
            </Link>
            <Link
              href="/mypage"
              className="text-gray-300 hover:text-white transition-colors"
            >
              My Page
            </Link>
            {/* ... 기타 메뉴 ... */}
          </nav>
        </div>

        <div className="flex items-center space-x-4">
          {isAuthenticated && user ? (
            // 3-1. 로그인 했을 때 보여줄 UI
            <>
              {/* 💡 [핵심 추가] 프로필 이미지 아이콘 영역 */}
              <Link
                href="/mypage"
                // w-9, h-9는 36px (DEFAULT_ICON_SIZE)에 해당합니다.
                className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-primary hover:border-ssok-silver transition-colors flex-shrink-0"
              >
                <Image
                  src={profileImageSrc}
                  alt={`${user.name}의 프로필 이미지`}
                  width={DEFAULT_ICON_SIZE}
                  height={DEFAULT_ICON_SIZE}
                  className="object-cover"
                  // AuthContext에서 기본 URL을 보장하지만, 최악의 경우를 대비한 폴백
                  onError={(e) => {
                    // 에러 발생 시 Next.js의 Image 컴포넌트 내부에서 처리되므로,
                    // src를 강제로 변경하는 대신 CSS나 다른 아이콘으로 대체할 수 있으나,
                    // 여기서는 간단하게 기본 이미지를 다시 로드하도록 설정합니다.
                    e.currentTarget.src = "/images/default-profile.png";
                  }}
                />
              </Link>

              <button
                onClick={logout}
                className="px-4 py-2 text-sm font-bold bg-subtle-dark text-white rounded-lg hover:bg-subtle-dark/80 transition-colors"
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
                className="px-4 py-2 text-sm font-bold bg-[#374151] text-white rounded-lg hover:bg-[#4b5563] transition-colors"
                href="/login"
              >
                Login
              </Link>
              {/* [수정] 임시 로그인 버튼 제거 */}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
