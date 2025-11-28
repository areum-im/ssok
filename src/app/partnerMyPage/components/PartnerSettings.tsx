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
  profileImageUrl?: string;
  longDescription?: string;
  workingHours?: string;
  serviceArea?: string;
  experience?: string;
  teamSize?: string;
  insurance?: string;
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
  const [longDescription, setLongDescription] = useState(partner.longDescription || '');
  const [workingHours, setWorkingHours] = useState(partner.workingHours || '');
  const [serviceArea, setServiceArea] = useState(partner.serviceArea || '');
  const [experience, setExperience] = useState(partner.experience || '');
  const [teamSize, setTeamSize] = useState(partner.teamSize || '');
  const [insurance, setInsurance] = useState(partner.insurance || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 프로필 이미지 상태
  const [profileImageUrl, setProfileImageUrl] = useState(partner.profileImageUrl || '');
  const [imagePreview, setImagePreview] = useState(partner.profileImageUrl || '');

  // 서브 탭 상태 (기본정보/상세정보)
  const [activeSubTab, setActiveSubTab] = useState<'basic' | 'detail'>('basic');

  // 이미지 업로드 핸들러 (Base64)
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 파일 크기 검증 (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('이미지 크기는 5MB 이하여야 합니다.');
      return;
    }

    // 이미지 타입 검증
    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드 가능합니다.');
      return;
    }

    // Base64로 변환
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setProfileImageUrl(base64String);
      setImagePreview(base64String);
    };
    reader.readAsDataURL(file);
  };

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
        profileImageUrl: profileImageUrl || undefined,
        longDescription: longDescription || undefined,
        workingHours: workingHours || undefined,
        serviceArea: serviceArea || undefined,
        experience: experience || undefined,
        teamSize: teamSize || undefined,
        insurance: insurance || undefined,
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
    setProfileImageUrl(partner.profileImageUrl || '');
    setImagePreview(partner.profileImageUrl || '');
    setLongDescription(partner.longDescription || '');
    setWorkingHours(partner.workingHours || '');
    setServiceArea(partner.serviceArea || '');
    setExperience(partner.experience || '');
    setTeamSize(partner.teamSize || '');
    setInsurance(partner.insurance || '');
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h2 className="text-2xl">업체 정보 수정</h2>

      {/* 서브 탭 네비게이션 */}
      <div className="flex gap-2 border-b border-border">
        <button
          onClick={() => setActiveSubTab('basic')}
          className={`px-6 py-3 font-medium transition-colors relative ${
            activeSubTab === 'basic'
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          기본 정보
          {activeSubTab === 'basic' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>
        <button
          onClick={() => setActiveSubTab('detail')}
          className={`px-6 py-3 font-medium transition-colors relative ${
            activeSubTab === 'detail'
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          상세 정보
          {activeSubTab === 'detail' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>
      </div>

      {/* 기본 정보 탭 */}
      {activeSubTab === 'basic' && (
        <SSoKCard className="p-6">
          <h3 className="text-lg font-semibold mb-4">기본 정보</h3>
        <div className="space-y-4">
          {/* 프로필 이미지 업로드 */}
          <div>
            <label className="block text-sm mb-2">프로필 이미지</label>
            <div className="flex items-center gap-4">
              {/* 이미지 미리보기 */}
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-border bg-accent/20 flex items-center justify-center">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="프로필 미리보기"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-4xl">🏢</span>
                )}
              </div>
              {/* 업로드 버튼 */}
              <div className="flex-1">
                <label className="cursor-pointer inline-block">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <span className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                    이미지 선택
                  </span>
                </label>
                <p className="text-xs text-muted-foreground mt-2">
                  권장 크기: 200x200px, 최대 5MB
                </p>
              </div>
            </div>
          </div>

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
              placeholder="123-45-67890"
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
        </div>
        </SSoKCard>
      )}

      {/* 상세 정보 탭 */}
      {activeSubTab === 'detail' && (
        <SSoKCard className="p-6">
          <h3 className="text-lg font-semibold mb-4">상세 정보</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-2">업체 소개</label>
            <textarea
              value={longDescription}
              onChange={(e) => setLongDescription(e.target.value)}
              placeholder="업체에 대한 상세한 소개를 작성해주세요."
              rows={5}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">영업 시간</label>
            <input
              type="text"
              value={workingHours}
              onChange={(e) => setWorkingHours(e.target.value)}
              placeholder="예: 평일 09:00 - 18:00, 주말 휴무"
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">서비스 지역</label>
            <input
              type="text"
              value={serviceArea}
              onChange={(e) => setServiceArea(e.target.value)}
              placeholder="예: 서울 전지역, 경기도 일부"
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">경력</label>
            <input
              type="text"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="예: 10년"
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">팀 규모</label>
            <input
              type="text"
              value={teamSize}
              onChange={(e) => setTeamSize(e.target.value)}
              placeholder="예: 5명"
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">보험</label>
            <input
              type="text"
              value={insurance}
              onChange={(e) => setInsurance(e.target.value)}
              placeholder="예: 손해배상보험 1억원"
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
        </div>
        </SSoKCard>
      )}

      {/* 비밀번호 변경 섹션 (항상 표시) */}
      <SSoKCard className="p-6">
        <h3 className="text-lg font-semibold mb-4">비밀번호 변경</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-2">새 비밀번호 (선택사항)</label>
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
        </div>
      </SSoKCard>

      <div className="flex gap-3 sticky bottom-4 bg-background/80 backdrop-blur-sm p-4 rounded-xl border border-border">
        <SSoKButton
          variant="primary"
          className="flex-1"
          onClick={handleSave}
          disabled={isSubmitting}
        >
          {isSubmitting ? '저장 중...' : '모든 정보 저장하기'}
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
  );
}
