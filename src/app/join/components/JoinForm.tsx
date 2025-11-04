"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/app/api/authService";
import { UserSignUpRequest } from "@/types";

export default function JoinForm() {
  const [role, setRole] = useState<"User" | "Vendor">("User");

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [companyName, setCompanyName] = useState("");
  const [businessRegistrationNumber, setBusinessRegistrationNumber] = useState("");
  const [serviceAreas, setServiceAreas] = useState("");
  const [customArea, setCustomArea] = useState("");

  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      alert("비밀번호가 일치하지 않습니다.");
      return;
    }

    try {
      const roleType = role.toUpperCase() as "USER" | "VENDOR";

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

        const region = serviceAreas === "직접입력" ? customArea : serviceAreas;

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
      console.log("회원가입 성공:", response);

      alert("회원가입이 완료되었습니다!");
      router.push("/login");
    } catch (error) {
      alert(`회원가입 실패: ${(error as Error).message}`);
      console.error(error);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#F5EBE4] text-white">
      <div className="w-full max-w-md bg-[#fafafa] p-8 rounded-2xl shadow-2xl border border-[#7000e3]">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-[#212121]">회원 가입</h2>
          <p className="text-[#5D5753] mt-4 text-sm">
            회원 유형을 선택하신 후 정보를 입력해주세요.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 회원 구분 */}
          <div>
            <label className="block text-sm font-medium text-[#212121] mb-2">
              회원 구분
            </label>
            <div className="flex bg-[#2a2a2a] rounded-lg p-1">
              <button
                type="button"
                className={`w-1/2 py-2 text-sm font-semibold rounded-md transition ${
                  role === "User"
                    ? "bg-amber-600 text-black hover:bg-amber-700"
                    : "bg-gray-700 text-white hover:bg-gray-500"
                }`}
                onClick={() => setRole("User")}
              >
                개인
              </button>
              <button
                type="button"
                className={`w-1/2 py-2 text-sm font-semibold rounded-md transition ${
                  role === "Vendor"
                    ? "bg-amber-600 text-black hover:bg-amber-700"
                    : "bg-gray-700 text-white hover:bg-gray-500"
                }`}
                onClick={() => setRole("Vendor")}
              >
                업체
              </button>
            </div>
          </div>

          {/* 이메일 */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-[#212121] mb-2">
              이메일
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="block w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-amber-600"
            />
          </div>

          {/* 이름 */}
          {role === "User" && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[#212121] mb-2">
                이름
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="block w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-amber-600"
              />
            </div>
          )}

          {/* 비밀번호 */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-[#212121] mb-2">
              비밀번호
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="block w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-gray-100 focus:ring-2 focus:ring-amber-600"
            />
          </div>

          {/* 비밀번호 확인 */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-[#212121] mb-2">
              비밀번호 확인
            </label>
            <input
              id="confirmPassword"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="block w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-gray-100 focus:ring-2 focus:ring-amber-600"
            />
          </div>

          {/* 업체 전용 필드 */}
          {role === "Vendor" && (
            <div className="space-y-4 border-t border-[#3a3a3a] pt-4">
              <h3 className="text-lg font-semibold text-white">업체 정보</h3>

              <div>
                <label className="block text-sm text-[#212121] mb-2">상호명</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="예: 디자인스튜디오 소크"
                  className="block w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-amber-600"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-[#212121] mb-2">사업자 등록번호</label>
                <input
                  type="text"
                  value={businessRegistrationNumber}
                  onChange={(e) => setBusinessRegistrationNumber(e.target.value)}
                  placeholder="예: 123-45-67890"
                  className="block w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-amber-600"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-[#212121] mb-2">서비스 지역</label>
                <select
                  value={serviceAreas}
                  onChange={(e) => setServiceAreas(e.target.value)}
                  className="block w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-gray-100 focus:ring-2 focus:ring-amber-600"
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
                    className="mt-2 block w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-amber-600"
                  />
                )}
              </div>
            </div>
          )}

          {/* 회원가입 버튼 */}
          <button
            type="submit"
            className="w-full py-3 bg-amber-600 text-black font-bold rounded-lg hover:bg-amber-700 transition transform hover:scale-[1.02]"
          >
            회원가입하기
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-[#5D5753]">
          이미 계정이 있으신가요?{" "}
          <Link href="/login" className="text-amber-600 hover:underline">
            로그인
          </Link>
        </p>
      </div>
    </div>
  );
}
