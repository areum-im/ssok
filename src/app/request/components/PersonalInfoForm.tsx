// src/app/request/components/PersonalInfoForm.tsx
'use client';

import React, { useState } from 'react';

interface PersonalInfoFormProps {
  // 필요한 경우 props를 정의합니다.
}

export default function PersonalInfoForm({}: PersonalInfoFormProps) {
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // [백엔드 연동] TODO: 개인 정보 데이터를 백엔드 API에 전송해야 합니다.
    // 1. 사용자가 입력한 주소, 전화번호, 이메일 정보를 백엔드 API (예: POST /api/request/personal-info)에 전송합니다.
    // 2. 성공적으로 전송되면 다음 단계로 이동하거나 사용자에게 알림을 표시합니다.
    // 3. 인증이 필요한 API라면, JWT 토큰을 HTTP 헤더에 포함하여 전송해야 합니다.
    console.log('Personal Info Submitted:', { address, phone, email });
    alert('개인 정보가 제출되었습니다. 다음 단계로 이동합니다.');
    // router.push('/request/step2'); // 다음 단계 페이지로 이동하는 로직 (추후 구현)
  };

  return (
    <div className="w-full max-w-2xl">
      {/* [커스텀 CSS] TODO: clipped-panel 클래스는 globals.css 또는 Tailwind config에 정의되어야 합니다. */}
      {/* [테마 변경] TODO: bg-gray-100/50, dark:bg-gray-900/50, border-gray-200/50, dark:border-gray-800/50 색상을 프로젝트 테마에 맞게 조정해야 합니다. */}
      <div className="bg-gray-100/50 dark:bg-gray-900/50 rounded-lg p-1 clipped-panel border border-gray-200/50 dark:border-gray-800/50">
        {/* [테마 변경] TODO: bg-background-light, dark:bg-background-dark 색상을 프로젝트 테마에 맞게 조정해야 합니다. */}
        <div className="bg-background-light dark:bg-background-dark rounded p-8 sm:p-12 clipped-panel">
          <div className="text-center mb-10">
            {/* [테마 변경] TODO: text-primary 색상을 ssok-silver로 변경해야 합니다. */}
            <p className="text-sm font-bold uppercase tracking-widest text-primary">Step 1 of 3</p>
            {/* [테마 변경] TODO: text-gray-900, dark:text-white 색상을 프로젝트 테마에 맞게 조정해야 합니다. */}
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mt-2">Personal Information</h1>
            {/* [테마 변경] TODO: text-gray-600, dark:text-gray-400 색상을 프로젝트 테마에 맞게 조정해야 합니다. */}
            <p className="text-gray-600 dark:text-gray-400 mt-3">Let's start with the basics. We need your contact information to provide an accurate quote.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              {/* [테마 변경] TODO: text-gray-700, dark:text-gray-300 색상을 프로젝트 테마에 맞게 조정해야 합니다. */}
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2" htmlFor="address">Your Address</label>
              {/* [테마 변경] TODO: form-input, border-gray-300, dark:border-gray-700, bg-background-light, dark:bg-gray-800/20, text-gray-900, dark:text-white, placeholder-gray-400, dark:placeholder-gray-500, focus:ring-primary, focus:border-primary 색상을 프로젝트 테마에 맞게 조정해야 합니다. */}
              <input
                className="form-input w-full rounded border-gray-300 dark:border-gray-700 bg-background-light dark:bg-gray-800/20 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-primary focus:border-primary transition duration-150 ease-in-out"
                id="address"
                placeholder="e.g., 123 Main St, Anytown, USA"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div>
              {/* [테마 변경] TODO: text-gray-700, dark:text-gray-300 색상을 프로젝트 테마에 맞게 조정해야 합니다. */}
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2" htmlFor="phone">Your Phone Number</label>
              {/* [테마 변경] TODO: form-input, border-gray-300, dark:border-gray-700, bg-background-light, dark:bg-gray-800/20, text-gray-900, dark:text-white, placeholder-gray-400, dark:placeholder-gray-500, focus:ring-primary, focus:border-primary 색상을 프로젝트 테마에 맞게 조정해야 합니다. */}
              <input
                className="form-input w-full rounded border-gray-300 dark:border-gray-700 bg-background-light dark:bg-gray-800/20 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-primary focus:border-primary transition duration-150 ease-in-out"
                id="phone"
                placeholder="e.g., (555) 123-4567"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div>
              {/* [테마 변경] TODO: text-gray-700, dark:text-gray-300 색상을 프로젝트 테마에 맞게 조정해야 합니다. */}
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2" htmlFor="email">Your Email</label>
              {/* [테마 변경] TODO: form-input, border-gray-300, dark:border-gray-700, bg-background-light, dark:bg-gray-800/20, text-gray-900, dark:text-white, placeholder-gray-400, dark:placeholder-gray-500, focus:ring-primary, focus:border-primary 색상을 프로젝트 테마에 맞게 조정해야 합니다. */}
              <input
                className="form-input w-full rounded border-gray-300 dark:border-gray-700 bg-background-light dark:bg-gray-800/20 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-primary focus:border-primary transition duration-150 ease-in-out"
                id="email"
                placeholder="e.g., you@example.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="pt-6 flex justify-end">
              {/* [테마 변경] TODO: bg-primary, text-black, hover:bg-primary/90, focus:ring-primary, focus:ring-offset-background-light, dark:focus:ring-offset-background-dark 색상을 프로젝트 테마에 맞게 조정해야 합니다. */}
              <button
                className="bg-primary text-black font-bold py-3 px-8 rounded hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background-light dark:focus:ring-offset-background-dark focus:ring-primary transition-all duration-300 ease-in-out transform hover:scale-105"
                type="submit"
              >
                Next Step
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
