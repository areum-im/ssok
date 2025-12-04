'use client';

import React from 'react';
import { Package, Info, FileText } from 'lucide-react';
import { useRequestForm } from '../../context/RequestFormContext';

export default function Step3Details() {
  const {
    formData,
    handleBuildingCheckboxChange,
    handleCheckboxChange,
    handleInputChange,
    setFormData,
  } = useRequestForm();

  const handleParkingChange = (checked: boolean) => {
    const isAvailable = !checked;
    setFormData(prev => ({
      ...prev,
      fromBuildingInfo: { ...prev.fromBuildingInfo, isParkingAvailable: isAvailable },
      toBuildingInfo: { ...prev.toBuildingInfo, isParkingAvailable: isAvailable },
    }));
  };

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="mb-8">
        <h1 className="text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          상세 정보를 입력해주세요
        </h1>
        <p className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          건물 정보와 짐 정보를 정확히 입력하면 더 정확한 견적을 받을 수 있습니다
        </p>
      </div>

      {/* 건물 정보 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label className="block text-[#1E293B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          <Package className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          건물 정보
        </label>
        <div className="grid md:grid-cols-2 gap-3">
          <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-[#E2E8F0] bg-white hover:border-[#6366F1] cursor-pointer transition-all">
            <input
              type="checkbox"
              checked={!formData.fromBuildingInfo.isElevatorAvailable}
              onChange={(e) => handleBuildingCheckboxChange('fromBuildingInfo', 'isElevatorAvailable', !e.target.checked)}
              className="w-5 h-5 rounded border-[#E2E8F0] text-[#6366F1] focus:ring-[#6366F1]"
            />
            <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              출발지 엘리베이터 없음
            </span>
          </label>

          <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-[#E2E8F0] bg-white hover:border-[#6366F1] cursor-pointer transition-all">
            <input
              type="checkbox"
              checked={!formData.toBuildingInfo.isElevatorAvailable}
              onChange={(e) => handleBuildingCheckboxChange('toBuildingInfo', 'isElevatorAvailable', !e.target.checked)}
              className="w-5 h-5 rounded border-[#E2E8F0] text-[#6366F1] focus:ring-[#6366F1]"
            />
            <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              도착지 엘리베이터 없음
            </span>
          </label>

          <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-[#E2E8F0] bg-white hover:border-[#6366F1] cursor-pointer transition-all">
            <input
              type="checkbox"
              checked={!formData.fromBuildingInfo.isParkingAvailable}
              onChange={(e) => handleParkingChange(e.target.checked)}
              className="w-5 h-5 rounded border-[#E2E8F0] text-[#6366F1] focus:ring-[#6366F1]"
            />
            <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              주차 공간 협소
            </span>
          </label>
        </div>
      </div>

      {/* 짐 정보 */}
      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
        <label className="block text-[#1E293B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          <Package className="w-5 h-5 inline mr-2 text-[#6366F1]" />
          짐 정보
        </label>
        <div className="space-y-3">
          <div className="grid md:grid-cols-2 gap-3">
            <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-[#E2E8F0] bg-white hover:border-[#6366F1] cursor-pointer transition-all">
              <input
                type="checkbox"
                checked={formData.hasLargeFurniture}
                onChange={(e) => handleCheckboxChange('hasLargeFurniture', e.target.checked)}
                className="w-5 h-5 rounded border-[#E2E8F0] text-[#6366F1] focus:ring-[#6366F1]"
              />
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                대형 가구 있음
              </span>
            </label>

            <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-[#E2E8F0] bg-white hover:border-[#6366F1] cursor-pointer transition-all">
              <input
                type="checkbox"
                checked={formData.needsPacking}
                onChange={(e) => handleCheckboxChange('needsPacking', e.target.checked)}
                className="w-5 h-5 rounded border-[#E2E8F0] text-[#6366F1] focus:ring-[#6366F1]"
              />
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                포장 서비스 필요
              </span>
            </label>
          </div>

          <div>
            <label className="block text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              예상 박스 개수
            </label>
            <input
              type="number"
              name="boxCount"
              value={formData.boxCount}
              onChange={handleInputChange}
              placeholder="예상되는 박스 개수를 입력하세요 (예: 20)"
              className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            />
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
          placeholder="특별히 요청하실 사항이 있으면 입력해주세요"
          name="additionalRequests"
          value={formData.additionalRequests}
          onChange={handleInputChange}
          rows={4}
          className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors resize-none"
          style={{ fontFamily: 'GmarketSans, sans-serif' }}
        />
      </div>

      {/* 안내 */}
      <div className="bg-[#6366F1]/5 border border-[#6366F1]/20 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-[#6366F1] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              💡 도움말
            </p>
            <ul className="text-[#64748B] text-sm space-y-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              <li>• 대형 가구: 피아노, 대형 냉장고, 김치냉장고, 대형 소파 등</li>
              <li>• 포장 서비스: 식기류, 의류, 소형 물품 등의 포장을 업체에서 대행</li>
              <li>• 박스 개수는 대략적인 수량으로 입력해주세요</li>
              <li>• 엘리베이터가 없으면 추가 비용이 발생할 수 있습니다</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
