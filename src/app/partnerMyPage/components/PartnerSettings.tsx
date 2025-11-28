'use client';

import React, { useState } from 'react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { updateMyProfile } from '@/app/api/userService';
import { UserUpdateRequest } from '@/types';
import { useAuth } from '@/context/AuthContext';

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
  onProfileUpdated?: () => void;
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
  getStrengthText,
  onProfileUpdated
}: PartnerSettingsProps) {
  const { updateUser } = useAuth();

  // 폼 상태
  const [companyName, setCompanyName] = useState(partner.companyName);
  const [contact, setContact] = useState(partner.phone);
  const [businessNumber, setBusinessNumber] = useState(partner.businessNumber);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 저장 핸들러
  const handleSave = async () => {
    // 유효성 검사
    if (newPassword && newPassword !== confirmPassword) {
      alert('비밀번호가 일치하지 않습니다.');
      return;
    }

    if (newPassword && passwordStrength === 'weak') {
      alert('더 강력한 비밀번호를 설정해주세요.');
      return;
    }

    try {
      setIsSubmitting(true);

      const updateData: UserUpdateRequest = {
        companyName: companyName || undefined,
        contact: contact || undefined,
        businessRegistrationNumber: businessNumber || undefined,
      };

      // 비밀번호 변경이 있을 경우에만 추가
      if (newPassword && newPassword.trim()) {
        updateData.newPassword = newPassword;
      }

      const updatedUser = await updateMyProfile(updateData);

      // AuthContext의 사용자 정보 즉시 업데이트
      updateUser(updatedUser);

      alert('회원정보가 성공적으로 수정되었습니다!');

      // 프로필 업데이트 콜백 호출
      if (onProfileUpdated) {
        onProfileUpdated();
      }
    } catch (error) {
      console.error('회원정보 수정 실패:', error);
      alert('회원정보 수정에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 취소 핸들러
  const handleCancel = () => {
    setCompanyName(partner.companyName);
    setContact(partner.phone);
    setBusinessNumber(partner.businessNumber);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h2 className="text-2xl">업체 정보 수정</h2>

      <SSoKCard className="p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-2">업체명</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">이메일 (변경 불가)</label>
            <input
              type="email"
              value={partner.email}
              disabled
              className="w-full px-4 py-3 rounded-xl border border-border/30 bg-accent/20 text-foreground/50 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">전화번호</label>
            <input
              type="tel"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">사업자 등록번호</label>
            <input
              type="text"
              value={businessNumber}
              onChange={(e) => setBusinessNumber(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">비밀번호 변경 (선택)</label>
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
            <SSoKButton
              variant="primary"
              className="flex-1"
              onClick={handleSave}
              disabled={isSubmitting}
            >
              {isSubmitting ? '저장 중...' : '저장하기'}
            </SSoKButton>
            <SSoKButton
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              취소
            </SSoKButton>
          </div>
        </div>
      </SSoKCard>
    </div>
  );
}
