// 이 컴포넌트는 사용자의 입력 상태를 관리하고, 폼 제출 로직을 처리하므로 클라이언트 컴포넌트입니다.
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

// 로그인 폼의 모든 UI와 로직을 담고 있는 컴포넌트
export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('User');

  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // [백엔드 연동] TODO: 로그인 API 호출 및 상태 업데이트
    // ------------------------------------------------------------------
    // 1. 사용자가 입력한 email, password, role을 AuthContext에 있는 login 함수에 전달합니다.
    //    (실제 login 함수는 AuthContext.tsx 파일에 있으며, 그 안에서 백엔드 API를 호출하게 됩니다.)
    // 2. 백엔드에서 성공적으로 응답을 받으면, AuthContext의 login 함수가 내부적으로
    //    isAuthenticated 상태를 true로, user 상태를 사용자 정보로 업데이트합니다.
    // 3. 로그인 성공 후, 사용자를 마이페이지로 이동시킵니다.
    // ------------------------------------------------------------------

    // 현재는 가상으로 로그인 처리를 합니다.
    const mockUserData = {
      name: 'Sarah', // 실제로는 API 응답으로 받은 사용자 이름
      email: email, // 입력한 이메일
      profileImageUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=2340&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    };
    login(mockUserData); // AuthContext의 login 함수 호출

    alert('로그인 되었습니다! 마이페이지로 이동합니다.');
    router.push('/userMyPage'); // 로그인 성공 후 마이페이지로 이동
  };

  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-full max-w-md bg-surface-dark p-8 rounded-xl shadow-2xl shadow-ssok-silver/10 border border-border-dark">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white">Welcome Back</h2>
          <p className="text-subtle-dark mt-2">Login to manage your space.</p>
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
              Login
            </button>
          </div>
        </form>
        <p className="mt-8 text-center text-sm text-subtle-dark">
          Don't have an account? 
          <Link className="font-medium text-ssok-silver hover:underline" href="/join">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}