'use client';

import React, { useState } from 'react';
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
  Eye
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SSoKCard } from '@/components/SSoKCard';
import { SSoKButton } from '@/components/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';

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

  return (
    <div className="space-y-6">
      {/* 업체 소개 & 영업시간 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 업체 소개 */}
        <SSoKCard>
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-[#1E293B] text-xl"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              업체 소개
            </h2>
            <SSoKButton variant="ghost">
              <Edit2 className="w-4 h-4 mr-1.5" />
              수정
            </SSoKButton>
          </div>
          <p className="text-[#64748B] leading-relaxed mb-6">
            {introduction}
          </p>

          {/* 주요 특징 */}
          <div className="space-y-3">
            {features.map((feature, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-4 bg-[#F8FAFC] rounded-xl"
              >
                <div className="p-2 bg-[#6366F1]/10 rounded-xl">
                  <feature.icon className="w-5 h-5 text-[#6366F1]" />
                </div>
                <div>
                  <h3
                    className="text-[#1E293B] mb-1"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {feature.title}
                  </h3>
                  <p className="text-[#64748B] text-sm">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </SSoKCard>

        {/* 영업시간 */}
        <SSoKCard>
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-[#1E293B] text-xl flex items-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <Clock className="w-5 h-5 text-[#6366F1]" />
              영업시간
            </h2>
            <SSoKButton variant="ghost">
              <Edit2 className="w-4 h-4 mr-1.5" />
              수정
            </SSoKButton>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-[#F8FAFC] rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[#64748B] text-sm">평일 영업시간</span>
                <SSoKBadge variant="primary">운영중</SSoKBadge>
              </div>
              <div
                className="text-[#1E293B] text-xl"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                {accountSettings.businessHoursStart} - {accountSettings.businessHoursEnd}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[#64748B] text-sm mb-1.5">
                  시작 시간
                </label>
                <input
                  type="time"
                  value={accountSettings.businessHoursStart}
                  onChange={(e) => setAccountSettings((prev: any) => ({ ...prev, businessHoursStart: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
                />
              </div>
              <div>
                <label className="block text-[#64748B] text-sm mb-1.5">
                  종료 시간
                </label>
                <input
                  type="time"
                  value={accountSettings.businessHoursEnd}
                  onChange={(e) => setAccountSettings((prev: any) => ({ ...prev, businessHoursEnd: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
                />
              </div>
            </div>

            <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
              <p className="text-[#64748B] text-sm">
                💡 영업시간은 고객에게 노출되며, 이 시간대에 견적 요청 알림을 받게 됩니다.
              </p>
            </div>
          </div>
        </SSoKCard>
      </div>

      {/* 인증 및 자격, FAQ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 인증 및 자격 */}
        <SSoKCard>
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-[#1E293B] text-xl flex items-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <Award className="w-5 h-5 text-[#6366F1]" />
              인증 및 자격
            </h2>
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

        {/* 자주 묻는 질문 */}
        <SSoKCard>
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
      </div>

      {/* 포트폴리오 (완료 사례) */}
      <SSoKCard>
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

        {/* 포트폴리오 페이지로 이동 버튼 */}
        <SSoKButton
          variant="ghost"
          className="w-full"
          onClick={() => onNavigate('portfolio')}
        >
          <ImageIcon className="w-4 h-4 mr-2" />
          포트폴리오 전체 보기 및 관리
          <span className="ml-auto text-[#64748B]">→</span>
        </SSoKButton>
      </SSoKCard>
    </div>
  );
}
