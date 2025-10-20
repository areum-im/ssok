// 회원가입 폼의 UI와 로직을 모두 담당하는 클라이언트 컴포넌트입니다.
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function JoinForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('User');

  const router = useRouter();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      alert('비밀번호가 일치하지 않습니다.');
      return;
    }

    // [백엔드 연동] TODO: 회원가입 API 호출
    // ------------------------------------------------------------------
    // 1. 사용자가 입력한 email, password, role 등의 정보를 백엔드 API에 전송합니다.
    //    (예: POST /api/auth/register)
    // 2. 백엔드에서는 이메일 중복 검사, 비밀번호 암호화 등의 로직을 수행합니다.
    // 3. 회원가입이 성공적으로 완료되면, 성공했다는 응답을 받습니다.
    // 4. 성공 응답을 받으면, 사용자에게 알림을 표시하고 로그인 페이지로 이동시킵니다.
    // ------------------------------------------------------------------

    console.log('회원가입 시도:', { email, password, role });
    alert('회원가입이 완료되었습니다! 로그인 페이지로 이동합니다.');
    router.push('/login');
  };

  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-full max-w-md bg-surface-dark p-8 rounded-xl shadow-2xl shadow-ssok-silver/10 border border-border-dark">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white">Create your account</h2>
          <p className="text-subtle-dark mt-2">Join the community to design your space.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-subtle-dark mb-2" htmlFor="email">Email</label>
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
          <div>
            <label className="block text-sm font-medium text-subtle-dark mb-2" htmlFor="password">Password</label>
            <input 
              className="block w-full px-4 py-3 bg-[#2d2d2d] border border-border-dark rounded-lg text-text-dark placeholder-subtle-dark focus:outline-none focus:ring-2 focus:ring-ssok-silver focus:border-ssok-silver transition-all" 
              id="password" 
              name="password" 
              placeholder="••••••••" 
              required 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-subtle-dark mb-2" htmlFor="confirm-password">Confirm Password</label>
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
            <label className="block text-sm font-medium text-subtle-dark mb-2">Role</label>
            <div className="flex bg-[#2d2d2d] rounded-lg p-1 border border-border-dark">
              <button 
                type="button"
                className={`w-1/2 py-2 text-sm font-semibold rounded-md focus:outline-none transition-colors ${role === 'User' ? 'text-white bg-ssok-silver shadow-sm' : 'text-subtle-dark hover:bg-white/5'}`}
                onClick={() => setRole('User')}
              >
                User
              </button>
              <button 
                type="button"
                className={`w-1/2 py-2 text-sm font-semibold rounded-md focus:outline-none transition-colors ${role === 'Vendor' ? 'text-white bg-ssok-silver shadow-sm' : 'text-subtle-dark hover:bg-white/5'}`}
                onClick={() => setRole('Vendor')}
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
          <Link className="font-medium text-ssok-silver hover:underline" href="/login">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}