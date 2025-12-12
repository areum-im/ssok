'use client';

import React, { useState } from 'react';
import { Mail, Lock, User, ChevronLeft } from 'lucide-react';
import { SSoKButton } from '@/components/SSoKButton';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { login } from '@/app/api/authService';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { UserResponse } from '@/types';

interface PersonalLoginProps {
  onBack?: () => void;
}

export default function PersonalLogin({ onBack }: PersonalLoginProps) {
  const router = useRouter();
  const { login: authLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async () => {
    const newErrors = { email: '', password: '' };

    if (!email.trim()) {
      newErrors.email = '이메일을 입력해주세요';
    } else if (!validateEmail(email)) {
      newErrors.email = '올바른 이메일 형식이 아닙니다';
    }

    if (!password) {
      newErrors.password = '비밀번호를 입력해주세요';
    }

    setErrors(newErrors);

    if (!newErrors.email && !newErrors.password) {
      try {
        setIsSubmitting(true);
        const response: UserResponse = await login({ email, password });

        if (response.role !== 'USER') {
          alert(`이 계정은 ${response.role === "VENDOR" ? "업체" : "개인"} 회원입니다. 개인회원 로그인 페이지에서는 개인회원 계정만 로그인할 수 있습니다.`);
          return;
        }

        authLogin(response);
        alert('로그인 성공!');
        router.push('/');
      } catch (error: any) {
        alert(`로그인 실패: ${error.message || '이메일 또는 비밀번호가 올바르지 않습니다'}`);
        console.error('로그인 에러:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8FAFC] via-[#EEF2FF] to-[#F1F5F9] relative overflow-hidden">
      {/* 배경 장식 요소 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/3 rounded-full blur-3xl" />
      </div>

      {/* 헤더 */}
      <div className="border-b border-border bg-card/80 backdrop-blur-sm relative z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          {onBack && (
            <button
              onClick={onBack}
              className="text-sm text-muted hover:text-foreground flex items-center gap-2 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> 뒤로가기
            </button>
          )}
        </div>
      </div>

      {/* 메인 컨텐츠 */}
      <div className="max-w-md mx-auto px-4 py-4 mt-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="mb-4">
            <div className="flex flex-col items-center gap-2 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div className="text-center">
                <h2 className="text-xl mb-0.5">개인회원 로그인</h2>
                <p className="text-xs text-muted">SSoK 서비스에 오신 것을 환영합니다</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl shadow-lg p-6 border border-border">
            <div className="space-y-4">
              {/* 이메일 */}
              <div>
                <label className="block text-sm mb-1.5">이메일</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                  <input
                    type="email"
                    placeholder="example@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className={`w-full pl-11 pr-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${errors.email
                      ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                      : 'border-border focus:ring-primary/50 focus:border-primary'
                      }`}
                  />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

              {/* 비밀번호 */}
              <div>
                <label className="block text-sm mb-1.5">비밀번호</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                  <input
                    type="password"
                    placeholder="비밀번호를 입력하세요"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className={`w-full pl-11 pr-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${errors.password
                      ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                      : 'border-border focus:ring-primary/50 focus:border-primary'
                      }`}
                  />
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                <div className="text-right mt-1">
                  <Link href="/forgot-password" className="text-xs text-primary hover:underline">
                    비밀번호를 잊으셨나요?
                  </Link>
                </div>
              </div>

              {/* 로그인 버튼 */}
              <SSoKButton
                variant="primary"
                className="w-full mt-6"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? '로그인 중...' : '로그인'}
              </SSoKButton>

              {/* 구분선 */}
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-card px-4 text-muted">또는</span>
                </div>
              </div>

              {/* 소셜 로그인 */}
              <div className="flex items-center justify-center gap-3">
                {/* 카카오 */}
                <button
                  onClick={() => {
                    window.location.href = "http://localhost:8080/oauth2/authorization/kakao";
                  }}
                  className="w-12 h-12 rounded-full bg-[#FEE500] hover:bg-[#FEE500]/90 flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shadow-md hover:shadow-lg"
                  title="카카오로 시작하기"
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 3C5.58172 3 2 5.89543 2 9.5C2 11.7984 3.39417 13.8084 5.5 15.0084V17.5L8.5 15.5C9 15.5834 9.5 15.6667 10 15.6667C14.4183 15.6667 18 12.7713 18 9.16667C18 5.56203 14.4183 3 10 3Z" fill="#3C1E1E" />
                  </svg>
                </button>

                {/* 네이버 */}
                <button
                  onClick={() => {
                    window.location.href = "http://localhost:8080/oauth2/authorization/naver";
                  }}
                  className="w-12 h-12 rounded-full bg-[#03C75A] hover:bg-[#03C75A]/90 flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shadow-md hover:shadow-lg"
                  title="네이버로 시작하기"
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M13.6 10.4L6.4 2H2V18H6.4V9.6L13.6 18H18V2H13.6V10.4Z" fill="white" />
                  </svg>
                </button>

                {/* 구글 */}
                <button
                  onClick={() => {
                    window.location.href = "http://localhost:8080/oauth2/authorization/google";
                  }}
                  className="w-12 h-12 rounded-full bg-white hover:bg-gray-50 border-2 border-border flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shadow-md hover:shadow-lg"
                  title="구글로 시작하기"
                >
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                    <path d="M19.6 10.227c0-.709-.064-1.39-.182-2.045H10v3.868h5.382a4.6 4.6 0 01-1.996 3.018v2.51h3.232c1.891-1.742 2.982-4.305 2.982-7.35z" fill="#4285F4" />
                    <path d="M10 20c2.7 0 4.964-.895 6.618-2.423l-3.232-2.509c-.895.6-2.04.955-3.386.955-2.605 0-4.81-1.76-5.595-4.123H1.064v2.59A9.996 9.996 0 0010 20z" fill="#34A853" />
                    <path d="M4.405 11.9c-.2-.6-.314-1.24-.314-1.9 0-.66.114-1.3.314-1.9V5.51H1.064A9.996 9.996 0 000 10c0 1.614.386 3.14 1.064 4.49l3.34-2.59z" fill="#FBBC04" />
                    <path d="M10 3.977c1.468 0 2.786.505 3.823 1.496l2.868-2.868C14.959.99 12.695 0 10 0 6.09 0 2.71 2.24 1.064 5.51l3.34 2.59C5.19 5.736 7.395 3.977 10 3.977z" fill="#EA4335" />
                  </svg>
                </button>
              </div>

              {/* 회원가입 링크 */}
              <div className="text-center mt-6">
                <p className="text-sm text-muted">
                  계정이 없으신가요?{' '}
                  <button
                    onClick={() => router.push('/join')}
                    className="text-primary hover:underline transition-all"
                  >
                    회원가입
                  </button>
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
