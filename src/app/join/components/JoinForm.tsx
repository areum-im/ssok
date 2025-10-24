"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/app/api/authService";
import { UserSignUpRequest } from "@/types";

export default function JoinForm() {
  const [role, setRole] = useState<"User" | "Vendor">("User");

  // 공통 상태
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // User 전용
  const [name, setName] = useState("");

  // Vendor 전용
  const [companyName, setCompanyName] = useState("");
  const [businessRegistrationNumber, setBusinessRegistrationNumber] =
    useState("");
  const [serviceAreas, setServiceAreas] = useState("");
  const [customArea, setCustomArea] = useState("");

  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const roleType = role.toUpperCase() as "USER" | "VENDOR";

      if (password !== confirmPassword) {
        alert("비밀번호가 일치하지 않습니다.");
        return;
      }

      let userData: UserSignUpRequest;

      if (role === "User") {
        userData = {
          email,
          password,
          role: roleType,
          name,
          companyName: null,
          businessRegistrationNumber: null,
          businessLicenseUrl: null,
          serviceAreas: null,
        };
      } else {
        if (!companyName || !businessRegistrationNumber) {
          alert("사업자 정보를 모두 입력해주세요.");
          return;
        }

        const region =
          serviceAreas === "직접입력" ? customArea : serviceAreas;

        userData = {
          email,
          password,
          role: roleType,
          name: companyName,
          companyName,
          businessRegistrationNumber,
          businessLicenseUrl: null,
          serviceAreas: region,
        };
      }

      const response = await signUp(userData);
      console.log("회원가입 성공 응답:", response);

      alert("회원가입이 완료되었습니다! 로그인 페이지로 이동합니다.");
      router.push("/login");
    } catch (error) {
      alert(`회원가입 실패: ${(error as Error).message}`);
      console.error(error);
    }
  };

  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-full max-w-md bg-surface-dark p-8 rounded-xl shadow-2xl border border-border-dark">
        {/* 제목 */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white">Create your account</h2>
          <p className="text-subtle-dark mt-2">
            Choose your account type and fill in your details.
          </p>
        </div>

        {/* 폼 시작 */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* ✅ 역할 선택 (이메일 위로 이동) */}
          <div>
            <label className="block text-sm font-medium text-subtle-dark mb-2">
              Account Type
            </label>
            <div className="flex bg-[#2d2d2d] rounded-lg p-1 border border-border-dark">
              <button
                type="button"
                className={`w-1/2 py-2 text-sm font-semibold rounded-md ${
                  role === "User"
                    ? "text-white bg-ssok-silver"
                    : "text-subtle-dark hover:bg-white/5"
                }`}
                onClick={() => setRole("User")}
              >
                User
              </button>
              <button
                type="button"
                className={`w-1/2 py-2 text-sm font-semibold rounded-md ${
                  role === "Vendor"
                    ? "text-white bg-ssok-silver"
                    : "text-subtle-dark hover:bg-white/5"
                }`}
                onClick={() => setRole("Vendor")}
              >
                Vendor
              </button>
            </div>
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-subtle-dark mb-2"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="block w-full px-4 py-3 bg-[#2d2d2d] border rounded-lg text-text-dark focus:ring-2 focus:ring-ssok-silver"
            />
          </div>

          {/* ✅ USER 이름 (이메일 바로 아래) */}
          {role === "User" && (
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-subtle-dark mb-2"
              >
                Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="block w-full px-4 py-3 bg-[#2d2d2d] border rounded-lg text-text-dark focus:ring-2 focus:ring-ssok-silver"
              />
            </div>
          )}

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-subtle-dark mb-2"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="block w-full px-4 py-3 bg-[#2d2d2d] border rounded-lg text-text-dark focus:ring-2 focus:ring-ssok-silver"
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-subtle-dark mb-2"
            >
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="block w-full px-4 py-3 bg-[#2d2d2d] border rounded-lg text-text-dark focus:ring-2 focus:ring-ssok-silver"
            />
          </div>

          {/* ✅ Vendor 입력 필드 */}
          {role === "Vendor" && (
            <div className="space-y-4 border-t border-border-dark pt-4">
              <h3 className="text-lg font-semibold text-white">
                Business Information
              </h3>

              <div>
                <label className="block text-sm text-subtle-dark mb-2">
                  Company Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="예: 디자인스튜디오 소크"
                  className="block w-full px-4 py-3 bg-[#2d2d2d] border rounded-lg text-text-dark focus:ring-2 focus:ring-ssok-silver"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-subtle-dark mb-2">
                  Business Registration Number
                </label>
                <input
                  type="text"
                  value={businessRegistrationNumber}
                  onChange={(e) =>
                    setBusinessRegistrationNumber(e.target.value)
                  }
                  placeholder="예: 123-45-67890"
                  className="block w-full px-4 py-3 bg-[#2d2d2d] border rounded-lg text-text-dark focus:ring-2 focus:ring-ssok-silver"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-subtle-dark mb-2">
                  Major Service Areas
                </label>
                <select
                  value={serviceAreas}
                  onChange={(e) => setServiceAreas(e.target.value)}
                  className="block w-full px-4 py-3 bg-[#2d2d2d] border rounded-lg text-text-dark focus:ring-2 focus:ring-ssok-silver"
                >
                  <option value="">지역을 선택하세요</option>
                  <option value="서울">서울</option>
                  <option value="경기">경기</option>
                  <option value="부산">부산</option>
                  <option value="인천">인천</option>
                  <option value="직접입력">직접입력</option>
                </select>

                {serviceAreas === "직접입력" && (
                  <input
                    type="text"
                    value={customArea}
                    onChange={(e) => setCustomArea(e.target.value)}
                    placeholder="직접 지역을 입력하세요"
                    className="mt-2 block w-full px-4 py-3 bg-[#2d2d2d] border rounded-lg text-text-dark focus:ring-2 focus:ring-ssok-silver"
                  />
                )}
              </div>
            </div>
          )}

          {/* 제출 버튼 */}
          <div>
            <button
              type="submit"
              className="w-full py-3 rounded-lg font-bold bg-ssok-silver text-black hover:bg-ssok-dark-silver transition-transform transform hover:scale-105"
            >
              Sign Up
            </button>
          </div>
        </form>

        <p className="mt-8 text-center text-sm text-subtle-dark">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-ssok-silver hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
