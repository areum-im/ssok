'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Box, Info } from 'lucide-react';
import { useRequestForm } from '../../context/RequestFormContext';
import { useAuth } from '@/context/AuthContext';
import { LayoutResponse } from '@/types';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (e: React.FormEvent) => Promise<void>;
}

const MOCK_3D_LAYOUTS = [
    {
      id: '1',
      name: '신림동 원룸',
      createdAt: '2025.01.15',
    },
    {
        id: '2',
        name: '강남 투룸 이사 계획',
        createdAt: '2025.01.10',
    },
  ];

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
}: ConfirmModalProps) {
  const { formData, partners, userLayouts } = useRequestForm();
  const { isAuthenticated } = useAuth();

  const layouts = isAuthenticated ? userLayouts : MOCK_3D_LAYOUTS;
  const selectedLayout = layouts.find(layout => String(layout.id) === formData.layoutId);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 백드롭 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* 모달 */}
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-xl p-8 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* 헤더 */}
              <div className="mb-6">
                <h2 className="text-[#1E293B] text-2xl mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  견적 요청 정보 확인
                </h2>
                <p className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  모든 정보가 정확한지 확인해주세요
                </p>
              </div>

              <div className="space-y-6">
        {/* 3D 배치 정보 */}
        {formData.layoutId && selectedLayout && (
          <div className="pb-6 border-b-2 border-[#E2E8F0]">
            <h3 className="text-[#1E293B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>선택한 3D 배치</h3>
            <div className="flex items-center gap-3 p-3 bg-[#F8FAFC] rounded-xl">
              <Box className="w-5 h-5 text-[#6366F1]" />
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {selectedLayout.name}
              </span>
            </div>
          </div>
        )}

        {/* 이사 정보 */}
        <div className="pb-6 border-b-2 border-[#E2E8F0]">
          <h3 className="text-[#1E293B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>이사 정보</h3>
          <div className="space-y-3">
            <div className="flex">
              <span className="text-[#64748B] w-32 flex-shrink-0" style={{ fontFamily: 'GmarketSans, sans-serif' }}>이사 종류</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {formData.moveType === 'studio' && '원룸'}
                {formData.moveType === 'tworoom' && '투룸'}
                {formData.moveType === 'officetel' && '오피스텔'}
                {formData.moveType === 'house' && '주택'}
                {!formData.moveType && formData.moveType}
              </span>
            </div>
            <div className="flex">
              <span className="text-[#64748B] w-32 flex-shrink-0" style={{ fontFamily: 'GmarketSans, sans-serif' }}>출발지</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {formData.fromAddress} {formData.fromAddressDetail} {formData.fromBuildingInfo.floor > 0 && `(${formData.fromBuildingInfo.floor}층)`}
              </span>
            </div>
            <div className="flex">
              <span className="text-[#64748B] w-32 flex-shrink-0" style={{ fontFamily: 'GmarketSans, sans-serif' }}>도착지</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {formData.toAddress} {formData.toAddressDetail} {formData.toBuildingInfo.floor > 0 && `(${formData.toBuildingInfo.floor}층)`}
              </span>
            </div>
            <div className="flex">
              <span className="text-[#64748B] w-32 flex-shrink-0" style={{ fontFamily: 'GmarketSans, sans-serif' }}>이사 날짜</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formData.moveDate}</span>
            </div>
          </div>
        </div>

        {/* 상세 정보 */}
        <div className="pb-6 border-b-2 border-[#E2E8F0]">
          <h3 className="text-[#1E293B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>상세 정보</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            {!formData.fromBuildingInfo.isElevatorAvailable && (
              <span className="px-3 py-1.5 bg-[#6366F1]/10 text-[#6366F1] rounded-lg" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                출발지 엘리베이터 없음
              </span>
            )}
            {!formData.toBuildingInfo.isElevatorAvailable && (
              <span className="px-3 py-1.5 bg-[#6366F1]/10 text-[#6366F1] rounded-lg" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                도착지 엘리베이터 없음
              </span>
            )}
            {!formData.fromBuildingInfo.isParkingAvailable && (
              <span className="px-3 py-1.5 bg-[#6366F1]/10 text-[#6366F1] rounded-lg" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                주차 공간 협소
              </span>
            )}
            {formData.hasLargeFurniture && (
              <span className="px-3 py-1.5 bg-[#6366F1]/10 text-[#6366F1] rounded-lg" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                대형 가구 있음
              </span>
            )}
            {formData.needsPacking && (
              <span className="px-3 py-1.5 bg-[#6366F1]/10 text-[#6366F1] rounded-lg" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                포장 서비스 필요
              </span>
            )}
          </div>
          {formData.boxCount && (
            <div className="flex">
              <span className="text-[#64748B] w-32 flex-shrink-0" style={{ fontFamily: 'GmarketSans, sans-serif' }}>예상 박스</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formData.boxCount}개</span>
            </div>
          )}
        </div>

        {/* 견적 방식 */}
        <div className="pb-6 border-b-2 border-[#E2E8F0]">
          <h3 className="text-[#1E293B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>견적 방식</h3>
          <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            {formData.requestMethod === 'AUCTION' ? '여러 업체의 견적 받기 (역경매)' : '원하는 업체 직접 선택'}
          </span>
          {formData.requestMethod === 'DIRECT' && formData.designatedVendorIds && formData.designatedVendorIds.length > 0 && (
            <div className="mt-2 text-sm text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
               선택한 업체: {formData.designatedVendorIds.map((id: string) => {
                const partner = partners.find(p => p.id === id);
                return partner ? partner.name : '';
              }).filter(Boolean).join(', ')}
            </div>
          )}
        </div>

        {/* 추가 정보 */}
        {formData.additionalRequests && (
          <div className="pb-6 border-b-2 border-[#E2E8F0]">
            <h3 className="text-[#1E293B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>기타 요청사항</h3>
            <p className="text-[#1E293B] whitespace-pre-wrap" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formData.additionalRequests}</p>
          </div>
        )}

        {/* 연락처 */}
        <div className="pb-6">
          <h3 className="text-[#1E293B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>연락처 정보</h3>
          <div className="space-y-3">
            <div className="flex">
              <span className="text-[#64748B] w-32 flex-shrink-0" style={{ fontFamily: 'GmarketSans, sans-serif' }}>이름</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formData.name}</span>
            </div>
            <div className="flex">
              <span className="text-[#64748B] w-32 flex-shrink-0" style={{ fontFamily: 'GmarketSans, sans-serif' }}>전화번호</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formData.phone}</span>
            </div>
            <div className="flex">
              <span className="text-[#64748B] w-32 flex-shrink-0" style={{ fontFamily: 'GmarketSans, sans-serif' }}>이메일</span>
              <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formData.emailLocal}@{formData.emailDomain === 'custom' ? formData.customEmailDomain : formData.emailDomain}</span>
            </div>
          </div>
        </div>

        {/* 안내 */}
        <div className="bg-[#6366F1]/5 border border-[#6366F1]/20 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-[#6366F1] flex-shrink-0 mt-0.5" />
            <p className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              위 정보가 정확한지 확인해주세요. 견적 요청 후에는 수정이 제한될 수 있습니다.
            </p>
          </div>
        </div>

        <div className="flex gap-3 justify-end pt-4">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-white text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:border-[#6366F1] transition-all"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            수정하기
          </button>
          <button
            onClick={onConfirm}
            className="px-8 py-3 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white rounded-xl hover:shadow-xl transition-all shadow-lg"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            <CheckCircle2 className="w-5 h-5 inline mr-2" />
            견적 요청하기
          </button>
        </div>
      </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
