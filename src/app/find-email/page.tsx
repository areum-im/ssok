// src/app/find-email/page.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function FindEmailPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [foundEmail, setFoundEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      // [백엔드 연동] TODO: 아이디 찾기 API 호출
      // const response = await findEmailByNameAndPhone(name, phone);
      
      // 임시: 2초 후 성공 처리
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 임시 데이터
      const mockEmail = "user@example.com";
      setFoundEmail(mockEmail);
      setIsSubmitted(true);
    } catch (error: any) {
      alert(error.message || "아이디 찾기에 실패했습니다. 정보를 확인해주세요.");
      console.error("아이디 찾기 실패:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 이메일 마스킹 처리 (예: user@example.com -> u***@example.com)
  const maskEmail = (email: string) => {
    const [localPart, domain] = email.split("@");
    if (localPart.length <= 2) {
      return `${localPart[0]}***@${domain}`;
    }
    return `${localPart.slice(0, 2)}***@${domain}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0e0e0e] text-white px-4">
      <div className="w-full max-w-md bg-[#1b1b1b] p-8 rounded-2xl shadow-2xl border border-[#2a2a2a]">
        {!isSubmitted ? (
          <>
            <h2 className="text-center text-3xl font-bold mb-4 text-white">
              아이디 찾기
            </h2>
            <p className="text-center text-sm text-gray-400 mb-8">
              회원가입 시 입력한 정보를 입력해주세요.
            </p>

            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* 이름 입력 */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  이름
                </label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="홍길동"
                  className="block w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-amber-600"
                />
              </div>

              {/* 전화번호 입력 */}
              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  전화번호
                </label>
                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="010-1234-5678"
                  className="block w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-amber-600"
                />
              </div>

              {/* 찾기 버튼 */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-amber-600 text-black font-bold rounded-lg hover:bg-amber-700 transition transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? "검색 중..." : "아이디 찾기"}
              </button>
            </form>

            <div className="mt-8 flex justify-center gap-4 text-sm">
              <Link
                href="/login"
                className="text-amber-600 hover:underline"
              >
                로그인
              </Link>
              <span className="text-gray-600">|</span>
              <Link
                href="/forgot-password"
                className="text-amber-600 hover:underline"
              >
                비밀번호 찾기
              </Link>
            </div>
          </>
        ) : (
          <>
            {/* 아이디 찾기 성공 화면 */}
            <div className="text-center">
              <div className="mb-6">
                <div className="w-16 h-16 bg-amber-600 rounded-full flex items-center justify-center mx-auto">
                  <svg
                    className="w-8 h-8 text-black"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>

              <h2 className="text-2xl font-bold mb-4 text-white">
                아이디를 찾았습니다
              </h2>
              <p className="text-gray-400 mb-2">
                회원님의 아이디는 다음과 같습니다.
              </p>
              
              <div className="my-6 p-4 bg-[#2a2a2a] rounded-lg border border-amber-600/30">
                <p className="text-xl font-bold text-amber-600">
                  {maskEmail(foundEmail)}
                </p>
              </div>

              <p className="text-sm text-gray-500 mb-8">
                보안을 위해 일부 문자가 *로 표시됩니다.
              </p>

              <div className="space-y-3">
                <Link
                  href="/login"
                  className="block w-full py-3 bg-amber-600 text-black font-bold rounded-lg hover:bg-amber-700 transition"
                >
                  로그인하기
                </Link>
                <Link
                  href="/forgot-password"
                  className="block w-full py-3 bg-[#2a2a2a] text-white font-bold rounded-lg hover:bg-[#3a3a3a] transition border border-white/10"
                >
                  비밀번호 찾기
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}