'use client';

import React from 'react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';

interface PartnerData {
  companyName: string;
  email: string;
  phone: string;
  address: string;
  businessNumber: string;
}

interface PartnerSettingsProps {
  partner: PartnerData;
  newPassword: string;
  setNewPassword: (password: string) => void;
  confirmPassword: string;
  setConfirmPassword: (password: string) => void;
  passwordError: string;
  passwordStrength: 'weak' | 'medium' | 'strong' | null;
  handlePasswordChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleConfirmPasswordChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  getStrengthColor: () => string;
  getStrengthText: () => string;
}

export default function PartnerSettings({
  partner,
  newPassword,
  confirmPassword,
  passwordError,
  passwordStrength,
  handlePasswordChange,
  handleConfirmPasswordChange,
  getStrengthColor,
  getStrengthText
}: PartnerSettingsProps) {
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h2 className="text-2xl">업체 정보 수정</h2>

      <SSoKCard className="p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-2">업체명</label>
            <input
              type="text"
              defaultValue={partner.companyName}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">이메일</label>
            <input
              type="email"
              defaultValue={partner.email}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">전화번호</label>
            <input
              type="tel"
              defaultValue={partner.phone}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">사업장 주소</label>
            <input
              type="text"
              defaultValue={partner.address}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">사업자 등록번호</label>
            <input
              type="text"
              defaultValue={partner.businessNumber}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">비밀번호 변경</label>
            <input
              type="password"
              placeholder="새 비밀번호"
              value={newPassword}
              onChange={handlePasswordChange}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all mb-2"
            />
            <input
              type="password"
              placeholder="비밀번호 확인"
              value={confirmPassword}
              onChange={handleConfirmPasswordChange}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
            {passwordError && (
              <p className="text-sm text-error mt-2">{passwordError}</p>
            )}
            {passwordStrength && !passwordError && (
              <div className="mt-2">
                <div className="w-full h-2 rounded-full bg-border overflow-hidden">
                  <div
                    className={`h-full ${getStrengthColor()} transition-all duration-300`}
                    style={{
                      width: passwordStrength === 'weak' ? '33%' : passwordStrength === 'medium' ? '66%' : '100%'
                    }}
                  />
                </div>
                <p className="text-sm text-muted mt-1">비밀번호 강도: {getStrengthText()}</p>
              </div>
            )}
          </div>
          <div className="flex gap-3 pt-4">
            <SSoKButton variant="primary" className="flex-1">
              저장하기
            </SSoKButton>
            <SSoKButton variant="outline">
              취소
            </SSoKButton>
          </div>
        </div>
      </SSoKCard>

      <SSoKCard className="p-6">
        <h3 className="text-base mb-3">업체 소개</h3>
        <textarea
          placeholder="업체를 소개하는 내용을 작성하세요"
          rows={6}
          className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
          defaultValue="20년 경력의 전문 이사팀이 안전하고 빠르게 이사를 도와드립니다. 가구 보호를 위한 전문 포장재를 사용하며, 고객 만족을 최우선으로 생각합니다."
        />
        <SSoKButton variant="primary" className="w-full mt-4">
          저장하기
        </SSoKButton>
      </SSoKCard>
    </div>
  );
}
