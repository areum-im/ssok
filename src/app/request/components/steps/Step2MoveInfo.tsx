'use client';

import React from 'react';
import { User, Home, MapPin, Building2, Calendar, Search, FileText } from 'lucide-react';
import { useRequestForm } from '../../context/RequestFormContext';

export default function Step2MoveInfo() {
  const { formData, handleInputChange, setFormData, handleBuildingInfoChange } = useRequestForm();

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

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="mb-8 text-center">
        <h1 className="text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          이사 정보를 입력해주세요
        </h1>
        <p className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          정확한 정보를 입력하면 더 정확한 견적을 받을 수 있습니다
        </p>
      </div>

      {/* 연락처 정보 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label className="block text-[#1E293B] mb-4 font-bold" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          <User className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          연락처 정보
        </label>
        <div className="grid grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="이름"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          />
          <input
            type="tel"
            placeholder="연락처 (예: 01012345678)"
            value={formData.phone}
            onChange={handlePhoneChange}
            maxLength={13}
            className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          />
        </div>
      </div>

      {/* 이사 유형 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label className="block text-[#1E293B] mb-4 font-bold" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          <Home className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          이사 유형
        </label>
        <div className="grid grid-cols-4 gap-3">
          {['원룸', '오피스텔', '아파트', '투룸 이상'].map((type) => (
            <button
              key={type}
              onClick={() => setFormData(prev => ({ ...prev, moveType: type }))}
              className={`py-4 px-6 rounded-xl border-2 transition-all ${
                formData.moveType === type
                  ? 'bg-[#6366F1] border-[#6366F1] text-white'
                  : 'bg-white border-[#E2E8F0] text-[#1E293B] hover:border-[#6366F1]'
              }`}
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* 출발지 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label className="block text-[#1E293B] mb-4 font-bold" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          <MapPin className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          출발지
        </label>
        <div className="space-y-4">
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="주소를 입력하세요"
              name="fromAddress"
              value={formData.fromAddress}
              onChange={handleInputChange}
              className="flex-1 px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            />
            <button
              type="button"
              className="px-6 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all flex items-center gap-2 whitespace-nowrap"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <Search className="w-4 h-4" />
              주소 검색
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="상세 주소를 입력하세요"
              name="fromAddressDetail"
              value={formData.fromAddressDetail}
              onChange={handleInputChange}
              className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            />
            <input
              type="text"
              placeholder="층수"
              name="floor"
              value={formData.fromBuildingInfo.floor === 0 ? '' : formData.fromBuildingInfo.floor}
              onChange={(e) => handleBuildingInfoChange('fromBuildingInfo', e)}
              className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            />
          </div>
        </div>
      </div>

      {/* 도착지 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label className="block text-[#1E293B] mb-4 font-bold" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          <Building2 className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          도착지
        </label>
        <div className="space-y-4">
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="주소를 입력하세요"
              name="toAddress"
              value={formData.toAddress}
              onChange={handleInputChange}
              className="flex-1 px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            />
            <button
              type="button"
              className="px-6 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all flex items-center gap-2 whitespace-nowrap"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <Search className="w-4 h-4" />
              주소 검색
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="상세 주소를 입력하세요"
              name="toAddressDetail"
              value={formData.toAddressDetail}
              onChange={handleInputChange}
              className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            />
            <input
              type="text"
              placeholder="층수"
              name="floor"
              value={formData.toBuildingInfo.floor === 0 ? '' : formData.toBuildingInfo.floor}
              onChange={(e) => handleBuildingInfoChange('toBuildingInfo', e)}
              className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            />
          </div>
        </div>
      </div>

      {/* 이사 날짜 및 시간 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label className="block text-[#1E293B] mb-4 font-bold" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          <Calendar className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          이사 날짜 및 희망 시간
        </label>
        <div className="grid grid-cols-2 gap-4">
          <input
            type="date"
            name="moveDate"
            value={formData.moveDate}
            onChange={handleInputChange}
            min={new Date().toISOString().split('T')[0]}
            className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          />
          <input
            type="text"
            placeholder="예: 오전 9시"
            name="preferredTime"
            value={formData.preferredTime || ''}
            onChange={handleInputChange}
            className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          />
        </div>
      </div>

      {/* 추가 요청사항 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label className="block text-[#1E293B] mb-4 font-bold" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          <FileText className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          추가 요청사항
        </label>
        <textarea
          name="additionalRequests"
          value={formData.additionalRequests}
          onChange={handleInputChange}
          placeholder="예시:&#10;- 에어컨 분리/설치 필요&#10;- 입주 청소 필요&#10;- 사다리차 사용 시간: 오전 9시~12시&#10;- 주차 공간 협소&#10;- 반려동물 동반 이사&#10;- 정리 서비스 필요&#10;- 냉장고/세탁기 설치 필요&#10;- 기타 특이사항"
          rows={6}
          className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors resize-none text-[#1E293B]"
          style={{ fontFamily: 'GmarketSans, sans-serif' }}
        />
        <p className="text-[#94A3B8] text-xs mt-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          이사 업체에게 전달할 특별한 요청사항을 자유롭게 작성해주세요
        </p>
      </div>
    </div>
  );
}
