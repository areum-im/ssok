'use client';

import React, { useState } from 'react';
import { updateMyProfile } from '@/app/api/userService';
import { UserUpdateRequest } from '@/types';
import { useAuth } from '@/context/AuthContext';
import {
  Clock,
  Award,
  Edit2,
  HelpCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ImageIcon,
  Star,
  Eye,
  Phone
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';
import { SSoKTimePicker } from '@/components/design-system/SSoKTimePicker';

interface Feature {
  icon: any;
  title: string;
  description: string;
}

interface Certification {
  name: string;
  date: string;
  renewal: string;
}

interface FAQ {
  question: string;
  answer: string;
}

interface Portfolio {
  id: number;
  title: string;
  type: string;
  size: string;
  date: string;
  rating: number;
  review: string;
  imageUrl: string;
}

interface AccountSettings {
  autoResponse: boolean;
  autoResponseMessage: string;
  businessHoursStart: string;
  businessHoursEnd: string;
  weekendHoursStart: string;
  weekendHoursEnd: string;
  closedDays: string[];
}

interface ProfileBasicInfoProps {
  companyName: string;
  phone: string;
  businessHours: string;
  introduction: string;
  features: Feature[];
  certificationsWithDate: Certification[];
  faqs: FAQ[];
  portfolio: Portfolio[];
  accountSettings: AccountSettings;
  setAccountSettings: React.Dispatch<React.SetStateAction<any>>;
  onNavigate: (page: string) => void;
}

export function ProfileBasicInfo({
  companyName: initialCompanyName,
  phone: initialPhone,
  businessHours: initialBusinessHours,
  introduction,
  features,
  certificationsWithDate,
  faqs,
  portfolio,
  accountSettings,
  setAccountSettings,
  onNavigate
}: ProfileBasicInfoProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // 영업시간 파싱
  const parseBusinessHours = (hours: string) => {
    // "09:00 ~ 18:00" 형식 파싱
    if (hours && hours.includes('~')) {
      const [start, end] = hours.split('~').map(t => t.trim());
      return { weekdayStart: start, weekdayEnd: end };
    }
    return { weekdayStart: '08:00', weekdayEnd: '20:00' };
  };

  const parsedHours = parseBusinessHours(initialBusinessHours);
  const [weekdayStart, setWeekdayStart] = useState(parsedHours.weekdayStart);
  const [weekdayEnd, setWeekdayEnd] = useState(parsedHours.weekdayEnd);
  const [weekendStart, setWeekendStart] = useState('09:00');
  const [weekendEnd, setWeekendEnd] = useState('18:00');
  const [contactState, setContactState] = useState(initialPhone);
  const [companyName, setCompanyName] = useState(initialCompanyName);
  const [introductionState, setIntroductionState] = useState(introduction);
  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const [isEditingHours, setIsEditingHours] = useState(false);
  const [contactError, setContactError] = useState('');

  const autoFormatPhoneNumber = (value: string): string => {
    const numbers = value.replace(/[^\d]/g, '');

    if (numbers.startsWith('02')) {
      if (numbers.length <= 2) return numbers;
      if (numbers.length <= 5) return `${numbers.slice(0, 2)}-${numbers.slice(2)}`;
      if (numbers.length <= 9) return `${numbers.slice(0, 2)}-${numbers.slice(2, numbers.length - 4)}-${numbers.slice(numbers.length - 4)}`;
      return `${numbers.slice(0, 2)}-${numbers.slice(2, 6)}-${numbers.slice(6, 10)}`;
    } else if (numbers.startsWith('0')) {
      if (numbers.length <= 3) return numbers;
      if (numbers.length <= 7) return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
      if (numbers.length <= 10) return `${numbers.slice(0, 3)}-${numbers.slice(3, numbers.length - 4)}-${numbers.slice(numbers.length - 4)}`;
      return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
    }
    return numbers;
  };

  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^(01[0-9]-\d{4}-\d{4}|0\d{1,2}-\d{3,4}-\d{4})$/;
    return phoneRegex.test(phone);
  };

  const { updateUser } = useAuth();

  const handleEditCompany = () => {
    setIsEditingCompany(!isEditingCompany);
  };

  const handleSaveCompany = async () => {
    try {
      const updateData: UserUpdateRequest = {
        companyName: companyName,
        longDescription: introductionState
      };

      const updatedUser = await updateMyProfile(updateData);

      // AuthContext의 사용자 정보 즉시 업데이트
      updateUser(updatedUser);

      setIsEditingCompany(false);

      alert('변경사항을 저장하였습니다!');
    } catch (error) {
      console.error('업체 정보 저장 실패:', error);
      alert('저장에 실패했습니다. 다시 시도해주세요.');
    }
  };

  const handleCancelCompany = () => {
    setCompanyName('SSoK 파트너스');
    setIntroductionState('고객 만족을 최우선으로 하는 전문 이사 업체입니다. 안전하고 신속한 서비스를 제공합니다.');
    setIsEditingCompany(false);
  };

  const handleEditClick = () => {
    setIsEditingHours(!isEditingHours);
  };

  const handleSaveHours = () => {
    console.log('변경사항 저장:', { contact: contactState, weekdayStart, weekdayEnd, weekendStart, weekendEnd });
    setIsEditingHours(false);
    alert('변경사항을 저장하였습니다!');
  };

  const handleCancelHours = () => {
    setWeekdayStart('08:00');
    setWeekdayEnd('20:00');
    setWeekendStart('09:00');
    setWeekendEnd('18:00');
    setContactState('02-1234-5678');
    setIsEditingHours(false);
  };

  return (
    <div className="space-y-6">
      {/* 업체 소개 - 전체 너비 */}
      <SSoKCard>
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2
              className="text-[#1E293B] text-xl mb-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              업체 소개
            </h2>
            <p className="text-[#64748B] text-sm">
              업체의 기본 정보와 주요 특징을 관리합니다
            </p>
          </div>
          <SSoKButton variant="ghost" onClick={handleEditCompany}>
            <Edit2 className="w-4 h-4 mr-1.5" />
            {isEditingCompany ? '취소' : '수정'}
          </SSoKButton>
        </div>

        {/* 좌우 분할: 좌측 - 업체 정보, 우측 - 주요 특징 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 좌측: 업체명 + 소개글 */}
          <div className="space-y-4">
            {/* 업체명 */}
            <div>
              <label className="block text-[#64748B] text-sm mb-2">
                업체명
              </label>
              {isEditingCompany ? (
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
                  placeholder="업체명을 입력하세요"
                />
              ) : (
                <div className="text-[#1E293B] text-lg font-medium">
                  {companyName}
                </div>
              )}
            </div>

            {/* 업체 소개글 */}
            <div>
              <label className="block text-[#64748B] text-sm mb-2">
                업체 소개글
              </label>
              {isEditingCompany ? (
                <textarea
                  value={introductionState}
                  onChange={(e) => setIntroductionState(e.target.value)}
                  rows={10}
                  className="w-full px-4 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all resize-none"
                  placeholder="업체 소개글을 입력하세요"
                />
              ) : (
                <p className="text-[#64748B] leading-relaxed">
                  {introductionState}
                </p>
              )}
            </div>
          </div>

          {/* 우측: 주요 특징 + 저장/취소 버튼 */}
          <div className="flex flex-col justify-between">
            <div>
              <h3 className="text-[#1E293B] text-base font-medium mb-3">
                주요 특징
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {features.map((feature, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 bg-[#F8FAFC] rounded-xl"
                  >
                    <div className="p-2 bg-[#6366F1]/10 rounded-xl flex-shrink-0">
                      <feature.icon className="w-4 h-4 text-[#6366F1]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4
                        className="text-[#1E293B] text-sm mb-0.5"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        {feature.title}
                      </h4>
                      <p className="text-[#64748B] text-xs line-clamp-2">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 저장/취소 버튼 - 우측 하단 */}
            {isEditingCompany && (
              <div className="flex gap-3 justify-end mt-4">
                <SSoKButton variant="ghost" onClick={handleCancelCompany}>
                  취소
                </SSoKButton>
                <SSoKButton variant="primary" onClick={handleSaveCompany}>
                  저장
                </SSoKButton>
              </div>
            )}
          </div>
        </div>
      </SSoKCard>

      {/* 영업정보 & 인증 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 영업정보 */}
        <SSoKCard className="h-full">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2
                className="text-[#1E293B] text-xl flex items-center gap-2 mb-2"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <Phone className="w-5 h-5 text-[#6366F1]" />
                영업정보
              </h2>
              <p className="text-[#64748B] text-sm">
                연락처 및 영업시간을 관리합니다
              </p>
            </div>
            <SSoKButton variant="ghost" onClick={handleEditClick}>
              <Edit2 className="w-4 h-4 mr-1.5" />
              수정
            </SSoKButton>
          </div>

          {/* 대표 전화번호 */}
          <div className="mb-6">
            <div className="p-4 bg-[#F8FAFC] rounded-xl">
              <label className="block text-[#64748B] text-sm mb-2">
                대표 전화번호
              </label>
              <input
                type="tel"
                value={contactState}
                onChange={(e) => {
                  const formatted = autoFormatPhoneNumber(e.target.value);
                  setContactState(formatted);

                  // 유효성 검증
                  if (formatted && !validatePhone(formatted)) {
                    setContactError('올바른 전화번호 형식이 아닙니다 (예: 010-1234-5678, 02-123-4567)');
                  } else {
                    setContactError('');
                  }
                }}
                placeholder="예: 010-1234-5678, 02-123-4567"
                disabled={!isEditingHours}
                className={`w-full px-4 py-2.5 bg-white border rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 transition-all disabled:opacity-50 ${contactError
                  ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                  : 'border-[#E2E8F0] focus:ring-[#6366F1]/50 focus:border-[#6366F1]'
                  }`}
              />
              {contactError && (
                <p className="text-red-500 text-xs mt-1">{contactError}</p>
              )}
            </div>
          </div>

          {/* 평일 영업시간 */}
          <div className="space-y-4">
            <div className="p-4 bg-[#F8FAFC] rounded-xl">
              <label className="block text-[#64748B] text-sm mb-3">
                평일 영업시간
              </label>
              {isEditingHours ? (
                // 수정 모드: 드롭다운
                <div className="flex items-center gap-3">
                  <SSoKTimePicker
                    value={weekdayStart}
                    onChange={setWeekdayStart}
                  />
                  <span className="text-[#64748B]">~</span>
                  <SSoKTimePicker
                    value={weekdayEnd}
                    onChange={setWeekdayEnd}
                  />
                </div>
              ) : (
                // 읽기 모드: 텍스트
                <div className="flex items-center gap-3 px-4 py-2.5 text-[#1E293B] text-lg font-medium h-[42px]">
                  {weekdayStart} ~ {weekdayEnd}
                </div>
              )}
            </div>

            {/* 주말 영업시간 */}
            <div className="p-4 bg-[#F8FAFC] rounded-xl">
              <label className="block text-[#64748B] text-sm mb-3">
                주말 영업시간
              </label>
              {isEditingHours ? (
                // 수정 모드: 드롭다운
                <div className="flex items-center gap-3">
                  <SSoKTimePicker
                    value={weekendStart}
                    onChange={setWeekendStart}
                  />
                  <span className="text-[#64748B]">~</span>
                  <SSoKTimePicker
                    value={weekendEnd}
                    onChange={setWeekendEnd}
                  />
                </div>
              ) : (
                // 읽기 모드: 텍스트
                <div className="flex items-center gap-3 px-4 py-2.5 text-[#1E293B] text-lg font-medium h-[42px]">
                  {weekendStart} ~ {weekendEnd}
                </div>
              )}
            </div>
          </div>

          {/* 저장/취소 버튼 */}
          {
            isEditingHours && (
              <div className="flex gap-3 mt-6 justify-end">
                <SSoKButton variant="ghost" onClick={handleCancelHours}>
                  취소
                </SSoKButton>
                <SSoKButton variant="primary" onClick={handleSaveHours}>
                  저장
                </SSoKButton>
              </div>
            )
          }
        </SSoKCard>

        {/* 보유 인증 현황 */}
        <SSoKCard className="h-full">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2
                className="text-[#1E293B] text-xl flex items-center gap-2 mb-2"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <Award className="w-5 h-5 text-[#6366F1]" />
                보유 인증 현황
              </h2>
              <p className="text-[#64748B] text-sm">
                고객에게 노출되는 인증 정보입니다
              </p>
            </div>
            <SSoKButton variant="ghost">
              <Edit2 className="w-4 h-4 mr-1.5" />
              수정
            </SSoKButton>
          </div>
          <div className="space-y-3">
            {certificationsWithDate.map((cert, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-[#F8FAFC] rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#6366F1] flex-shrink-0" />
                  <span className="text-[#1E293B] text-sm">{cert.name}</span>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[#64748B] text-xs">취득: {cert.date}</span>
                  <span className="text-[#64748B] text-xs">{cert.renewal}</span>
                </div>
              </div>
            ))}
          </div>
        </SSoKCard>
      </div>

      {/* FAQ & 포트폴리오 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 자주 묻는 질문 */}
        <SSoKCard className="h-full">
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-[#1E293B] text-xl flex items-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <HelpCircle className="w-5 h-5 text-[#6366F1]" />
              자주 묻는 질문
            </h2>
            <SSoKButton variant="ghost">
              <Edit2 className="w-4 h-4 mr-1.5" />
              관리
            </SSoKButton>
          </div>
          <div className="space-y-2">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="border border-[#E2E8F0] rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                  className="w-full flex items-center justify-between p-4 bg-white hover:bg-[#F8FAFC] transition-colors text-left"
                >
                  <span
                    className="text-[#1E293B] pr-2 text-sm"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {faq.question}
                  </span>
                  {openFaqIndex === index ? (
                    <ChevronUp className="w-5 h-5 text-[#6366F1] flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#64748B] flex-shrink-0" />
                  )}
                </button>
                <motion.div
                  initial={false}
                  animate={{
                    height: openFaqIndex === index ? 'auto' : 0,
                    opacity: openFaqIndex === index ? 1 : 0
                  }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 pt-0 text-[#64748B] text-sm bg-white leading-relaxed">
                    {faq.answer}
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </SSoKCard>

        {/* 포트폴리오 (완료 사례) */}
        <SSoKCard className="h-full">
          <div className="flex items-center justify-between mb-6">
            <h2
              className="text-[#1E293B] text-xl flex items-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <ImageIcon className="w-5 h-5 text-[#6366F1]" />
              포트폴리오
            </h2>
            <SSoKButton
              variant="ghost"
              onClick={() => onNavigate('portfolio')}
            >
              <Eye className="w-4 h-4 mr-1.5" />
              전체 관리
            </SSoKButton>
          </div>

          {/* 포트폴리오 통계 */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-[#F8FAFC] rounded-xl">
              <div className="text-[#64748B] text-sm mb-1">등록된 포트폴리오</div>
              <div
                className="text-[#6366F1] text-2xl"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                {portfolio.length}건
              </div>
            </div>
            <div className="text-center p-4 bg-[#F8FAFC] rounded-xl">
              <div className="text-[#64748B] text-sm mb-1">평균 평점</div>
              <div
                className="text-amber-500 text-2xl flex items-center justify-center gap-1"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <Star className="w-5 h-5 fill-amber-500" />
                {(portfolio.reduce((sum, item) => sum + item.rating, 0) / portfolio.length).toFixed(1)}
              </div>
            </div>
            <div className="text-center p-4 bg-[#F8FAFC] rounded-xl">
              <div className="text-[#64748B] text-sm mb-1">최근 프로젝트</div>
              <div
                className="text-[#1E293B] text-2xl"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                {portfolio[0]?.date.substring(5)}
              </div>
            </div>
          </div>

          {/* 대표 포트폴리오 썸네일 미리보기 (최대 3개) */}
          <div className="mb-6">
            <div className="text-[#64748B] text-sm mb-3">대표 포트폴리오</div>
            <div className="grid grid-cols-3 gap-3">
              {portfolio.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer border border-[#E2E8F0] hover:border-[#6366F1] transition-all"
                  onClick={() => onNavigate('portfolio')}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                    <div className="text-white text-sm line-clamp-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      {item.title}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SSoKCard>
      </div>
    </div>
  );
}
