'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Star,
  Shield,
  MapPin,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  Award,
  Edit2,
  MessageCircle
} from 'lucide-react';
import { SSoKCard } from '@/components/SSoKCard';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';

interface PartnerData {
  logo: string;
  name: string;
  isCertified: boolean;
  isHot: boolean;
  rating: number;
  reviewCount: number;
  completedMoves: number;
  yearsInBusiness: number;
  phone: string;
  email: string;
  businessHours: string;
  address: string;
  responseRate: number;
  avgResponseTime: string;
}

interface ProfileHeaderProps {
  partnerData: PartnerData;
}

export function ProfileHeader({ partnerData }: ProfileHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-6"
    >
      <SSoKCard>
        <div className="flex flex-col lg:flex-row gap-6">
          {/* 좌측: 로고 및 기본 정보 */}
          <div className="flex flex-col md:flex-row gap-6 flex-1">
            {/* 로고 */}
            <div className="relative">
              <div className="w-32 h-32 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center text-6xl flex-shrink-0 shadow-lg">
                {partnerData.logo}
              </div>
              <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center text-[#6366F1] hover:bg-[#F8FAFC] transition-colors border border-[#E2E8F0]">
                <Edit2 className="w-4 h-4" />
              </button>
            </div>

            {/* 업체 정보 */}
            <div className="flex-1 min-w-0">
              <div className="mb-3">
                <div className="flex items-center flex-wrap gap-2 mb-3">
                  <h1
                    className="text-[#1E293B] text-2xl"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {partnerData.name}
                  </h1>
                  {partnerData.isCertified && (
                    <SSoKBadge variant="primary">
                      <Shield className="w-3.5 h-3.5 mr-1" />
                      SSoK인증
                    </SSoKBadge>
                  )}
                  {partnerData.isHot && (
                    <SSoKBadge variant="warning">
                      HOT
                    </SSoKBadge>
                  )}
                </div>

                <div className="flex items-center flex-wrap gap-x-4 gap-y-2 mb-3">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                    <span
                      className="text-[#1E293B] text-lg"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {partnerData.rating}
                    </span>
                    <span className="text-[#64748B] text-sm">
                      ({partnerData.reviewCount}개 리뷰)
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-[#64748B] text-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#6366F1]" />
                    <span>완료 {partnerData.completedMoves}건</span>
                  </div>

                  <div className="flex items-center gap-1 text-[#64748B] text-sm">
                    <Award className="w-4 h-4 text-[#6366F1]" />
                    <span>{partnerData.yearsInBusiness}년차</span>
                  </div>
                </div>
              </div>

              {/* 연락처 정보 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-3 border-t border-[#E2E8F0]">
                <div className="flex items-center gap-2 text-[#64748B] text-sm">
                  <Phone className="w-4 h-4 text-[#6366F1]" />
                  <span>{partnerData.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-[#64748B] text-sm">
                  <Mail className="w-4 h-4 text-[#6366F1]" />
                  <span>{partnerData.email}</span>
                </div>
                <div className="flex items-center gap-2 text-[#64748B] text-sm">
                  <Clock className="w-4 h-4 text-[#6366F1]" />
                  <span>{partnerData.businessHours}</span>
                </div>
                <div className="flex items-center gap-2 text-[#64748B] text-sm">
                  <MapPin className="w-4 h-4 text-[#6366F1]" />
                  <span>{partnerData.address}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 우측: 통계 카드 */}
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 lg:w-48">
            <div className="p-4 bg-[#F8FAFC] rounded-xl text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <MessageCircle className="w-4 h-4 text-[#6366F1]" />
                <span className="text-[#64748B] text-sm">응답률</span>
              </div>
              <p className="text-[#6366F1] text-2xl" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {partnerData.responseRate}%
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] rounded-xl text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Clock className="w-4 h-4 text-[#6366F1]" />
                <span className="text-[#64748B] text-sm">평균 응답</span>
              </div>
              <p className="text-[#6366F1] text-2xl" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {partnerData.avgResponseTime}
              </p>
            </div>
          </div>
        </div>
      </SSoKCard>
    </motion.div>
  );
}
