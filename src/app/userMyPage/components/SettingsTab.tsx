'use client';

import React, { useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { SSoKCard } from '@/components/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { XCircle, CheckCircle2, Camera } from 'lucide-react';
import { updateMyProfile, deleteMyAccount, uploadProfileImage } from '@/app/api/userService';
import { UserUpdateRequest } from '@/types';

const SettingsTab = () => {
  const { user, updateUser: updateAuthContext } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 전화번호 유효성 검증 함수
  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^01[0-9]-\d{4}-\d{4}$/;
    return phoneRegex.test(phone);
  };

  const [name, setName] = useState(user?.name || '');
  const [nickname, setNickname] = useState(user?.nickname || '');
  const [email, setEmail] = useState(user?.email || '');
  const [contact, setContact] = useState(user?.contact || '');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [contactError, setContactError] = useState('');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(user?.profileImageUrl || null);

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  React.useEffect(() => {
    if (confirmPassword && newPassword !== confirmPassword) {
      setPasswordError('비밀번호가 일치하지 않습니다.');
    } else {
      setPasswordError('');
    }
  }, [newPassword, confirmPassword]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileSelect = () => fileInputRef.current?.click();

  const handleSaveProfile = async () => {
    // 전화번호 유효성 검증
    if (contact && !validatePhone(contact)) {
      setContactError('올바른 전화번호를 입력해주세요');
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      setPasswordError('비밀번호가 일치하지 않습니다.');
      return;
    }
    if (!user) return;

    setIsSaving(true);
    setSaveSuccess(false);

    try {
      let newProfileImageUrl: string | undefined = undefined;

      // 1. 새 이미지가 선택되었으면 업로드 먼저 진행
      if (selectedFile) {
        newProfileImageUrl = await uploadProfileImage(selectedFile);
      }

      // 2. 변경된 정보로 payload 구성
      const payload: UserUpdateRequest = {};
      if (name !== user.name) payload.name = name;
      if (nickname !== user.nickname) payload.nickname = nickname;
      if (contact !== user.contact) payload.contact = contact; if (newPassword) payload.newPassword = newPassword;
      if (newProfileImageUrl) payload.profileImageUrl = newProfileImageUrl;

      // 3. 변경된 정보가 있을 경우에만 프로필 업데이트 API 호출
      if (Object.keys(payload).length > 0) {
        const updatedUser = await updateMyProfile(payload);
        updateAuthContext(updatedUser); // AuthContext의 상태 업데이트
      }

      setSaveSuccess(true);
      setNewPassword('');
      setConfirmPassword('');
      setPasswordError('');
      setSelectedFile(null); // 파일 선택 상태 초기화
      setTimeout(() => setSaveSuccess(false), 3000);

    } catch (error) {
      console.error("Failed to update profile", error);
      // TODO: 사용자에게 에러 메시지 표시
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (!user) return;
    setName(user.name || '');
    setNickname(user.nickname || '');
    setContact(user.contact || '');
    setEmail(user.email || '');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError('');
    setSelectedFile(null);
    setPreviewUrl(user.profileImageUrl || null);
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('정말로 회원 탈퇴를 하시겠습니까? 모든 데이터가 영구적으로 삭제됩니다.')) {
      try {
        await deleteMyAccount();
        alert('회원 탈퇴가 완료되었습니다. 이용해주셔서 감사합니다.');
        window.location.href = '/';
      } catch (error) {
        console.error("Failed to delete account", error);
        alert('회원 탈퇴 중 오류가 발생했습니다.');
      }
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold">회원정보 수정</h2>

      <SSoKCard className="p-6 md:p-8">
        <div className="space-y-6">

          {/* 프로필 이미지 섹션 */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative group">
              <img
                src={previewUrl || '/images/journey/go.png'} // 기본 이미지 경로
                alt="Profile"
                className="w-28 h-28 rounded-full object-cover border-4 border-border/20"
              />
              <button
                onClick={triggerFileSelect}
                className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Camera className="w-8 h-8 text-white" />
              </button>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <SSoKButton variant="outline" size="sm" onClick={triggerFileSelect}>
              이미지 변경
            </SSoKButton>
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-muted-foreground mb-2">이름</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label htmlFor="nickname" className="block text-sm font-medium text-muted-foreground mb-2">닉네임</label>
            <input
              id="nickname"
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-muted-foreground mb-2">이메일</label>
            <input
              id="email"
              type="email"
              value={email}
              disabled
              className="w-full px-4 py-3 rounded-xl border border-border bg-accent/30 text-muted-foreground focus:outline-none transition-all cursor-not-allowed"
            />
          </div>
          <div>
            <label htmlFor="contact" className="block text-sm font-medium text-muted-foreground mb-2">전화번호</label>
            <input
              id="contact"
              type="tel"
              value={contact}
              onChange={(e) => {
                const value = e.target.value;
                const numbers = value.replace(/[^0-9]/g, '');
                let formatted = numbers;

                if (numbers.length <= 3) {
                  formatted = numbers;
                } else if (numbers.length <= 7) {
                  formatted = numbers.slice(0, 3) + '-' + numbers.slice(3);
                } else {
                  formatted = numbers.slice(0, 3) + '-' + numbers.slice(3, 7) + '-' + numbers.slice(7, 11);
                }

                setContact(formatted);

                // 유효성 검증
                if (formatted && !validatePhone(formatted)) {
                  setContactError('올바른 전화번호 형식이 아닙니다 (예: 010-0000-0000)');
                } else {
                  setContactError('');
                }
              }}
              placeholder="010-1234-5678"
              className={`w-full px-4 py-3 rounded-xl border bg-card focus:outline-none focus:ring-2 transition-all ${contactError
                ? 'border-red-500 focus:ring-red-500/50'
                : 'border-border focus:ring-primary/50'
                }`}
            />
            {contactError && (
              <p className="text-red-500 text-xs mt-1">{contactError}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">비밀번호 변경</label>
            <div className="space-y-2">
              <input
                type="password"
                placeholder="새 비밀번호"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              />
              <input
                type="password"
                placeholder="비밀번호 확인"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border bg-card focus:outline-none focus:ring-2 transition-all ${passwordError
                  ? 'border-red-500 focus:ring-red-500/50'
                  : 'border-border focus:ring-primary/50'
                  }`}
              />
            </div>
            {passwordError && (
              <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
                <XCircle className="w-4 h-4" />
                {passwordError}
              </p>
            )}
            {confirmPassword && !passwordError && newPassword && (
              <p className="text-sm text-green-600 mt-2 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                비밀번호가 일치합니다.
              </p>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <SSoKButton
              variant="primary"
              className="flex-1 order-1 sm:order-2"
              onClick={handleSaveProfile}
              disabled={isSaving}
            >
              {isSaving ? '저장 중...' : '저장하기'}
            </SSoKButton>
            <SSoKButton
              variant="outline"
              className="flex-1 order-2 sm:order-1"
              onClick={handleCancel}
              disabled={isSaving}
            >
              취소
            </SSoKButton>
          </div>
          {saveSuccess && (
            <div className="text-center text-green-600 text-sm">
              성공적으로 저장되었습니다.
            </div>
          )}
        </div>
      </SSoKCard>

      <SSoKCard className="p-6 md:p-8">
        <h3 className="text-lg font-bold mb-2 text-black-foreground">회원 탈퇴</h3>
        <p className="text-sm text-muted-foreground mb-4">
          회원 탈퇴 시 모든 데이터가 영구적으로 삭제되며, 복구할 수 없습니다.
        </p>
        <SSoKButton
          variant="outline"
          className="hover:bg-red-500/10 hover:text-red-700"
          onClick={handleDeleteAccount}
        >
          회원 탈퇴하기
        </SSoKButton>
      </SSoKCard>
    </div>
  );
};

export default SettingsTab;
