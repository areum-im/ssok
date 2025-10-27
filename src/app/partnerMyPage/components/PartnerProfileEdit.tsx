'use client';

import React, { useState } from 'react';

// 업체 사용자 데이터 타입
interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  companyName?: string;
  businessNumber?: string;
  address?: string;
  description?: string;
  serviceArea?: string[];
}

interface PartnerProfileEditProps {
  user: User;
  onClose: () => void;
}

export default function PartnerProfileEdit({ user, onClose }: PartnerProfileEditProps) {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    companyName: user.companyName || '',
    businessNumber: user.businessNumber || '',
    address: user.address || '',
    description: user.description || '',
    serviceArea: user.serviceArea || [],
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // 서비스 지역 옵션
  const serviceAreaOptions = [
    '서울', '경기', '인천', '부산', '대구', '광주', '대전', '울산', '세종',
    '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError(null);
  };

  // 서비스 지역 토글
  const toggleServiceArea = (area: string) => {
    setFormData(prev => ({
      ...prev,
      serviceArea: prev.serviceArea.includes(area)
        ? prev.serviceArea.filter(a => a !== area)
        : [...prev.serviceArea, area]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // 유효성 검사
    if (!formData.companyName.trim()) {
      setError('업체명을 입력해주세요.');
      return;
    }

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
      // [백엔드 연동] TODO: 업체 정보 수정 API 호출
      // PUT /api/partners/me
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess(true);
      
      setTimeout(() => {
        onClose();
      }, 2000);
      
    } catch (err) {
      setError('업체 정보 수정에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-lg bg-surface-dark border border-border-dark">
        {/* 헤더 */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border-dark bg-surface-dark p-6">
          <h2 className="text-2xl font-bold text-white">업체 정보 수정</h2>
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
              업체 정보가 성공적으로 수정되었습니다!
            </div>
          )}

          {/* 에러 메시지 */}
          {error && (
            <div className="rounded-lg bg-red-500/20 border border-red-500/50 p-4 text-red-400">
              {error}
            </div>
          )}

          {/* 기본 정보 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white border-b border-white/10 pb-2">기본 정보</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="companyName" className="block text-sm font-medium text-white/70 mb-2">
                  업체명 *
                </label>
                <input
                  type="text"
                  id="companyName"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-border-dark bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver"
                />
              </div>

              <div>
                <label htmlFor="businessNumber" className="block text-sm font-medium text-white/70 mb-2">
                  사업자 등록번호
                </label>
                <input
                  type="text"
                  id="businessNumber"
                  name="businessNumber"
                  value={formData.businessNumber}
                  onChange={handleChange}
                  placeholder="000-00-00000"
                  className="w-full rounded-lg border border-border-dark bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-white/70 mb-2">
                  담당자명 *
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
                <label htmlFor="phone" className="block text-sm font-medium text-white/70 mb-2">
                  연락처 *
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="010-1234-5678"
                  required
                  className="w-full rounded-lg border border-border-dark bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver"
                />
              </div>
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
              <label htmlFor="address" className="block text-sm font-medium text-white/70 mb-2">
                사업장 주소
              </label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={2}
                placeholder="서울시 강남구..."
                className="w-full rounded-lg border border-border-dark bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver resize-none"
              />
            </div>
          </div>

          {/* 업체 소개 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white border-b border-white/10 pb-2">업체 소개</h3>
            
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-white/70 mb-2">
                업체 설명
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="고객에게 보여질 업체 소개를 입력하세요..."
                className="w-full rounded-lg border border-border-dark bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver resize-none"
              />
            </div>
          </div>

          {/* 서비스 지역 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white border-b border-white/10 pb-2">서비스 지역</h3>
            
            <div className="flex flex-wrap gap-2">
              {serviceAreaOptions.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => toggleServiceArea(area)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    formData.serviceArea.includes(area)
                      ? 'bg-ssok-silver text-black'
                      : 'bg-white/5 text-white/60 hover:bg-white/10'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
            <p className="text-xs text-white/40">
              선택된 지역: {formData.serviceArea.length > 0 ? formData.serviceArea.join(', ') : '없음'}
            </p>
          </div>

          {/* 비밀번호 변경 */}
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
