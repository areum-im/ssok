'use client';

import React from 'react';
import { Lock, Shield } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';

export function SettingsSecurity() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <SSoKCard className="flex flex-col">
        <h2
          className="text-[#1E293B] text-xl mb-3"
          style={{ fontFamily: 'GmarketSans, sans-serif' }}
        >
          비밀번호 변경
        </h2>
        <div className="space-y-3 flex-1 flex flex-col">
          <div>
            <label className="block text-[#64748B] text-sm mb-1.5">
              현재 비밀번호
            </label>
            <input
              type="password"
              placeholder="현재 비밀번호를 입력하세요"
              className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
            />
          </div>
          <div>
            <label className="block text-[#64748B] text-sm mb-1.5">
              새 비밀번호
            </label>
            <input
              type="password"
              placeholder="새 비밀번호를 입력하세요"
              className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
            />
          </div>
          <div className="mt-auto pt-3">
            <SSoKButton variant="primary" className="w-full">
              <Lock className="w-4 h-4 mr-2" />
              비밀번호 변경
            </SSoKButton>
          </div>
        </div>
      </SSoKCard>

      <SSoKCard className="flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <h2
            className="text-[#1E293B] text-xl"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            2단계 인증
          </h2>
          <SSoKBadge variant="default">비활성</SSoKBadge>
        </div>
        <div className="flex-1 flex flex-col space-y-3">
          <div>
            <p className="text-[#64748B] text-sm">
              계정 보안을 강화하세요
            </p>
          </div>
          <div className="mt-auto pt-3">
            <SSoKButton variant="primary" className="w-full">
              <Shield className="w-4 h-4 mr-2" />
              2단계 인증 설정
            </SSoKButton>
          </div>
        </div>
      </SSoKCard>
    </div>
  );
}
