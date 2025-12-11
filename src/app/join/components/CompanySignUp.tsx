'use client';

import React, { useState } from 'react';
import { Building, ChevronLeft, Check, ChevronDown } from 'lucide-react';
import * as Select from '@radix-ui/react-select';
import { SSoKButton } from '@/components/SSoKButton';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { signUp } from '@/app/api/authService';

interface CompanyFormData {
  companyName: string;
  businessNumber: string;
  representativeName: string;
  emailId: string;
  emailDomain: string;
  password: string;
  passwordConfirm: string;
  phonePrefix: string;
  phoneMiddle: string;
  phoneEnd: string;
  address: string;
}

interface FormErrors {
  [key: string]: string;
}

interface CompanySignUpProps {
  onBack?: () => void;
}

import AddressSearchModal from '@/app/request/components/modals/AddressSearchModal';


export default function CompanySignUp({ onBack }: CompanySignUpProps) {
  const router = useRouter();
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);


  const [companyForm, setCompanyForm] = useState<CompanyFormData>({
    companyName: '',
    businessNumber: '',
    representativeName: '',
    emailId: '',
    emailDomain: '',
    password: '',
    passwordConfirm: '',
    phonePrefix: '02',
    phoneMiddle: '',
    phoneEnd: '',
    address: '',
  });
  const [companyErrors, setCompanyErrors] = useState<FormErrors>({});
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [termsError, setTermsError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ... (existing validation functions)

  const validateEmail = (emailId: string, emailDomain: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(`${emailId}@${emailDomain}`);
  };

  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^(02|0[3-6][1-4])-\d{3,4}-\d{4}$/;
    return phoneRegex.test(phone);
  };

  const validateBusinessNumber = (number: string): boolean => {
    const businessRegex = /^\d{3}-\d{2}-\d{5}$/;
    return businessRegex.test(number);
  };

  const validateCompanyField = (name: string, value: string): string => {
    switch (name) {
      case 'companyName':
        if (!value.trim()) return '업체명을 입력해주세요';
        if (value.length < 2) return '업체명은 2자 이상이어야 합니다';
        return '';
      case 'businessNumber':
        if (!value.trim()) return '사업자등록번호를 입력해주세요';
        if (!validateBusinessNumber(value)) return '올바른 사업자등록번호 형식이 아닙니다 (예: 000-00-00000)';
        return '';
      case 'representativeName':
        if (!value.trim()) return '대표자명을 입력해주세요';
        if (value.length < 2) return '대표자명은 2자 이상이어야 합니다';
        return '';
      case 'emailId':
        if (!value.trim()) return '이메일을 입력해주세요';
        if (companyForm.emailDomain && !validateEmail(value, companyForm.emailDomain)) {
          return '올바른 이메일 형식이 아닙니다';
        }
        return '';
      case 'emailDomain':
        if (!value.trim()) return '이메일을 입력해주세요';
        if (companyForm.emailId && !validateEmail(companyForm.emailId, value)) {
          return '올바른 이메일 형식이 아닙니다';
        }
        return '';
      case 'password':
        if (!value) return '비밀번호를 입력해주세요';
        if (value.length < 4) return '비밀번호는 4자 이상이어야 합니다';
        return '';
      case 'passwordConfirm':
        if (!value) return '비밀번호 확인을 입력해주세요';
        if (value !== companyForm.password) return '비밀번호가 일치하지 않습니다';
        return '';
      case 'phone':
        if (!value.trim() || value.split('-').some(part => !part)) return '전화번호를 모두 입력해주세요';
        if (!validatePhone(value)) return '올바른 전화번호 형식이 아닙니다 (예: 02-1234-5678)';
        return '';
      case 'address':
        if (!value.trim()) return '사업장 주소를 입력해주세요';
        return '';
      default:
        return '';
    }
  };

  const handlePhonePrefixChange = (value: string) => {
    setCompanyForm(prev => ({ ...prev, phonePrefix: value }));
    const newForm = { ...companyForm, phonePrefix: value };
    const fullPhone = `${newForm.phonePrefix}-${newForm.phoneMiddle}-${newForm.phoneEnd}`;
    const error = validateCompanyField('phone', fullPhone);
    setCompanyErrors(prev => ({ ...prev, phone: error }));
  };

  const handleCompanyChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === 'phoneMiddle' || name === 'phoneEnd') {
      const numbers = value.replace(/[^0-9]/g, '');
      setCompanyForm(prev => ({ ...prev, [name]: numbers }));

      const newForm = { ...companyForm, [name]: numbers };
      const fullPhone = `${newForm.phonePrefix}-${newForm.phoneMiddle}-${newForm.phoneEnd}`;
      const error = validateCompanyField('phone', fullPhone);
      setCompanyErrors(prev => ({ ...prev, phone: error }));
      return;
    }

    if (name === 'businessNumber') {
      const numbers = value.replace(/[^0-9]/g, '');
      let formatted = numbers;

      if (numbers.length <= 3) {
        formatted = numbers;
      } else if (numbers.length <= 5) {
        formatted = numbers.slice(0, 3) + '-' + numbers.slice(3);
      } else {
        formatted = numbers.slice(0, 3) + '-' + numbers.slice(3, 5) + '-' + numbers.slice(5, 10);
      }

      setCompanyForm(prev => ({ ...prev, [name]: formatted }));
      const error = validateCompanyField(name, formatted);
      setCompanyErrors(prev => ({ ...prev, [name]: error }));
      return;
    }

    if (name === 'emailId' || name === 'emailDomain') {
      setCompanyForm(prev => ({ ...prev, [name]: value }));

      const newEmailId = name === 'emailId' ? value : companyForm.emailId;
      const newEmailDomain = name === 'emailDomain' ? value : companyForm.emailDomain;

      const emailIdError = validateCompanyField('emailId', newEmailId);
      const emailDomainError = validateCompanyField('emailDomain', newEmailDomain);

      setCompanyErrors(prev => ({
        ...prev,
        emailId: emailIdError,
        emailDomain: emailDomainError
      }));
      return;
    }

    setCompanyForm(prev => ({ ...prev, [name]: value }));
    const error = validateCompanyField(name, value);
    setCompanyErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleAddressComplete = (address: string) => {
    setCompanyForm((prev) => ({ ...prev, address }));
    setCompanyErrors((prev) => ({ ...prev, address: '' }));
    setIsAddressModalOpen(false);
  };



  const handleCompanySubmit = async () => {
    const errors: FormErrors = {};
    const fullPhone = `${companyForm.phonePrefix}-${companyForm.phoneMiddle}-${companyForm.phoneEnd}`;

    // Create a temporary form object for validation that includes the full phone number
    const formToValidate = { ...companyForm, phone: fullPhone };
    // Remove individual phone parts from validation object
    delete (formToValidate as any).phonePrefix;
    delete (formToValidate as any).phoneMiddle;
    delete (formToValidate as any).phoneEnd;


    Object.keys(formToValidate).forEach(key => {
      const error = validateCompanyField(key, formToValidate[key as keyof typeof formToValidate]);
      if (error) errors[key] = error;
    });

    setCompanyErrors(errors);

    if (!agreedToTerms) {
      setTermsError('이용약관 및 개인정보처리방침에 동의해야 합니다');
      return;
    }

    if (Object.keys(errors).length === 0) {
      try {
        setIsSubmitting(true);
        const email = `${companyForm.emailId}@${companyForm.emailDomain}`;

        await signUp({
          email,
          password: companyForm.password,
          role: 'VENDOR',
          name: companyForm.representativeName,
          nickname: companyForm.companyName,
          contact: fullPhone,
          companyName: companyForm.companyName,
          businessRegistrationNumber: companyForm.businessNumber,
          businessLicenseUrl: null,
          serviceAreas: companyForm.address,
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
                <Building className="w-5 h-5 text-primary" />
              </div>
              <div className="text-center">
                <h2 className="text-xl mb-0.5">업체회원 가입</h2>
                <p className="text-xs text-muted">SSoK 서비스에 오신 것을 환영합니다</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl shadow-lg p-6 border border-border">
            <div className="space-y-4">
              {/* 업체명 + 사업자등록번호 */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm mb-1.5">업체명</label>
                  <input
                    type="text"
                    placeholder="안심이사센터"
                    name="companyName"
                    value={companyForm.companyName}
                    onChange={handleCompanyChange}
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${companyErrors.companyName
                      ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                      : 'border-border focus:ring-primary/50 focus:border-primary'
                      }`}
                  />
                  {companyErrors.companyName && <p className="text-red-500 text-xs mt-1">{companyErrors.companyName}</p>}
                </div>

                <div>
                  <label className="block text-sm mb-1.5">사업자등록번호</label>
                  <input
                    type="text"
                    placeholder="000-00-00000"
                    name="businessNumber"
                    value={companyForm.businessNumber}
                    onChange={handleCompanyChange}
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${companyErrors.businessNumber
                      ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                      : 'border-border focus:ring-primary/50 focus:border-primary'
                      }`}
                  />
                  {companyErrors.businessNumber && <p className="text-red-500 text-xs mt-1">{companyErrors.businessNumber}</p>}
                </div>
              </div>

              {/* 대표자명 */}
              <div>
                <label className="block text-sm mb-1.5">대표자명</label>
                <input
                  type="text"
                  placeholder="홍길동"
                  name="representativeName"
                  value={companyForm.representativeName}
                  onChange={handleCompanyChange}
                  className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${companyErrors.representativeName
                    ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                    : 'border-border focus:ring-primary/50 focus:border-primary'
                    }`}
                />
                {companyErrors.representativeName && <p className="text-red-500 text-xs mt-1">{companyErrors.representativeName}</p>}
              </div>

              {/* 이메일 */}
              <div>
                <label className="block text-sm mb-1.5">이메일</label>
                <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-start">
                  <div>
                    <input
                      type="text"
                      placeholder="company"
                      name="emailId"
                      value={companyForm.emailId}
                      onChange={handleCompanyChange}
                      className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${companyErrors.emailId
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
                      value={companyForm.emailDomain}
                      onChange={handleCompanyChange}
                      className={`w-full pl-3 pr-8 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${companyErrors.emailDomain
                        ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                        : 'border-border focus:ring-primary/50 focus:border-primary'
                        }`}
                    >
                      <option value="">선택하세요</option>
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
                {(companyErrors.emailId || companyErrors.emailDomain) && (
                  <p className="text-red-500 text-xs mt-1">
                    {companyErrors.emailId || companyErrors.emailDomain}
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
                    value={companyForm.password}
                    onChange={handleCompanyChange}
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${companyErrors.password
                      ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                      : 'border-border focus:ring-primary/50 focus:border-primary'
                      }`}
                  />
                  {companyErrors.password && <p className="text-red-500 text-xs mt-1">{companyErrors.password}</p>}
                  {!companyErrors.password && (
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
                    value={companyForm.passwordConfirm}
                    onChange={handleCompanyChange}
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${companyErrors.passwordConfirm
                      ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                      : 'border-border focus:ring-primary/50 focus:border-primary'
                      }`}
                  />
                  {companyErrors.passwordConfirm && <p className="text-red-500 text-xs mt-1">{companyErrors.passwordConfirm}</p>}
                </div>
              </div>

              {/* 전화번호 + 사업장 주소 */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm mb-1.5">전화번호</label>
                  <div className="grid grid-cols-[auto_1fr_1fr] gap-2 items-center">
                    <Select.Root value={companyForm.phonePrefix} onValueChange={handlePhonePrefixChange}>
                      <Select.Trigger
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${companyErrors.phone
                          ? 'border-red-500 ring-red-500/50'
                          : 'border-border focus:ring-primary/50 focus:border-primary'
                          }`}
                      >
                        <Select.Value />
                        <Select.Icon>
                          <ChevronDown className="h-4 w-4" />
                        </Select.Icon>
                      </Select.Trigger>
                      <Select.Portal>
                        <Select.Content
                          className="bg-card border border-border rounded-xl shadow-lg z-50"
                          position="popper"
                          sideOffset={5}
                        >
                          <Select.Viewport className="p-2 max-h-40 overflow-y-auto">
                            {['02', '031', '032', '033', '041', '042', '043', '044', '051', '052', '053', '054', '055', '061', '062', '063', '064'].map(code => (
                              <Select.Item
                                key={code}
                                value={code}
                                className="relative flex items-center px-3 py-2 rounded-md text-sm hover:bg-primary/10 focus:outline-none cursor-pointer"
                              >
                                <Select.ItemText>{code}</Select.ItemText>
                                <Select.ItemIndicator className="absolute right-2 inline-flex items-center">
                                  <Check className="h-4 w-4" />
                                </Select.ItemIndicator>
                              </Select.Item>
                            ))}
                          </Select.Viewport>
                        </Select.Content>
                      </Select.Portal>
                    </Select.Root>
                    <input
                      type="text"
                      placeholder="0000"
                      name="phoneMiddle"
                      value={companyForm.phoneMiddle}
                      onChange={handleCompanyChange}
                      maxLength={4}
                      className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${companyErrors.phone
                        ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                        : 'border-border focus:ring-primary/50 focus:border-primary'
                        }`}
                    />
                    <input
                      type="text"
                      placeholder="0000"
                      name="phoneEnd"
                      value={companyForm.phoneEnd}
                      onChange={handleCompanyChange}
                      maxLength={4}
                      className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${companyErrors.phone
                        ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                        : 'border-border focus:ring-primary/50 focus:border-primary'
                        }`}
                    />
                  </div>
                  {companyErrors.phone && <p className="text-red-500 text-xs mt-1">{companyErrors.phone}</p>}
                </div>

                <div>
                  <label className="block text-sm mb-1.5">사업장 주소</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="주소를 검색해주세요"
                      name="address"
                      value={companyForm.address}
                      readOnly
                      onClick={() => setIsAddressModalOpen(true)}

                      className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all cursor-pointer ${companyErrors.address
                        ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                        : 'border-border focus:ring-primary/50 focus:border-primary'
                        }`}
                    />
                  </div>
                  {companyErrors.address && <p className="text-red-500 text-xs mt-1">{companyErrors.address}</p>}
                </div>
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
                onClick={handleCompanySubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? '가입 중...' : '가입하기'}
              </SSoKButton>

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
      <AddressSearchModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        onComplete={handleAddressComplete}
      />
    </div>
  );
}
