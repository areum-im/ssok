'use client';

import React, { useState } from 'react';
import { Mail, Lock, Building, ChevronLeft } from 'lucide-react';
import { SSoKButton } from '@/components/SSoKButton';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { login } from '@/app/api/authService';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

interface CompanyLoginProps {
  onBack?: () => void;
}

export default function CompanyLogin({ onBack }: CompanyLoginProps) {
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
        const response = await login({ email, password });

        if (response.role !== 'VENDOR') {
          alert(`이 계정은 ${response.role === "USER" ? "개인" : "업체"} 회원입니다. 업체회원 로그인 페이지에서는 업체회원 계정만 로그인할 수 있습니다.`);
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
      <div className="max-w-md mx-auto px-4 py-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="mb-4">
            <div className="flex flex-col items-center gap-2 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Building className="w-5 h-5 text-primary" />
              </div>
              <div className="text-center">
                <h2 className="text-xl mb-0.5">업체회원 로그인</h2>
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
                    className={`w-full pl-11 pr-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                      errors.email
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
                    className={`w-full pl-11 pr-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                      errors.password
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
                className="w-full mt-6 py-3"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? '로그인 중...' : '로그인'}
              </SSoKButton>

              {/* 구분선 */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border"></div>
                </div>
              </div>

              {/* 입점 신청 영역 */}
              <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl p-5 border border-primary/20">
                <div className="text-center mb-4">
                  <p className="text-sm font-semibold text-foreground mb-1">
                    아직 파트너가 아니신가요?
                  </p>
                  <p className="text-xs text-muted">
                    입점 신청하고 <span className="text-primary font-semibold">무료 견적권 5회</span> 받아가세요
                  </p>
                </div>
                <button
                  className="w-full px-4 py-3 rounded-xl border-2 border-primary/30 text-primary font-semibold hover:bg-primary/10 hover:border-primary/50 transition-all"
                  onClick={() => router.push('/partner/apply')}
                >
                  파트너 입점 신청하기
                </button>
              </div>

              {/* 고객센터 정보 */}
              <div className="text-center mt-4">
                <p className="text-xs text-muted">
                  파트너 전용 고객센터: <span className="text-primary font-medium">02-1234-5678</span>
                </p>
                <p className="text-xs text-muted/70">
                  평일 09:00 - 18:00
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
