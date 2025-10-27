// src/app/forgot-password/page.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      // [백엔드 연동] TODO: 비밀번호 재설정 이메일 전송 API 호출
      // await sendPasswordResetEmail(email);
      
      // 임시: 2초 후 성공 처리
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setIsSubmitted(true);
    } catch (error: any) {
      alert(error.message || "이메일 전송에 실패했습니다. 다시 시도해주세요.");
      console.error("비밀번호 재설정 실패:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0e0e0e] text-white px-4">
      <div className="w-full max-w-md bg-[#1b1b1b] p-8 rounded-2xl shadow-2xl border border-[#2a2a2a]">
        {!isSubmitted ? (
          <>
            <h2 className="text-center text-3xl font-bold mb-4 text-white">
              비밀번호 찾기
            </h2>
            <p className="text-center text-sm text-gray-400 mb-8">
              가입하신 이메일 주소를 입력하시면
              <br />
              비밀번호 재설정 링크를 보내드립니다.
            </p>

            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* 이메일 입력 */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  이메일
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="block w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-amber-600"
                />
              </div>

              {/* 전송 버튼 */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-amber-600 text-black font-bold rounded-lg hover:bg-amber-700 transition transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? "전송 중..." : "재설정 링크 보내기"}
              </button>
            </form>

            <div className="mt-8 text-center">
              <Link
                href="/login"
                className="text-sm text-amber-600 hover:underline"
              >
                로그인으로 돌아가기
              </Link>
            </div>
          </>
        ) : (
          <>
            {/* 이메일 전송 완료 화면 */}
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
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              </div>

              <h2 className="text-2xl font-bold mb-4 text-white">
                이메일을 확인해주세요
              </h2>
              <p className="text-gray-400 mb-2">
                <span className="text-amber-600 font-semibold">{email}</span>
                <br />
                로 비밀번호 재설정 링크를 보냈습니다.
              </p>
              <p className="text-sm text-gray-500 mb-8">
                이메일이 도착하지 않았다면 스팸 메일함을 확인해주세요.
              </p>

              <Link
                href="/login"
                className="inline-block w-full py-3 bg-amber-600 text-black font-bold rounded-lg hover:bg-amber-700 transition"
              >
                로그인으로 돌아가기
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}