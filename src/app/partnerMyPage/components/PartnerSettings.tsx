'use client';

import React, { useState } from 'react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { updateMyProfile } from '@/app/api/userService';
import { UserUpdateRequest } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { REGIONS, TIME_OPTIONS, REGION_DATA } from '@/app/partners/constants/partnerConstants';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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
  // 영업 시간 state (시작/종료 분리)
  const [startTime, setStartTime] = useState(() => {
    if (partner.workingHours && partner.workingHours.includes(' ~ ')) {
      return partner.workingHours.split(' ~ ')[0];
    }
    return '09:00';
  });
  const [endTime, setEndTime] = useState(() => {
    if (partner.workingHours && partner.workingHours.includes(' ~ ')) {
      return partner.workingHours.split(' ~ ')[1];
    }
    return '18:00';
  });
  // 서비스 지역 state (시/도, 구/군 분리)
  const [city, setCity] = useState(() => {
    if (partner.serviceArea) {
      return partner.serviceArea.split(' ')[0];
    }
    return '';
  });
  const [district, setDistrict] = useState(() => {
    if (partner.serviceArea) {
      const parts = partner.serviceArea.split(' ');
      return parts.length > 1 ? parts[1] : '';
    }
    return '';
  });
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

  // 전화번호 자동 포맷팅
  const autoFormatPhoneNumber = (value: string) => {
    const numbers = value.replace(/[^0-9]/g, '');
    let formatted = numbers;
    if (numbers.length <= 3) {
      formatted = numbers;
    } else if (numbers.length <= 7) {
      formatted = numbers.slice(0, 3) + '-' + numbers.slice(3);
    } else {
      formatted = numbers.slice(0, 3) + '-' + numbers.slice(3, 7) + '-' + numbers.slice(7, 11);
    }
    // 지역번호가 2자리인 경우 (02) 처리를 위한 로직 개선
    if (numbers.startsWith('02')) {
      if (numbers.length <= 2) {
        formatted = numbers;
      } else if (numbers.length <= 5) {
        formatted = numbers.slice(0, 2) + '-' + numbers.slice(2);
      } else if (numbers.length <= 9) {
        formatted = numbers.slice(0, 2) + '-' + numbers.slice(2, 5) + '-' + numbers.slice(5); // 02-123-4567
        if (numbers.length === 10) {
          formatted = numbers.slice(0, 2) + '-' + numbers.slice(2, 6) + '-' + numbers.slice(6); // 02-1234-5678
        }
      } else {
        formatted = numbers.slice(0, 2) + '-' + numbers.slice(2, 6) + '-' + numbers.slice(6, 10);
      }
    }
    return formatted;
  };

  const handleContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContact(autoFormatPhoneNumber(e.target.value));
  };

  // 저장 핸들러
  const handleSave = async () => {
    // 유효성 검사
    // 02(서울), 010(휴대폰), 031(경기), 070(인터넷) 등 모든 국번 지원
    const phoneRegex = /^(02|0[1-9][0-9]?)-([0-9]{3,4})-([0-9]{4})$/;
    if (!phoneRegex.test(contact)) {
      alert('올바른 전화번호 형식이 아닙니다. (예: 010-1234-5678)');
      return;
    }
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
        workingHours: `${startTime} ~ ${endTime}`,
        serviceArea: district ? `${city} ${district}` : city,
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
    // workingHours 파싱
    if (partner.workingHours && partner.workingHours.includes(' ~ ')) {
      const [start, end] = partner.workingHours.split(' ~ ');
      setStartTime(start);
      setEndTime(end);
    } else {
      setStartTime('09:00');
      setEndTime('18:00');
    }
    setWorkingHours(partner.workingHours || '');
    // serviceArea 파싱
    if (partner.serviceArea) {
      const parts = partner.serviceArea.split(' ');
      setCity(parts[0]);
      setDistrict(parts.length > 1 ? parts[1] : '');
    } else {
      setCity('');
      setDistrict('');
    }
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
          className={`px-6 py-3 font-medium transition-colors relative ${activeSubTab === 'basic'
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
          className={`px-6 py-3 font-medium transition-colors relative ${activeSubTab === 'detail'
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
                onChange={handleContactChange}
                placeholder="010-0000-0000"
                maxLength={13}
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
              <div className="flex items-center gap-2">
                <Select value={startTime} onValueChange={setStartTime}>
                  <SelectTrigger className="flex-1 px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all h-[50px]">
                    <SelectValue placeholder="시작 시간" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {TIME_OPTIONS.map((time: string) => (
                      <SelectItem key={`start-${time}`} value={time}>{time}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-gray-500">~</span>
                <Select value={endTime} onValueChange={setEndTime}>
                  <SelectTrigger className="flex-1 px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all h-[50px]">
                    <SelectValue placeholder="종료 시간" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {TIME_OPTIONS.map((time: string) => (
                      <SelectItem key={`end-${time}`} value={time}>{time}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="block text-sm mb-2">서비스 지역</label>
              <div className="flex gap-2">
                <Select
                  value={city}
                  onValueChange={(value) => {
                    setCity(value);
                    setDistrict(''); // 시/도 변경 시 구/군 초기화
                  }}
                >
                  <SelectTrigger className="flex-1 px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all h-[50px]">
                    <SelectValue placeholder="시/도 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {REGIONS.filter(r => r !== '전체').map((region) => (
                      <SelectItem key={region} value={region}>
                        {region}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={district}
                  onValueChange={setDistrict}
                  disabled={!city}
                >
                  <SelectTrigger className="flex-1 px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all h-[50px]">
                    <SelectValue placeholder="구/군 선택" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {city && REGION_DATA[city as keyof typeof REGION_DATA]?.subRegions.map((subRegion: string) => (
                      <SelectItem key={subRegion} value={subRegion}>
                        {subRegion}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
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
