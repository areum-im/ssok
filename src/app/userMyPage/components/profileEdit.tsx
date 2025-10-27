'use client';

import React, { useState } from 'react';

// 회원정보 수정 모달 컴포넌트입니다.

// 1. 사용자 데이터 타입 정의 (AuthContext의 User 타입과 동일하게)
interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

// 2. 이 컴포넌트가 받을 props의 타입 정의
interface ProfileEditProps {
  user: User;
  onClose: () => void;
}

// 3. ProfileEdit 컴포넌트 정의
export default function ProfileEdit({ user, onClose }: ProfileEditProps) {
  // 폼 데이터 상태 관리
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    address: user.address || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // 저장 중 상태
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // 입력 값 변경 핸들러
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // 에러 메시지 초기화
    if (error) setError(null);
  };

  // 폼 제출 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // 비밀번호 변경 시 유효성 검사
    if (formData.newPassword) {
      if (formData.newPassword !== formData.confirmPassword) {
        setError('새 비밀번호가 일치하지 않습니다.');
        return;
      }
      if (formData.newPassword.length < 8) {
        setError('비밀번호는 최소 8자 이상이어야 합니다.');
        return;
      }
      if (!formData.currentPassword) {
        setError('현재 비밀번호를 입력해주세요.');
        return;
      }
    }

    setIsSaving(true);

    try {
      // [백엔드 연동] TODO: 회원정보 수정 API 호출
      // ------------------------------------------------------------------
      // PUT /api/users/me
      // Body: {
      //   name: formData.name,
      //   phone: formData.phone,
      //   address: formData.address,
      //   currentPassword: formData.currentPassword (비밀번호 변경 시에만),
      //   newPassword: formData.newPassword (비밀번호 변경 시에만)
      // }
      // ------------------------------------------------------------------
      
      // 임시로 성공 처리
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess(true);
      
      // 2초 후 모달 닫기
      setTimeout(() => {
        onClose();
        // AuthContext의 user 정보도 업데이트해야 합니다.
        // updateUser 같은 함수를 AuthContext에서 제공받아 호출
      }, 2000);
      
    } catch (err) {
      setError('회원정보 수정에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    // 모달 오버레이
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      {/* 모달 컨텐츠 */}
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg bg-surface-dark border border-border-dark">
        {/* 헤더 */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border-dark bg-surface-dark p-6">
          <h2 className="text-2xl font-bold text-white">회원정보 수정</h2>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition-colors"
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
            <div className="rounded-lg bg-green-500/20 border border-green-500/50 p-4 text-green-400">
              회원정보가 성공적으로 수정되었습니다!
            </div>
          )}

          {/* 에러 메시지 */}
          {error && (
            <div className="rounded-lg bg-red-500/20 border border-red-500/50 p-4 text-red-400">
              {error}
            </div>
          )}

          {/* 기본 정보 섹션 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">기본 정보</h3>
            
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-white/70 mb-2">
                이름 *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-border-dark bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-white/70 mb-2">
                이메일 *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                disabled
                className="w-full rounded-lg border border-border-dark bg-black/40 px-4 py-3 text-white/50 cursor-not-allowed"
              />
              <p className="mt-1 text-xs text-white/40">이메일은 변경할 수 없습니다.</p>
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-white/70 mb-2">
                전화번호
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="010-1234-5678"
                className="w-full rounded-lg border border-border-dark bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver"
              />
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-white/70 mb-2">
                주소
              </label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={3}
                placeholder="서울시 강남구..."
                className="w-full rounded-lg border border-border-dark bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver resize-none"
              />
            </div>
          </div>

          {/* 비밀번호 변경 섹션 */}
          <div className="space-y-4 pt-6 border-t border-border-dark">
            <h3 className="text-lg font-semibold text-white">비밀번호 변경</h3>
            <p className="text-sm text-white/60">비밀번호를 변경하지 않으려면 아래 필드를 비워두세요.</p>

            <div>
              <label htmlFor="currentPassword" className="block text-sm font-medium text-white/70 mb-2">
                현재 비밀번호
              </label>
              <input
                type="password"
                id="currentPassword"
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                className="w-full rounded-lg border border-border-dark bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver"
              />
            </div>

            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-white/70 mb-2">
                새 비밀번호
              </label>
              <input
                type="password"
                id="newPassword"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                className="w-full rounded-lg border border-border-dark bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-white/70 mb-2">
                새 비밀번호 확인
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full rounded-lg border border-border-dark bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver"
              />
            </div>
          </div>

          {/* 액션 버튼 */}
          <div className="flex gap-4 pt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 rounded-lg border border-border-dark bg-black/20 px-6 py-3 font-medium text-white transition-colors hover:bg-black/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSaving || success}
              className="flex-1 rounded-lg bg-ssok-silver px-6 py-3 font-bold text-black transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? '저장 중...' : success ? '저장 완료!' : '저장하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}