// /src/app/join/components/JoinForm.tsx (수정된 부분)

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
// 💡 추가된 import (경로 확인)
import { signUp } from "@/app/api/authService";
import { UserSignUpRequest } from "@/types";

export default function JoinForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("User");
  const [name, setName] = useState("");

  // 💡 수정: name, contact 상태를 제거합니다.

  // VENDOR 전용 필드 상태 추가 (UI에 입력 필드를 추가해야 함)
  const [companyName, setCompanyName] = useState("");
  const [businessRegistrationNumber, setBusinessRegistrationNumber] =
    useState("");
  const [businessLicenseUrl, setBusinessLicenseUrl] = useState("");
  const [serviceAreas, setServiceAreas] = useState("");

  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      alert("비밀번호가 일치하지 않습니다.");
      return;
    }
    // 💡 [추가] name 필드 필수 검사 (선택 사항이지만 안전을 위해 추가 권장)
    if (name.trim() === "") {
      alert("이름을 입력해 주세요.");
      return;
    }

    try {
      // 'User' -> 'USER', 'Vendor' -> 'VENDOR'로 변환
      const roleType = role.toUpperCase() as "USER" | "VENDOR";

      // 1. 백엔드 DTO(UserSignUpRequest) 구조에 맞게 데이터 객체 생성
      const userData: UserSignUpRequest = {
        email,
        password,
        role: roleType,
        name,

        // 💡 VENDOR 전용 필드는 roleType에 따라 값을 설정합니다.
        companyName: roleType === "VENDOR" ? companyName : null,
        businessRegistrationNumber:
          roleType === "VENDOR" ? businessRegistrationNumber : null,
        businessLicenseUrl: roleType === "VENDOR" ? businessLicenseUrl : null,
        serviceAreas: roleType === "VENDOR" ? serviceAreas : null,
      };

      // 2. API 호출
      const response = await signUp(userData);

      console.log("회원가입 성공 응답:", response);

      // 3. 성공 처리: 알림 표시 및 로그인 페이지로 이동
      alert(
        "회원가입이 성공적으로 완료되었습니다! 로그인 페이지로 이동합니다."
      );
      router.push("/login");
    } catch (error) {
      // 4. 실패 처리
      const errorMessage = (error as Error).message;
      alert(`회원가입 실패: ${errorMessage}`);
      console.error("회원가입 에러:", error);
    }
  };

  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-full max-w-md bg-surface-dark p-8 rounded-xl shadow-2xl shadow-ssok-silver/10 border border-border-dark">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white">Create your account</h2>
          <p className="text-subtle-dark mt-2">
            Join the community to design your space.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              className="block text-sm font-medium text-subtle-dark mb-2"
              htmlFor="email"
            >
              Email
            </label>
            <input
              className="block w-full px-4 py-3 bg-[#2d2d2d] border border-border-dark rounded-lg text-text-dark placeholder-subtle-dark focus:outline-none focus:ring-2 focus:ring-ssok-silver focus:border-ssok-silver transition-all"
              id="email"
              name="email"
              placeholder="you@example.com"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="mt-6">
            <label
              htmlFor="name"
              className="block text-sm font-medium text-subtle-dark mb-2"
            >
              Name
            </label>
            <div className="mt-6">
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="appearance-none block w-full px-3 py-2 border border-border-default rounded-lg shadow-sm placeholder-subtle-dark focus:outline-none focus:ring-ssok-silver focus:border-ssok-silver sm:text-sm bg-surface-dark text-white"
              />
            </div>
          </div>
          <div>
            <label
              className="block text-sm font-medium text-subtle-dark mb-2"
              htmlFor="password"
            >
              Password
            </label>
            <input
              className="block w-full px-4 py-3 bg-[#2d2d2d] border border-border-dark rounded-lg text-text-dark placeholder-subtle-dark focus:outline-none focus:ring-2 focus:ring-ssok-silver focus:border-ssok-silver transition-all"
              id="password"
              name="password"
              placeholder="••••••••" //8자리 이상해야지 회원가입 됩니다.
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label
              className="block text-sm font-medium text-subtle-dark mb-2"
              htmlFor="confirm-password"
            >
              Confirm Password
            </label>
            <input
              className="block w-full px-4 py-3 bg-[#2d2d2d] border border-border-dark rounded-lg text-text-dark placeholder-subtle-dark focus:outline-none focus:ring-2 focus:ring-ssok-silver focus:border-ssok-silver transition-all"
              id="confirm-password"
              name="confirm-password"
              placeholder="••••••••"
              required
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-subtle-dark mb-2">
              Role
            </label>
            <div className="flex bg-[#2d2d2d] rounded-lg p-1 border border-border-dark">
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
          <div>
            <button
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-black bg-ssok-silver hover:bg-ssok-dark-silver focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-surface-dark focus:ring-ssok-silver transition-transform transform hover:scale-105"
              type="submit"
            >
              Sign Up
            </button>
          </div>
        </form>
        <p className="mt-8 text-center text-sm text-subtle-dark">
          Already have an account?
          <Link
            className="font-medium text-ssok-silver hover:underline"
            href="/login"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
