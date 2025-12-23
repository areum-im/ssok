'use client';

import React from 'react';
import { Clock, MapPin, Calendar, Phone, CheckCircle2 } from 'lucide-react';
import { EstimateRequestResponse } from '@/types/request';

interface DepositPaidViewProps {
  requestData: EstimateRequestResponse;
}

export default function DepositPaidView({ requestData }: DepositPaidViewProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  const depositAmount = requestData.selectedQuote
    ? Math.floor(requestData.selectedQuote.quotePrice * 0.1)
    : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 상태 헤더 */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-8 border-2 border-green-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-green-900" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              선입금 결제 완료
            </h2>
            <p className="text-green-700" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              이사 준비가 진행 중입니다
            </p>
          </div>
        </div>

        {/* 선입금 정보 */}
        <div className="bg-white rounded-xl p-6 border border-green-200">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              선입금 (10%)
            </span>
            <span className="text-lg font-bold text-green-600" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              ✓ {formatPrice(depositAmount)}원
            </span>
          </div>
          <div className="flex justify-between items-center text-sm text-gray-500">
            <span style={{ fontFamily: 'GmarketSans, sans-serif' }}>잔금 (이사 완료 후)</span>
            <span style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              {requestData.selectedQuote ? formatPrice(requestData.selectedQuote.quotePrice - depositAmount) : 0}원
            </span>
          </div>
        </div>
      </div>

      {/* 선택한 업체 정보 */}
      {requestData.selectedQuote && (
        <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            선택한 업체
          </h3>
          <div className="space-y-4">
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

            {requestData.selectedQuote.contact && (
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl">
                <Phone className="w-4 h-4 text-gray-600" />
                <span className="text-gray-900" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  {requestData.selectedQuote.contact}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 이사 일정 */}
      <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
        <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          이사 일정
        </h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <Calendar className="w-5 h-5 text-indigo-600" />
            <div>
              <p className="text-sm text-gray-600" style={{ fontFamily: 'GmarketSans, sans-serif' }}>이사 날짜</p>
              <p className="font-bold text-gray-900" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {requestData.moveDate}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
            <MapPin className="w-5 h-5 text-indigo-600 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>출발지</p>
              <p className="font-medium text-gray-900 mb-3" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {requestData.fromAddress}
              </p>
              <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>도착지</p>
              <p className="font-medium text-gray-900" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {requestData.toAddress}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 안내 메시지 */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <div className="flex gap-3">
          <Clock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-blue-900 mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              다음 단계
            </p>
            <ul className="space-y-1 text-sm text-blue-700" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              <li>• 업체에서 이사 날짜에 맞춰 준비를 진행합니다</li>
              <li>• 이사 완료 후 업체가 완료 처리하면 알림을 받게 됩니다</li>
              <li>• 완료 확인 후 잔금(90%)을 결제하시면 됩니다</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
