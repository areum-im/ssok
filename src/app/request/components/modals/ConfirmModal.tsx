'use client';

import React from 'react';
import { Box } from 'lucide-react';
import { SSoKModal } from '@/components/design-system/SSoKModal';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKAlert } from '@/components/design-system/SSoKAlert';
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
    <SSoKModal
      isOpen={isOpen}
      onClose={onClose}
      title="견적 요청 정보 확인"
    >
      <div className="space-y-6">
        {/* 3D 배치 정보 */}
        {formData.layoutId && selectedLayout && (
          <div className="pb-6 border-b border-border">
            <h3 className="text-foreground mb-4">선택한 3D 배치</h3>
            <div className="flex items-center gap-3">
              <Box className="w-5 h-5 text-primary" />
              <span className="text-foreground">
                {selectedLayout.name}
              </span>
            </div>
          </div>
        )}

        {/* 이사 정보 */}
        <div className="pb-6 border-b border-border">
          <h3 className="text-foreground mb-4">이사 정보</h3>
          <div className="space-y-3">
            <div className="flex">
              <span className="text-muted w-32 flex-shrink-0">이사 종류</span>
              <span className="text-foreground">
                {formData.moveType === 'studio' && '원룸'}
                {formData.moveType === 'tworoom' && '투룸'}
                {formData.moveType === 'officetel' && '오피스텔'}
                {formData.moveType === 'house' && '주택'}
              </span>
            </div>
            <div className="flex">
              <span className="text-muted w-32 flex-shrink-0">출발지</span>
              <span className="text-foreground">
                {formData.fromAddress} {formData.fromAddressDetail} {formData.fromBuildingInfo.floor > 0 && `(${formData.fromBuildingInfo.floor}층)`}
              </span>
            </div>
            <div className="flex">
              <span className="text-muted w-32 flex-shrink-0">도착지</span>
              <span className="text-foreground">
                {formData.toAddress} {formData.toAddressDetail} {formData.toBuildingInfo.floor > 0 && `(${formData.toBuildingInfo.floor}층)`}
              </span>
            </div>
            <div className="flex">
              <span className="text-muted w-32 flex-shrink-0">이사 날짜</span>
              <span className="text-foreground">{formData.moveDate}</span>
            </div>
          </div>
        </div>

        {/* 상세 정보 */}
        <div className="pb-6 border-b border-border">
          <h3 className="text-foreground mb-4">상세 정보</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            {!formData.fromBuildingInfo.isElevatorAvailable && (
              <span className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg">
                출발지 엘리베이터 없음
              </span>
            )}
            {!formData.toBuildingInfo.isElevatorAvailable && (
              <span className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg">
                도착지 엘리베이터 없음
              </span>
            )}
            {!formData.fromBuildingInfo.isParkingAvailable && (
              <span className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg">
                주차 공간 협소
              </span>
            )}
            {formData.hasLargeFurniture && (
              <span className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg">
                대형 가구 있음
              </span>
            )}
            {formData.needsPacking && (
              <span className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg">
                포장 서비스 필요
              </span>
            )}
          </div>
          {formData.boxCount && (
            <div className="flex">
              <span className="text-muted w-32 flex-shrink-0">예상 박스</span>
              <span className="text-foreground">{formData.boxCount}개</span>
            </div>
          )}
        </div>

        {/* 견적 방식 */}
        <div className="pb-6 border-b border-border">
          <h3 className="text-foreground mb-4">견적 방식</h3>
          <span className="text-foreground">
            {formData.requestMethod === 'AUCTION' ? '여러 업체의 견적 받기 (역경매)' : '원하는 업체 직접 선택'}
          </span>
          {formData.requestMethod === 'DIRECT' && formData.designatedVendorIds && formData.designatedVendorIds.length > 0 && (
            <div className="mt-2 text-sm text-muted">
               선택한 업체: {formData.designatedVendorIds.map((id: string) => {
                const partner = partners.find(p => p.id === id);
                return partner ? partner.name : '';
              }).filter(Boolean).join(', ')}
            </div>
          )}
        </div>

        {/* 추가 정보 */}
        {formData.additionalRequests && (
          <div className="pb-6 border-b border-border">
            <h3 className="text-foreground mb-4">기타 요청사항</h3>
            <p className="text-foreground whitespace-pre-wrap">{formData.additionalRequests}</p>
          </div>
        )}

        {/* 연락처 */}
        <div className="pb-6">
          <h3 className="text-foreground mb-4">연락처 정보</h3>
          <div className="space-y-3">
            <div className="flex">
              <span className="text-muted w-32 flex-shrink-0">이름</span>
              <span className="text-foreground">{formData.name}</span>
            </div>
            <div className="flex">
              <span className="text-muted w-32 flex-shrink-0">전화번호</span>
              <span className="text-foreground">{formData.phone}</span>
            </div>
            <div className="flex">
              <span className="text-muted w-32 flex-shrink-0">이메일</span>
              <span className="text-foreground">{formData.emailLocal}@{formData.emailDomain === 'custom' ? formData.customEmailDomain : formData.emailDomain}</span>
            </div>
          </div>
        </div>

        <SSoKAlert>
          <p>위 정보가 정확한지 확인해주세요. 견적 요청 후에는 수정이 제한될 수 있습니다.</p>
        </SSoKAlert>

        <div className="flex gap-3 justify-end pt-4">
          <SSoKButton type="button" variant="ghost" onClick={onClose}>
            수정하기
          </SSoKButton>
          <SSoKButton type="button" variant="primary" onClick={onConfirm}>
            견적 요청하기
          </SSoKButton>
        </div>
      </div>
    </SSoKModal>
  );
}
