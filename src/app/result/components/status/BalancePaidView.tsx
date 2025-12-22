'use client';

import React from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import { EstimateRequestResponse } from '@/types/request';

interface BalancePaidViewProps {
  requestData: EstimateRequestResponse;
}

export default function BalancePaidView({ requestData }: BalancePaidViewProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  const quotePrice = requestData.selectedQuote?.quotePrice || 0;
  const depositAmount = Math.floor(quotePrice * 0.1);
  const balanceAmount = quotePrice - depositAmount;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 상태 헤더 */}
      <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-8 border-2 border-purple-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-purple-900" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              거래 완료!
            </h2>
            <p className="text-purple-700" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              모든 결제가 완료되었습니다
            </p>
          </div>
        </div>
      </div>

      {/* 결제 내역 */}
      <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
        <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          결제 내역
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
            <span className="text-gray-600" style={{ fontFamily: 'GmarketSans, sans-serif' }}>총 견적 금액</span>
            <span className="font-bold text-gray-900" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              {formatPrice(quotePrice)}원
            </span>
          </div>

          <div className="flex justify-between items-center p-3 bg-green-50 rounded-xl border border-green-200">
            <span className="text-green-700" style={{ fontFamily: 'GmarketSans, sans-serif' }}>선입금 (10%)</span>
            <span className="font-bold text-green-600" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              ✓ {formatPrice(depositAmount)}원
            </span>
          </div>

          <div className="flex justify-between items-center p-3 bg-purple-50 rounded-xl border border-purple-200">
            <span className="text-purple-700" style={{ fontFamily: 'GmarketSans, sans-serif' }}>잔금 (90%)</span>
            <span className="font-bold text-purple-600" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              ✓ {formatPrice(balanceAmount)}원
            </span>
          </div>
        </div>
      </div>

      {/* 업체 정보 */}
      {requestData.selectedQuote && (
        <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            이사 업체
          </h3>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center text-2xl">
              {requestData.selectedQuote.vendorImageUrl ? (
                <img
                  src={requestData.selectedQuote.vendorImageUrl}
                  alt={requestData.selectedQuote.companyName}
                  className="w-full h-full rounded-xl object-cover"
                />
              ) : (
                <span>🏢</span>
              )}
            </div>
            <div>
              <h4 className="text-xl font-bold text-gray-900" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {requestData.selectedQuote.companyName}
              </h4>
              <p className="text-sm text-gray-600" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                ⭐ {requestData.selectedQuote.rating.toFixed(1)} ({requestData.selectedQuote.reviewCount}개 리뷰)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 리뷰 작성 안내 */}
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 border-2 border-amber-200">
        <div className="flex items-center gap-3 mb-4">
          <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
          <h3 className="text-lg font-bold text-amber-900" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            리뷰를 작성해주세요
          </h3>
        </div>
        <p className="text-amber-700 mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          이사 서비스는 어떠셨나요? 다른 고객들을 위해 소중한 후기를 남겨주세요.
        </p>
        <button
          onClick={() => alert('리뷰 작성 기능은 추후 구현 예정입니다.')}
          className="w-full py-3 bg-amber-500 text-white font-bold rounded-xl hover:bg-amber-600 transition-all flex items-center justify-center gap-2"
          style={{ fontFamily: 'GmarketSans, sans-serif' }}
        >
          <Star className="w-5 h-5" />
          리뷰 작성하기
        </button>
      </div>

      {/* 감사 메시지 */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
        <p className="text-blue-900 font-medium" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          🎉 SSoK을 이용해주셔서 감사합니다!
        </p>
        <p className="text-sm text-blue-700 mt-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          안전하고 편리한 이사가 되셨기를 바랍니다.
        </p>
      </div>
    </div>
  );
}
