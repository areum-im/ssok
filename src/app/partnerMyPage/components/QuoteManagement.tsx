'use client';

import React, { useState } from 'react';
import type { ExtendedQuote } from '../../../types/partner.types';
import { SSoKModal } from '@/components/design-system/SSoKModal';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';
import ItemsList from './ItemsList';
import LayoutViewer from './LayoutViewer';

interface QuoteManagementProps {
  quote: ExtendedQuote;
  onClose: () => void;
  onSubmitQuote?: () => void;
}

export default function QuoteManagement({ quote, onClose, onSubmitQuote }: QuoteManagementProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'items' | 'layout'>('overview');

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
          <SSoKButton variant="ghost" onClick={onClose}>
            닫기
          </SSoKButton>
          {quote.status === 'pending' && (
            <SSoKButton variant="primary" onClick={onSubmitQuote}>
              견적서 제출
            </SSoKButton>
          )}
        </div>
      </div>
    </SSoKModal>
  );
}