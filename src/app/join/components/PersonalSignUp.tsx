'use client';

import React, { useState } from 'react';
import { User, ChevronLeft, Check } from 'lucide-react';
import { SSoKButton } from '@/components/SSoKButton';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { signUp } from '@/app/api/authService';

interface PersonalFormData {
  name: string;
  nickname: string;
  emailId: string;
  emailDomain: string;
  password: string;
  passwordConfirm: string;
  phone: string;
}

interface FormErrors {
  [key: string]: string;
}

interface PersonalSignUpProps {
  onBack?: () => void;
}

export default function PersonalSignUp({ onBack }: PersonalSignUpProps) {
  const router = useRouter();
  const [personalForm, setPersonalForm] = useState<PersonalFormData>({
    name: '',
    nickname: '',
    emailId: '',
    emailDomain: '',
    password: '',
    passwordConfirm: '',
    phone: '',
  });
  const [personalErrors, setPersonalErrors] = useState<FormErrors>({});
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [termsError, setTermsError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateEmail = (emailId: string, emailDomain: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(`${emailId}@${emailDomain}`);
  };

  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^01[0-9]-\d{4}-\d{4}$/;
    return phoneRegex.test(phone);
  };

  const validatePersonalField = (name: string, value: string): string => {
    switch (name) {
      case 'name':
        if (!value.trim()) return '이름을 입력해주세요';
        if (value.length < 2) return '이름은 2자 이상이야 합니다';
        return '';
      case 'nickname':
        if (!value.trim()) return '닉네임을 입력해주세요';
        if (value.length < 2) return '닉네임은 2자 이상이어야 합니다';
        return '';
      case 'emailId':
        if (!value.trim()) return '이메일을 입력해주세요';
        if (personalForm.emailDomain && !validateEmail(value, personalForm.emailDomain)) {
          return '올바른 이메일 형식이 아닙니다';
        }
        return '';
      case 'emailDomain':
        if (!value.trim()) return '이메일을 입력해주세요';
        if (personalForm.emailId && !validateEmail(personalForm.emailId, value)) {
          return '올바른 이메일 형식이 아닙니다';
        }
        return '';
      case 'password':
        if (!value) return '비밀번호를 입력해주세요';
        if (value.length < 4) return '비밀번호는 4자 이상이어야 합니다';
        return '';
      case 'passwordConfirm':
        if (!value) return '비밀번호 확인을 입력해주세요';
        if (value !== personalForm.password) return '비밀번호가 일치하지 않습니다';
        return '';
      case 'phone':
        if (!value.trim()) return '전화번호를 입력해주세요';
        if (!validatePhone(value)) return '올바른 전화번호 형식이 아닙니다 (예: 010-0000-0000)';
        return '';
      default:
        return '';
    }
  };

  const handlePersonalChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === 'phone') {
      const numbers = value.replace(/[^0-9]/g, '');
      let formatted = numbers;

      if (numbers.length <= 3) {
        formatted = numbers;
      } else if (numbers.length <= 7) {
        formatted = numbers.slice(0, 3) + '-' + numbers.slice(3);
      } else {
        formatted = numbers.slice(0, 3) + '-' + numbers.slice(3, 7) + '-' + numbers.slice(7, 11);
      }

      setPersonalForm(prev => ({ ...prev, [name]: formatted }));
      const error = validatePersonalField(name, formatted);
      setPersonalErrors(prev => ({ ...prev, [name]: error }));
      return;
    }

    if (name === 'emailId' || name === 'emailDomain') {
      setPersonalForm(prev => ({ ...prev, [name]: value }));

      const newEmailId = name === 'emailId' ? value : personalForm.emailId;
      const newEmailDomain = name === 'emailDomain' ? value : personalForm.emailDomain;

      const emailIdError = validatePersonalField('emailId', newEmailId);
      const emailDomainError = validatePersonalField('emailDomain', newEmailDomain);

      setPersonalErrors(prev => ({
        ...prev,
        emailId: emailIdError,
        emailDomain: emailDomainError
      }));
      return;
    }

    setPersonalForm(prev => ({ ...prev, [name]: value }));
    const error = validatePersonalField(name, value);
    setPersonalErrors(prev => ({ ...prev, [name]: error }));
  };

  const handlePersonalSubmit = async () => {
    const errors: FormErrors = {};
    Object.keys(personalForm).forEach(key => {
      const error = validatePersonalField(key, personalForm[key as keyof PersonalFormData]);
      if (error) errors[key] = error;
    });

    setPersonalErrors(errors);

    if (!agreedToTerms) {
      setTermsError('이용약관 및 개인정보처리방침에 동의해야 합니다');
      return;
    }

    if (Object.keys(errors).length === 0) {
      try {
        setIsSubmitting(true);
        const email = `${personalForm.emailId}@${personalForm.emailDomain}`;

        await signUp({
          email,
          password: personalForm.password,
          role: 'USER',
          name: personalForm.name,
          nickname: personalForm.nickname || personalForm.name,
          contact: personalForm.phone,
          companyName: null,
          businessRegistrationNumber: null,
          businessLicenseUrl: null,
          serviceAreas: null,
        });

        alert('회원가입이 완료되었습니다!');
        router.push('/login');
      } catch (error: any) {
        alert(`회원가입 실패: ${error.message || '알 수 없는 오류가 발생했습니다'}`);
        console.error('회원가입 에러:', error);
      } finally {
        setIsSubmitting(false);
      }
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
      <div className="max-w-2xl mx-auto px-4 py-4">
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
                <h2 className="text-xl mb-0.5">개인회원 가입</h2>
                <p className="text-xs text-muted">SSoK 서비스에 오신 것을 환영합니다</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl shadow-lg p-6 border border-border">
            <div className="space-y-4">
              {/* 이름 + 닉네임 */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm mb-1.5">이름</label>
                  <input
                    type="text"
                    placeholder="홍길동"
                    name="name"
                    value={personalForm.name}
                    onChange={handlePersonalChange}
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                      personalErrors.name
                        ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                        : 'border-border focus:ring-primary/50 focus:border-primary'
                    }`}
                  />
                  {personalErrors.name && <p className="text-red-500 text-xs mt-1">{personalErrors.name}</p>}
                </div>

                <div>
                  <label className="block text-sm mb-1.5">닉네임</label>
                  <input
                    type="text"
                    placeholder="닉네임"
                    name="nickname"
                    value={personalForm.nickname}
                    onChange={handlePersonalChange}
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                      personalErrors.nickname
                        ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                        : 'border-border focus:ring-primary/50 focus:border-primary'
                    }`}
                  />
                  {personalErrors.nickname && <p className="text-red-500 text-xs mt-1">{personalErrors.nickname}</p>}
                </div>
              </div>

              {/* 이메일 */}
              <div>
                <label className="block text-sm mb-1.5">이메일</label>
                <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-start">
                  <div>
                    <input
                      type="text"
                      placeholder="example"
                      name="emailId"
                      value={personalForm.emailId}
                      onChange={handlePersonalChange}
                      className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                        personalErrors.emailId
                          ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                          : 'border-border focus:ring-primary/50 focus:border-primary'
                      }`}
                    />
                  </div>

                  <div className="flex items-center h-[42px] text-muted">
                    @
                  </div>

                  <div>
                    <select
                      name="emailDomain"
                      value={personalForm.emailDomain}
                      onChange={handlePersonalChange}
                      className={`w-full pl-3 pr-8 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                        personalErrors.emailDomain
                          ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                          : 'border-border focus:ring-primary/50 focus:border-primary'
                      }`}
                    >
                      <option value="">직접선택</option>
                      <option value="naver.com">naver.com</option>
                      <option value="gmail.com">gmail.com</option>
                      <option value="daum.net">daum.net</option>
                      <option value="hanmail.net">hanmail.net</option>
                      <option value="nate.com">nate.com</option>
                      <option value="outlook.com">outlook.com</option>
                      <option value="icloud.com">icloud.com</option>
                    </select>
                  </div>
                </div>
                {(personalErrors.emailId || personalErrors.emailDomain) && (
                  <p className="text-red-500 text-xs mt-1">
                    {personalErrors.emailId || personalErrors.emailDomain}
                  </p>
                )}
              </div>

              {/* 비밀번호 + 비밀번호 확인 */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm mb-1.5">비밀번호</label>
                  <input
                    type="password"
                    placeholder="4자 이상"
                    name="password"
                    value={personalForm.password}
                    onChange={handlePersonalChange}
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                      personalErrors.password
                        ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                        : 'border-border focus:ring-primary/50 focus:border-primary'
                    }`}
                  />
                  {personalErrors.password && <p className="text-red-500 text-xs mt-1">{personalErrors.password}</p>}
                  {!personalErrors.password && (
                    <p className="text-muted text-xs mt-1">
                      4자 이상
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm mb-1.5">비밀번호 확인</label>
                  <input
                    type="password"
                    placeholder="재입력"
                    name="passwordConfirm"
                    value={personalForm.passwordConfirm}
                    onChange={handlePersonalChange}
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                      personalErrors.passwordConfirm
                        ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                        : 'border-border focus:ring-primary/50 focus:border-primary'
                    }`}
                  />
                  {personalErrors.passwordConfirm && <p className="text-red-500 text-xs mt-1">{personalErrors.passwordConfirm}</p>}
                </div>
              </div>

              {/* 전화번호 */}
              <div>
                <label className="block text-sm mb-1.5">전화번호</label>
                <input
                  type="tel"
                  placeholder="010-0000-0000"
                  name="phone"
                  value={personalForm.phone}
                  onChange={handlePersonalChange}
                  className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                    personalErrors.phone
                      ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                      : 'border-border focus:ring-primary/50 focus:border-primary'
                  }`}
                />
                {personalErrors.phone && <p className="text-red-500 text-xs mt-1">{personalErrors.phone}</p>}
              </div>

              <div className="pt-3 space-y-2.5">
                <label className="flex items-start gap-2.5 cursor-pointer group">
                  <div className="relative flex items-center justify-center w-5 h-5 mt-0.5">
                    <input type="checkbox" className="peer sr-only" checked={agreedToTerms} onChange={() => {
                      setAgreedToTerms(!agreedToTerms);
                      setTermsError('');
                    }} />
                    <div className="w-5 h-5 border-2 border-border rounded peer-checked:bg-primary peer-checked:border-primary transition-all" />
                    <Check className="w-3 h-3 text-white absolute opacity-0 peer-checked:opacity-100 transition-opacity" />
                  </div>
                  <span className="text-sm group-hover:text-foreground transition-colors">
                    <span className="text-primary">(필수)</span> 이용약관 및 개인정보처리방침에 동의합니다
                  </span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer group">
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

              {termsError && <p className="text-red-500 text-xs mt-1">{termsError}</p>}

              <SSoKButton
                variant="primary"
                className="w-full mt-4"
                onClick={handlePersonalSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? '가입 중...' : '가입하기'}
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
                  className="w-12 h-12 rounded-full bg-[#FEE500] hover:bg-[#FEE500]/90 flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shadow-md hover:shadow-lg"
                  title="카카오로 시작하기"
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 3C5.58172 3 2 5.89543 2 9.5C2 11.7984 3.39417 13.8084 5.5 15.0084V17.5L8.5 15.5C9 15.5834 9.5 15.6667 10 15.6667C14.4183 15.6667 18 12.7713 18 9.16667C18 5.56203 14.4183 3 10 3Z" fill="#3C1E1E"/>
                  </svg>
                </button>

                {/* 네이버 */}
                <button
                  className="w-12 h-12 rounded-full bg-[#03C75A] hover:bg-[#03C75A]/90 flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shadow-md hover:shadow-lg"
                  title="네이버로 시작하기"
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M13.6 10.4L6.4 2H2V18H6.4V9.6L13.6 18H18V2H13.6V10.4Z" fill="white"/>
                  </svg>
                </button>

                {/* 구글 */}
                <button
                  className="w-12 h-12 rounded-full bg-white hover:bg-gray-50 border-2 border-border flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shadow-md hover:shadow-lg"
                  title="구글로 시작하기"
                >
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                    <path d="M19.6 10.227c0-.709-.064-1.39-.182-2.045H10v3.868h5.382a4.6 4.6 0 01-1.996 3.018v2.51h3.232c1.891-1.742 2.982-4.305 2.982-7.35z" fill="#4285F4"/>
                    <path d="M10 20c2.7 0 4.964-.895 6.618-2.423l-3.232-2.509c-.895.6-2.04.955-3.386.955-2.605 0-4.81-1.76-5.595-4.123H1.064v2.59A9.996 9.996 0 0010 20z" fill="#34A853"/>
                    <path d="M4.405 11.9c-.2-.6-.314-1.24-.314-1.9 0-.66.114-1.3.314-1.9V5.51H1.064A9.996 9.996 0 000 10c0 1.614.386 3.14 1.064 4.49l3.34-2.59z" fill="#FBBC04"/>
                    <path d="M10 3.977c1.468 0 2.786.505 3.823 1.496l2.868-2.868C14.959.99 12.695 0 10 0 6.09 0 2.71 2.24 1.064 5.51l3.34 2.59C5.19 5.736 7.395 3.977 10 3.977z" fill="#EA4335"/>
                  </svg>
                </button>
              </div>

              {/* 로그인 링크 */}
              <div className="text-center mt-4">
                <p className="text-sm text-muted">
                  이미 계정이 있으신가요?{' '}
                  <button className="text-primary hover:underline transition-all">
                    로그인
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
