import React, { useState } from 'react';
import { User, Building, Mail, Lock, Phone, MapPin, FileText, ArrowRight, Check } from 'lucide-react';
import { SSoKButton } from '../components/SSoKButton';
import { motion } from 'framer-motion';

type MemberType = 'personal' | 'company';

export default function SignUp() {
  const [memberType, setMemberType] = useState<MemberType>('personal');

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* 헤더 */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl mb-2">회원가입</h1>
          <p className="text-muted">SSoK 서비스에 오신 것을 환영합니다</p>
        </motion.div>

        {/* 탭 전환 */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-xl p-2 mb-6 shadow-sm"
        >
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setMemberType('personal')}
              className={`relative py-3 px-4 rounded-xl transition-all duration-300 ${
                memberType === 'personal'
                  ? 'text-primary'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              {memberType === 'personal' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-primary/10 rounded-xl"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
              <div className="relative flex items-center justify-center gap-2">
                <User className="w-5 h-5" />
                <span>개인회원</span>
              </div>
            </button>
            
            <button
              onClick={() => setMemberType('company')}
              className={`relative py-3 px-4 rounded-xl transition-all duration-300 ${
                memberType === 'company'
                  ? 'text-primary'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              {memberType === 'company' && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-primary/10 rounded-xl"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
              <div className="relative flex items-center justify-center gap-2">
                <Building className="w-5 h-5" />
                <span>업체회원</span>
              </div>
            </button>
          </div>
        </motion.div>

        {/* 양식 카드 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-xl shadow-lg p-8"
        >
          {/* 개인회원 양식 */}
          {memberType === 'personal' && (
            <motion.div
              key="personal"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              {/* 설명 */}
              <div className="mb-6 pb-6 border-b border-border/30">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="mb-1">개인회원</h3>
                    <p className="text-sm text-muted">3D 배치를 저장하고 여러 업체로부터 견적을 받아보세요</p>
                  </div>
                </div>
              </div>

              {/* 입력 필드 */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-2">이름</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="text"
                      placeholder="홍길동"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">이메일</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="email"
                      placeholder="example@email.com"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">비밀번호</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="password"
                      placeholder="8자 이상 입력해주세요"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">비밀번호 확인</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="password"
                      placeholder="비밀번호를 다시 입력해주세요"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">전화번호</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="tel"
                      placeholder="010-0000-0000"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                {/* 약관 동의 */}
                <div className="pt-4 space-y-3">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center w-5 h-5 mt-0.5">
                      <input type="checkbox" className="peer sr-only" />
                      <div className="w-5 h-5 border-2 border-border rounded peer-checked:bg-primary peer-checked:border-primary transition-all" />
                      <Check className="w-3 h-3 text-white absolute opacity-0 peer-checked:opacity-100 transition-opacity" />
                    </div>
                    <span className="text-sm group-hover:text-foreground transition-colors">
                      <span className="text-primary">(필수)</span> 이용약관 및 개인정보처리방침에 동의합니다
                    </span>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center w-5 h-5 mt-0.5">
                      <input type="checkbox" className="peer sr-only" />
                      <div className="w-5 h-5 border-2 border-border rounded peer-checked:bg-primary peer-checked:border-primary transition-all" />
                      <Check className="w-3 h-3 text-white absolute opacity-0 peer-checked:opacity-100 transition-opacity" />
                    </div>
                    <span className="text-sm text-muted group-hover:text-foreground transition-colors">
                      (선택) 마케팅 정보 수신에 동의합니다
                    </span>
                  </label>
                </div>

                {/* 가입 버튼 */}
                <SSoKButton variant="primary" className="w-full mt-6">
                  가입하기
                  <ArrowRight className="w-4 h-4 ml-2" />
                </SSoKButton>
              </div>
            </motion.div>
          )}

          {/* 업체회원 양식 */}
          {memberType === 'company' && (
            <motion.div
              key="company"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* 설명 */}
              <div className="mb-6 pb-6 border-b border-border/30">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Building className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="mb-1">업체회원</h3>
                    <p className="text-sm text-muted">견적 요청을 받고 고객과 연결하세요</p>
                  </div>
                </div>
              </div>

              {/* 입력 필드 */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-2">업체명</label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="text"
                      placeholder="안심이사센터"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">사업자등록번호</label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="text"
                      placeholder="000-00-00000"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">대표자명</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="text"
                      placeholder="홍길동"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">이메일</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="email"
                      placeholder="company@example.com"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">비밀번호</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="password"
                      placeholder="8자 이상 입력해주세요"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">비밀번호 확인</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="password"
                      placeholder="비밀번호를 다시 입력해주세요"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">전화번호</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="tel"
                      placeholder="02-0000-0000"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm mb-2">사업장 주소</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
                    <input
                      type="text"
                      placeholder="서울시 강남구..."
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                    />
                  </div>
                </div>

                {/* 약관 동의 */}
                <div className="pt-4 space-y-3">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center w-5 h-5 mt-0.5">
                      <input type="checkbox" className="peer sr-only" />
                      <div className="w-5 h-5 border-2 border-border rounded peer-checked:bg-primary peer-checked:border-primary transition-all" />
                      <Check className="w-3 h-3 text-white absolute opacity-0 peer-checked:opacity-100 transition-opacity" />
                    </div>
                    <span className="text-sm group-hover:text-foreground transition-colors">
                      <span className="text-primary">(필수)</span> 이용약관 및 개인정보처리방침에 동의합니다
                    </span>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center w-5 h-5 mt-0.5">
                      <input type="checkbox" className="peer sr-only" />
                      <div className="w-5 h-5 border-2 border-border rounded peer-checked:bg-primary peer-checked:border-primary transition-all" />
                      <Check className="w-3 h-3 text-white absolute opacity-0 peer-checked:opacity-100 transition-opacity" />
                    </div>
                    <span className="text-sm text-muted group-hover:text-foreground transition-colors">
                      (선택) 마케팅 정보 수신에 동의합니다
                    </span>
                  </label>
                </div>

                {/* 가입 버튼 */}
                <SSoKButton variant="primary" className="w-full mt-6">
                  가입하기
                  <ArrowRight className="w-4 h-4 ml-2" />
                </SSoKButton>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* 로그인 링크 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center mt-6"
        >
          <p className="text-sm text-muted">
            이미 계정이 있으신가요?{' '}
            <a href="#" className="text-primary hover:underline">
              로그인
            </a>
          </p>
        </motion.div>
      </div>
    </div>
  );
}