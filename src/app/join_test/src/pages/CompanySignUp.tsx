import React, { useState } from 'react';
import { User, Building, Mail, Lock, Phone, MapPin, FileText, ChevronLeft, Check } from 'lucide-react';
import { SSoKButton } from '../components/SSoKButton';
import { motion } from 'motion/react';

interface CompanyFormData {
  companyName: string;
  businessNumber: string;
  representativeName: string;
  emailId: string;
  emailDomain: string;
  password: string;
  passwordConfirm: string;
  phone: string;
  address: string;
}

interface FormErrors {
  [key: string]: string;
}

interface CompanySignUpProps {
  onBack?: () => void;
}

export default function CompanySignUp({ onBack }: CompanySignUpProps) {
  const [companyForm, setCompanyForm] = useState<CompanyFormData>({
    companyName: '',
    businessNumber: '',
    representativeName: '',
    emailId: '',
    emailDomain: '',
    password: '',
    passwordConfirm: '',
    phone: '',
    address: '',
  });
  const [companyErrors, setCompanyErrors] = useState<FormErrors>({});
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [termsError, setTermsError] = useState('');

  const validateEmail = (emailId: string, emailDomain: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(`${emailId}@${emailDomain}`);
  };

  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^01[0-9]-\d{4}-\d{4}$/;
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
        // 도메인이 선택되었을 때만 전체 이메일 형식 검증
        if (companyForm.emailDomain && !validateEmail(value, companyForm.emailDomain)) {
          return '올바른 이메일 형식이 아닙니다';
        }
        return '';
      case 'emailDomain':
        if (!value.trim()) return '이메일을 입력해주세요';
        // ID가 입력되었을 때만 전체 이메일 형식 검증
        if (companyForm.emailId && !validateEmail(companyForm.emailId, value)) {
          return '올바른 이메일 형식이 아닙니다';
        }
        return '';
      case 'password':
        if (!value) return '비밀번호를 입력해주세요';
        if (value.length < 8) return '비밀번호는 8자 이상이어야 합니다';
        if (value.length > 12) return '비밀번호는 12자 이하여야 합니다';
        
        // 영문 소문자 체크
        if (!/[a-z]/.test(value)) return '영문 소문자를 포함해야 합니다';
        
        // 숫자 체크
        if (!/[0-9]/.test(value)) return '숫자를 포함해야 합니다';
        
        // 허용된 특수문자 체크
        const allowedSpecialChars = /[!@#$%^&*()\-_=+?.]/;
        const hasSpecialChar = allowedSpecialChars.test(value);
        
        if (!hasSpecialChar) return '특수문자를 1개 이상 포함해야 합니다';
        
        // 허용되지 않은 문자 체크
        const validChars = /^[a-z0-9!@#$%^&*()\-_=+?.]+$/;
        if (!validChars.test(value)) return '사용가능한 특수문자는 !@#$%^&*()-_=+?. 입니다';
        
        return '';
      case 'passwordConfirm':
        if (!value) return '��밀번호 확인을 입력해주세요';
        if (value !== companyForm.password) return '비밀번호가 일치하지 않습니다';
        return '';
      case 'phone':
        if (!value.trim()) return '전화번호를 입력해주세요';
        if (!validatePhone(value)) return '올바른 전화번호 형식이 아닙니다 (예: 02-0000-0000)';
        return '';
      case 'address':
        if (!value.trim()) return '사업장 주소를 입력해주세요';
        return '';
      default:
        return '';
    }
  };

  const handleCompanyChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // 전화번호 자동 하이픈 추가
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
      
      setCompanyForm(prev => ({ ...prev, [name]: formatted }));
      const error = validateCompanyField(name, formatted);
      setCompanyErrors(prev => ({ ...prev, [name]: error }));
      return;
    }
    
    // 사업자등록번호 자동 하이픈 추가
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
    
    // 이메일 관련 필드는 양쪽 모두 재검증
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

  const handleCompanySubmit = () => {
    const errors: FormErrors = {};
    Object.keys(companyForm).forEach(key => {
      const error = validateCompanyField(key, companyForm[key as keyof CompanyFormData]);
      if (error) errors[key] = error;
    });

    setCompanyErrors(errors);

    if (Object.keys(errors).length === 0 && agreedToTerms) {
      console.log('업체회원 가입:', companyForm);
      alert('가입이 완료되었습니다!');
    } else if (!agreedToTerms) {
      setTermsError('이용약관 및 개인정보처리방침에 동의해야 합니다');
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
      <div className="max-w-2xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="mb-6">
            <div className="flex flex-col items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <Building className="w-6 h-6 text-primary" />
              </div>
              <div className="text-center">
                <h2 className="text-2xl mb-1">업체회원 가입</h2>
                <p className="text-sm text-muted">SSoK 서비스에 오신 것을 환영합니다</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl shadow-lg p-6 border border-border">
            <div className="space-y-4">{/* 3에서 4로 변경 */}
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
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                      companyErrors.companyName 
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
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                      companyErrors.businessNumber 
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
                  className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                    companyErrors.representativeName 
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
                      className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                        companyErrors.emailId 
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
                      className={`w-full pl-3 pr-8 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                        companyErrors.emailDomain 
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
                    placeholder="8~12자"
                    name="password"
                    value={companyForm.password}
                    onChange={handleCompanyChange}
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                      companyErrors.password 
                        ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500' 
                        : 'border-border focus:ring-primary/50 focus:border-primary'
                    }`}
                  />
                  {companyErrors.password && <p className="text-red-500 text-xs mt-1">{companyErrors.password}</p>}
                  {!companyErrors.password && (
                    <p className="text-muted text-xs mt-1">
                      영문 소문자, 숫자, 일부 특수문자 총 8~12자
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
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                      companyErrors.passwordConfirm 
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
                  <input
                    type="tel"
                    placeholder="02-0000-0000"
                    name="phone"
                    value={companyForm.phone}
                    onChange={handleCompanyChange}
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                      companyErrors.phone 
                        ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500' 
                        : 'border-border focus:ring-primary/50 focus:border-primary'
                    }`}
                  />
                  {companyErrors.phone && <p className="text-red-500 text-xs mt-1">{companyErrors.phone}</p>}
                </div>

                <div>
                  <label className="block text-sm mb-1.5">사업장 주소</label>
                  <input
                    type="text"
                    placeholder="서울시 강남구..."
                    name="address"
                    value={companyForm.address}
                    onChange={handleCompanyChange}
                    className={`w-full px-3 py-2.5 rounded-xl border bg-background focus:outline-none focus:ring-2 transition-all ${
                      companyErrors.address 
                        ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500' 
                        : 'border-border focus:ring-primary/50 focus:border-primary'
                    }`}
                  />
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

              <SSoKButton variant="primary" className="w-full mt-4" onClick={handleCompanySubmit}>
                가입하기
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
    </div>
  );
}