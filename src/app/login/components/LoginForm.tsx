// /src/app/login/components/LoginForm.tsx

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
// 💡 [추가] API 서비스와 타입을 임포트합니다.
import { login as loginApi } from "@/app/api/authService";
import { UserLoginRequest } from "@/types";

// 로그인 폼의 모든 UI와 로직을 담고 있는 컴포넌트
export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("User"); // 로그인 시 역할은 DTO에 포함되지 않으나 UI 상태는 유지

  // useAuth 훅에서 로그인 함수를 가져옵니다. (AuthContext의 상태 업데이트 함수)
  const { login } = useAuth();
  const router = useRouter();

  // 💡 [수정] 폼 제출 핸들러를 async 함수로 변경하고 로그인 로직을 구현했습니다.
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      // 1. 로그인 요청 데이터 준비
      const loginData: UserLoginRequest = {
        email,
        password,
      };

      // 2. 백엔드 로그인 API 호출 및 응답 (JWT 토큰 획득)
      const response = await loginApi(loginData); // authService에서 토큰을 localStorage에 자동 저장함

      // 3. AuthContext 상태 업데이트
      // 응답에서 받은 이메일과 역할을 Context의 login 함수로 전달합니다.
      // role은 'USER' 또는 'VENDOR' 타입으로 전달합니다.
      login(response.email, response.role);

      alert("로그인 성공!");

      // 4. 리다이렉트 (로그인 성공 후 마이페이지로 이동)
      // 역할에 따라 다른 페이지로 리다이렉트하는 추가 로직을 넣을 수 있지만, 여기서는 /mypage로 통일합니다.
      router.push("/main");
    } catch (error: any) {
      // 5. 오류 처리
      const errorMessage =
        error.message ||
        "로그인에 실패했습니다. 이메일과 비밀번호를 확인해 주세요.";
      alert(errorMessage);
      console.error("로그인 실패:", error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-surface-dark">
      <div className="max-w-md w-full space-y-8 p-10 bg-surface-base rounded-2xl shadow-2xl">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
          Sign in to your account
        </h2>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {/* Email Input */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-white"
            >
              Email address
            </label>
            <div className="mt-1">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-border-default rounded-lg shadow-sm placeholder-subtle-dark focus:outline-none focus:ring-ssok-silver focus:border-ssok-silver sm:text-sm bg-surface-dark text-white"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-white"
            >
              Password
            </label>
            <div className="mt-1">
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-border-default rounded-lg shadow-sm placeholder-subtle-dark focus:outline-none focus:ring-ssok-silver focus:border-ssok-silver sm:text-sm bg-surface-dark text-white"
              />
            </div>
          </div>

          {/* Role Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-white">Role</label>
            <div className="flex space-x-2 p-1 bg-surface-dark rounded-lg shadow-inner">
              <button
                type="button"
                className={`w-1/2 py-2 text-sm font-semibold rounded-md focus:outline-none transition-colors ${
                  role === "User"
                    ? "text-white bg-ssok-silver shadow-sm"
                    : "text-subtle-dark hover:bg-white/5"
                }`}
                onClick={() => setRole("User")}
              >
                User
              </button>
              <button
                type="button"
                className={`w-1/2 py-2 text-sm font-semibold rounded-md focus:outline-none transition-colors ${
                  role === "Vendor"
                    ? "text-white bg-ssok-silver shadow-sm"
                    : "text-subtle-dark hover:bg-white/5"
                }`}
                onClick={() => setRole("Vendor")}
              >
                Vendor
              </button>
            </div>
          </div>

          {/* Login Button */}
          <div>
            <button
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-black bg-ssok-silver hover:bg-ssok-dark-silver focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface-dark focus:ring-ssok-silver transition-transform transform hover:scale-105"
              type="submit"
            >
              Login
            </button>
          </div>
        </form>
        <p className="mt-8 text-center text-sm text-subtle-dark">
          Don't have an account?
          <Link
            className="font-medium text-ssok-silver hover:underline ml-1"
            href="/join"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
