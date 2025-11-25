'use client';

import React, { useState } from 'react';
import type { ExtendedQuote } from '../../../types/partner.types';
import { SSoKModal } from '@/components/design-system/SSoKModal';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';
import ItemsList from './ItemsList';
import LayoutViewer from './LayoutViewer';
import { submitQuote } from '@/app/api/vendorService';

interface QuoteManagementProps {
  quote: ExtendedQuote;
  onClose: () => void;
  onSubmitSuccess?: () => void;
}

export default function QuoteManagement({ quote, onClose, onSubmitSuccess }: QuoteManagementProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'items' | 'layout'>('overview');

  // 💡 견적 제출 폼 상태
  const [quotePrice, setQuotePrice] = useState<string>('');
  const [vendorMessage, setVendorMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'pending':
        return { variant: 'warning' as const, label: '대기중' };
      case 'sent':
        return { variant: 'info' as const, label: '발송완료' };
      case 'accepted':
        return { variant: 'success' as const, label: '수락됨' };
      case 'rejected':
        return { variant: 'warning' as const, label: '거절됨' };
      default:
        return { variant: 'default' as const, label: '알 수 없음' };
    }
  };

  const statusStyle = getStatusStyle(quote.status);

  // 💡 견적 제출 핸들러
  const handleSubmitQuote = async () => {
    // 유효성 검사
    if (!quotePrice || parseFloat(quotePrice) <= 0) {
      setSubmitError('견적 금액을 입력해주세요.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await submitQuote({
        requestId: quote.id,
        quotePrice: parseFloat(quotePrice),
        vendorMessage: vendorMessage || undefined
      });

      console.log('✅ 견적 제출 성공');
      alert('견적이 성공적으로 제출되었습니다!');

      // 성공 시 콜백 실행 및 모달 닫기
      onSubmitSuccess?.();
      onClose();
    } catch (error: any) {
      console.error('❌ 견적 제출 실패:', error);
      setSubmitError(error.message || '견적 제출 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SSoKModal
      isOpen={true}
      onClose={onClose}
      title="견적 요청 상세"
    >
      <div className="space-y-6">
        <div className="flex items-start justify-between pb-4 border-b border-[#E5E7EB]">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-xl font-bold text-[#1E293B]">{quote.userName}</h2>
              <SSoKBadge variant={statusStyle.variant}>{statusStyle.label}</SSoKBadge>
            </div>
            <p className="text-sm text-[#64748B]">{quote.userEmail}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-[#64748B]">요청일</p>
            <p className="text-sm font-medium text-[#1E293B]">{quote.requestDate}</p>
          </div>
        </div>

        <div className="flex gap-2 border-b border-[#E5E7EB]">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 font-medium transition-all ${
              activeTab === 'overview'
                ? 'text-[#6366F1] border-b-2 border-[#6366F1]'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
            type="button"
          >
            개요
          </button>
          <button
            onClick={() => setActiveTab('items')}
            className={`px-4 py-2 font-medium transition-all ${
              activeTab === 'items'
                ? 'text-[#6366F1] border-b-2 border-[#6366F1]'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
            type="button"
          >
            물품 목록
          </button>
          <button
            onClick={() => setActiveTab('layout')}
            className={`px-4 py-2 font-medium transition-all ${
              activeTab === 'layout'
                ? 'text-[#6366F1] border-b-2 border-[#6366F1]'
                : 'text-[#64748B] hover:text-[#1E293B]'
            }`}
            type="button"
          >
            공간 레이아웃
          </button>
        </div>

        <div className="min-h-[400px]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1E293B] mb-2">이사 정보</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-[#64748B]">이사 타입</span>
                        <span className="font-medium text-[#1E293B]">
                          {quote.moveType === 'home' && '가정 이사'}
                          {quote.moveType === 'small' && '소형 이사'}
                          {quote.moveType === 'office' && '사무실 이사'}
                          {quote.moveType === 'packing' && '포장 이사'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[#64748B]">이사 날짜</span>
                        <span className="font-medium text-[#1E293B]">{quote.moveDate}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[#64748B]">출발지</span>
                        <span className="font-medium text-[#1E293B]">{quote.address}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[#1E293B] mb-2">층수 정보</h3>
                    <div className="space-y-2">
                      {quote.floors && (
                        <>
                          <div className="flex justify-between text-sm">
                            <span className="text-[#64748B]">출발지 층수</span>
                            <span className="font-medium text-[#1E293B]">{quote.floors.from}층</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-[#64748B]">도착지 층수</span>
                            <span className="font-medium text-[#1E293B]">{quote.floors.to}층</span>
                          </div>
                        </>
                      )}
                      {quote.hasElevator && (
                        <>
                          <div className="flex justify-between text-sm">
                            <span className="text-[#64748B]">출발지 엘리베이터</span>
                            <span className="font-medium text-[#1E293B]">
                              {quote.hasElevator.from ? '있음' : '없음'}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-[#64748B]">도착지 엘리베이터</span>
                            <span className="font-medium text-[#1E293B]">
                              {quote.hasElevator.to ? '있음' : '없음'}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1E293B] mb-2">물품 정보</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-[#64748B]">총 물품 수</span>
                        <span className="font-medium text-[#1E293B]">{quote.items.length}개</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[#64748B]">총 무게</span>
                        <span className="font-medium text-[#1E293B]">{quote.totalWeight}kg</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[#64748B]">총 부피</span>
                        <span className="font-medium text-[#1E293B]">{quote.totalVolume}m³</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[#64748B]">추천 트럭</span>
                        <span className="font-medium text-[#1E293B]">{quote.recommendedTruckSize}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-[#1E293B] mb-2">요청 타입</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {quote.requestType === 'auction' ? '🔨' : '🎯'}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-[#1E293B]">
                          {quote.requestType === 'auction' ? '역경매' : '직접선택'}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {quote.requestType === 'auction'
                            ? '여러 업체가 입찰하는 방식'
                            : '특정 업체를 지정한 요청'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {quote.specialRequests && (
                <div>
                  <h3 className="text-sm font-semibold text-[#1E293B] mb-2">특이사항</h3>
                  <div className="bg-[#F8FAFC] border border-[#E5E7EB] rounded-lg p-4">
                    <p className="text-sm text-[#1E293B] whitespace-pre-wrap">
                      {quote.specialRequests}
                    </p>
                  </div>
                </div>
              )}

              {quote.imageUrl && (
                <div>
                  <h3 className="text-sm font-semibold text-[#1E293B] mb-2">참고 이미지</h3>
                  <img
                    src={quote.imageUrl}
                    alt="참고 이미지"
                    className="w-full max-w-md rounded-lg border border-[#E5E7EB]"
                  />
                </div>
              )}

              {/* 💡 견적 제출 폼 (pending 상태일 때만 표시) */}
              {quote.status === 'pending' && (
                <div className="bg-[#F0F4FF] border border-[#6366F1] rounded-lg p-6">
                  <h3 className="text-lg font-bold text-[#1E293B] mb-4">견적 제출</h3>

                  {/* 에러 메시지 */}
                  {submitError && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-600">{submitError}</p>
                    </div>
                  )}

                  <div className="space-y-4">
                    {/* 견적 금액 입력 */}
                    <div>
                      <label htmlFor="quotePrice" className="block text-sm font-medium text-[#1E293B] mb-2">
                        견적 금액 <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          id="quotePrice"
                          value={quotePrice}
                          onChange={(e) => setQuotePrice(e.target.value)}
                          placeholder="견적 금액을 입력하세요"
                          className="w-full px-4 py-3 border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6366F1] focus:border-transparent"
                          disabled={isSubmitting}
                          min="0"
                          step="1000"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B]">원</span>
                      </div>
                      <p className="mt-1 text-xs text-[#64748B]">
                        권장 트럭: {quote.recommendedTruckSize} | 총 무게: {quote.totalWeight}kg | 총 부피: {quote.totalVolume}m³
                      </p>
                    </div>

                    {/* 업체 메시지 입력 */}
                    <div>
                      <label htmlFor="vendorMessage" className="block text-sm font-medium text-[#1E293B] mb-2">
                        고객에게 전달할 메시지 (선택)
                      </label>
                      <textarea
                        id="vendorMessage"
                        value={vendorMessage}
                        onChange={(e) => setVendorMessage(e.target.value)}
                        placeholder="고객에게 전달하고 싶은 메시지를 입력하세요"
                        rows={4}
                        className="w-full px-4 py-3 border border-[#E5E7EB] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#6366F1] focus:border-transparent resize-none"
                        disabled={isSubmitting}
                      />
                      <p className="mt-1 text-xs text-[#64748B]">
                        예: 안전하고 신속하게 이사를 도와드리겠습니다.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'items' && (
            <ItemsList 
              items={quote.items}
              totalWeight={quote.totalWeight}
              totalVolume={quote.totalVolume}
              recommendedTruckSize={quote.recommendedTruckSize}
            />
          )}

          {activeTab === 'layout' && (
            <LayoutViewer layout2D={quote.layout2D} layout3D={quote.layout3D} items={quote.items} />
          )}
        </div>

        {/* Footer 버튼 */}
        <div className="flex justify-end gap-3 pt-6 border-t border-[#E5E7EB]">
          <SSoKButton variant="ghost" onClick={onClose} disabled={isSubmitting}>
            닫기
          </SSoKButton>
          {quote.status === 'pending' && (
            <SSoKButton
              variant="primary"
              onClick={handleSubmitQuote}
              disabled={isSubmitting}
            >
              {isSubmitting ? '제출 중...' : '견적서 제출'}
            </SSoKButton>
          )}
        </div>
      </div>
    </SSoKModal>
  );
}