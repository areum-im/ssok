'use client';

import React from 'react';
import { FileText, User, Phone } from 'lucide-react';
import { useRequestForm } from '../../context/RequestFormContext';

export default function Step5Contact() {
  const { formData, handleInputChange, setFormData } = useRequestForm();

  // 전화번호 포맷 함수 - 자동 하이픈 추가
  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/[^\d]/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 7) return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    if (numbers.length <= 11) return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7)}`;
    return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
  };

  // 전화번호 변경 핸들러
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setFormData(prev => ({ ...prev, phone: formatted }));
  };

  const handleEmailDomainChange = (value: string) => {
    setFormData(prev => ({ ...prev, emailDomain: value }));
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="mb-8">
        <h1 className="text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          연락처 정보를 입력해주세요
        </h1>
        <p className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          견적을 받을 연락처와 추가 요청사항을 입력해주세요
        </p>
      </div>

      {/* 연락처 정보 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label className="block text-[#1E293B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          <User className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          연락처 정보
        </label>
        <div className="space-y-4">
          <div>
            <label className="block text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              이름
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="이름을 입력하세요"
              className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            />
          </div>

          <div>
            <label className="block text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              전화번호
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handlePhoneChange}
              maxLength={13}
              placeholder="010-0000-0000"
              className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            />
          </div>

          {/* 이메일 - 아이디 @ 도메인 */}
          <div>
            <label className="block text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              이메일
            </label>
            <div className="flex items-center gap-3">
              <input
                type="text"
                name="emailLocal"
                value={formData.emailLocal}
                onChange={handleInputChange}
                placeholder="example"
                className="flex-1 px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              />
              <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>@</span>
              {formData.emailDomain === 'custom' ? (
                <input
                  type="text"
                  name="customEmailDomain"
                  value={formData.customEmailDomain}
                  onChange={handleInputChange}
                  placeholder="도메인 입력"
                  className="flex-1 px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                />
              ) : (
                <select
                  value={formData.emailDomain}
                  onChange={(e) => handleEmailDomainChange(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <option value="">선택하세요</option>
                  <option value="custom">직접입력</option>
                  <option value="naver.com">naver.com</option>
                  <option value="gmail.com">gmail.com</option>
                  <option value="daum.net">daum.net</option>
                  <option value="hanmail.net">hanmail.net</option>
                </select>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 추가 요청사항 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label className="block text-[#1E293B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          <FileText className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          추가 요청사항 (선택)
        </label>
        <textarea
          name="additionalRequests"
          value={formData.additionalRequests}
          onChange={handleInputChange}
          placeholder="예시:
- 에어컨 분리/설치 필요
- 입주 청소 필요
- 사다리차 사용 시간: 오전 9시~12시
- 주차 공간 협소
- 반려동물 동반 이사
- 정리 서비스 필요
- 냉장고/세탁기 설치 필요
- 기타 특이사항"
          rows={6}
          className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors resize-none"
          style={{ fontFamily: 'GmarketSans, sans-serif' }}
        />
      </div>
    </div>
  );
}
