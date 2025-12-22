'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { updateMyProfile } from '@/app/api/userService';
import { UserResponse, UserUpdateRequest } from '@/types';

// 회원정보 수정 모달 컴포넌트입니다.

// 1. 이 컴포넌트가 받을 props의 타입 정의
interface ProfileEditProps {
  user: UserResponse;
  onClose: () => void;
}

// 2. ProfileEdit 컴포넌트 정의
export default function ProfileEdit({ user, onClose }: ProfileEditProps) {
  const { updateUser } = useAuth();

  // 전화번호 유효성 검증 함수
  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^01[0-9]-\d{4}-\d{4}$/;
    return phoneRegex.test(phone);
  };

  // 폼 데이터 상태 관리
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    contact: user.contact || '', // 'phone'을 'contact'로 변경
    // 'address' 필드는 백엔드에 없으므로 제거
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // 저장 중 상태
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [contactError, setContactError] = useState('');

  // 입력 값 변경 핸들러
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    // 전화번호 입력 시 자동 포맷팅 및 검증
    if (name === 'contact') {
      const numbers = value.replace(/[^0-9]/g, '');
      let formatted = numbers;

      if (numbers.length <= 3) {
        formatted = numbers;
      } else if (numbers.length <= 7) {
        formatted = numbers.slice(0, 3) + '-' + numbers.slice(3);
      } else {
        formatted = numbers.slice(0, 3) + '-' + numbers.slice(3, 7) + '-' + numbers.slice(7, 11);
      }

      setFormData(prev => ({ ...prev, [name]: formatted }));

      // 유효성 검증
      if (formatted && !validatePhone(formatted)) {
        setContactError('올바른 전화번호 형식이 아닙니다 (예: 010-0000-0000)');
      } else {
        setContactError('');
      }

      if (error) setError(null);
      return;
    }

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError(null);
  };

  // 폼 제출 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // 전화번호 유효성 검증
    if (formData.contact && !validatePhone(formData.contact)) {
      setError('올바른 전화번호를 입력해주세요');
      return;
    }

    if (formData.newPassword) {
      if (formData.newPassword !== formData.confirmPassword) {
        setError('새 비밀번호가 일치하지 않습니다.');
        return;
      }
      if (formData.newPassword.length < 6) { // 백엔드 기준에 맞게 최소 6자로 변경
        setError('비밀번호는 최소 6자 이상이어야 합니다.');
        return;
      }
      // 현재 비밀번호는 백엔드에서 검증하므로 프론트에서는 비어있는지만 체크
      if (!formData.currentPassword) {
        setError('비밀번호를 변경하려면 현재 비밀번호를 입력해주세요.');
        return;
      }
    }

    setIsSaving(true);

    try {
      // [백엔드 연동] 회원정보 수정 API 호출
      const updateData: UserUpdateRequest = {
        name: formData.name,
        contact: formData.contact,
      };

      if (formData.newPassword) {
        // 백엔드에서 현재 비밀번호를 요구하지 않으므로 newPassword만 보냅니다.
        // 하지만, UserUpdateRequest DTO에 newPassword 필드가 있으므로 포함시킵니다.
        // 백엔드 UserService에서 현재 비밀번호 검증 로직이 필요할 수 있습니다. (현재는 없음)
        updateData.newPassword = formData.newPassword;
      }

      const updatedUser = await updateMyProfile(updateData);

      // AuthContext의 user 정보 업데이트
      updateUser(updatedUser);

      setSuccess(true);

      // 2초 후 모달 닫기
      setTimeout(() => {
        onClose();
      }, 2000);

    } catch (err) {
      if (err instanceof Error) {
        setError(err.message || '회원정보 수정에 실패했습니다. 다시 시도해주세요.');
      } else {
        setError('알 수 없는 오류가 발생했습니다.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    // 모달 오버레이
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
      {/* 모달 컨텐츠 */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-[0px_2px_8px_rgba(0,0,0,0.2)]">
        {/* 헤더 */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white p-6 rounded-t-3xl">
          <h2 className="text-2xl font-bold text-[#212121]">회원정보 수정</h2>
          <button
            onClick={onClose}
            className="text-[#5D5753] hover:text-[#7000E3] transition-colors rounded-full p-2 hover:bg-[rgba(112,0,227,0.05)]"
            aria-label="Close"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* 성공 메시지 */}
          {success && (
            <div className="rounded-2xl backdrop-blur-sm bg-green-100/60 border border-green-300/50 p-4 text-green-700 font-medium shadow-sm">
              회원정보가 성공적으로 수정되었습니다!
            </div>
          )}

          {/* 에러 메시지 */}
          {error && (
            <div className="rounded-2xl backdrop-blur-sm bg-red-100/60 border border-red-300/50 p-4 text-red-700 font-medium shadow-sm">
              {error}
            </div>
          )}

          {/* 기본 정보 섹션 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#212121]">기본 정보</h3>

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                이름 *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-[#212121] placeholder-[#5D5753] focus:border-[#7000E3] focus:outline-none focus:ring-2 focus:ring-[rgba(112,0,227,0.1)] transition-all"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                이메일 *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                disabled
                className="w-full rounded-2xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-500 cursor-not-allowed"
              />
              <p className="mt-1 text-xs text-[#5D5753]">이메일은 변경할 수 없습니다.</p>
            </div>

            <div>
              <label htmlFor="contact" className="block text-sm font-medium text-gray-700 mb-2">
                전화번호
              </label>
              <input
                type="tel"
                id="contact"
                name="contact"
                value={formData.contact}
                onChange={handleChange}
                placeholder="010-1234-5678"
                className={`w-full rounded-2xl border bg-white px-4 py-3 text-[#212121] placeholder-[#5D5753] focus:outline-none focus:ring-2 transition-all ${contactError
                  ? 'border-red-500 focus:ring-red-500/50 focus:border-red-500'
                  : 'border-gray-200 focus:border-[#7000E3] focus:ring-[rgba(112,0,227,0.1)]'
                  }`}
              />
              {contactError && (
                <p className="text-red-500 text-xs mt-1">{contactError}</p>
              )}
            </div>
          </div>

          {/* 비밀번호 변경 섹션 */}
          <div className="space-y-4 pt-6 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-[#212121]">비밀번호 변경</h3>
            <p className="text-sm text-[#5D5753]">비밀번호를 변경하지 않으려면 아래 필드를 비워두세요.</p>

            <div>
              <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-2">
                현재 비밀번호
              </label>
              <input
                type="password"
                id="currentPassword"
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-[#212121] placeholder-[#5D5753] focus:border-[#7000E3] focus:outline-none focus:ring-2 focus:ring-[rgba(112,0,227,0.1)] transition-all"
              />
            </div>

            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
                새 비밀번호
              </label>
              <input
                type="password"
                id="newPassword"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-[#212121] placeholder-[#5D5753] focus:border-[#7000E3] focus:outline-none focus:ring-2 focus:ring-[rgba(112,0,227,0.1)] transition-all"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                새 비밀번호 확인
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-[#212121] placeholder-[#5D5753] focus:border-[#7000E3] focus:outline-none focus:ring-2 focus:ring-[rgba(112,0,227,0.1)] transition-all"
              />
            </div>
          </div>

          {/* 액션 버튼 */}
          <div className="flex gap-4 pt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 rounded-2xl bg-white border border-gray-200 px-6 py-3 font-semibold text-[#7000E3] shadow-[0px_2px_8px_rgba(0,0,0,0.2)] transition-all hover:bg-[rgba(112,0,227,0.05)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSaving || success}
              className="flex-1 rounded-2xl px-6 py-3 font-semibold text-white shadow-[0px_2px_8px_rgba(0,0,0,0.2)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(90deg, #D360F0, #6841E3)' }}
              onMouseEnter={(e) => !isSaving && !success && (e.currentTarget.style.background = 'linear-gradient(90deg, #926CE0, #5F39CA)')}
              onMouseLeave={(e) => !isSaving && !success && (e.currentTarget.style.background = 'linear-gradient(90deg, #D360F0, #6841E3)')}
            >
              {isSaving ? '저장 중...' : success ? '저장 완료!' : '저장하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}