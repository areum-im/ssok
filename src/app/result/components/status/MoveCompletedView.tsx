'use client';

import React, { useState } from 'react';
import { CheckCircle2, Image as ImageIcon } from 'lucide-react';
import { EstimateRequestResponse } from '@/types/request';
import BalancePaymentModal from '../quotes/BalancePaymentModal';

interface MoveCompletedViewProps {
  requestData: EstimateRequestResponse;
}

export default function MoveCompletedView({ requestData }: MoveCompletedViewProps) {
  const [showBalanceModal, setShowBalanceModal] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  const handleBalanceSuccess = () => {
    alert('✔️ 잔금 결제가 완료되었습니다!');
    setShowBalanceModal(false);
    window.location.reload();
  };

  const quotePrice = requestData.selectedQuote?.quotePrice || 0;
  const depositAmount = Math.floor(quotePrice * 0.1);
  const balanceAmount = quotePrice - depositAmount;

  return (
    <>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* 상태 헤더 */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-8 border-2 border-green-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-green-900" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                이사 완료!
              </h2>
              <p className="text-green-700" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                업체에서 이사 완료 처리를 했습니다
              </p>
            </div>
          </div>
        </div>

        {/* 완료 사진 (TODO: 백엔드에서 완료 사진 URL 받아오기) */}
        <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            이사 완료 사진
          </h3>
          <div className="flex items-center justify-center h-48 bg-gray-100 rounded-xl">
            <div className="text-center">
              <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                완료 사진이 업로드되었습니다
              </p>
            </div>
          </div>
        </div>

        {/* 결제 정보 */}
        <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            결제 정보
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
              <span className="text-gray-600" style={{ fontFamily: 'GmarketSans, sans-serif' }}>총 견적 금액</span>
              <span className="font-bold text-gray-900" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {formatPrice(quotePrice)}원
              </span>
            </div>

            <div className="flex justify-between items-center p-3 bg-green-50 rounded-xl border border-green-200">
              <span className="text-green-700" style={{ fontFamily: 'GmarketSans, sans-serif' }}>선입금 (완료)</span>
              <span className="font-bold text-green-600" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                ✓ {formatPrice(depositAmount)}원
              </span>
            </div>

            <div className="flex justify-between items-center p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border-2 border-indigo-200">
              <span className="text-indigo-900 font-medium" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                잔금 (90%)
              </span>
              <span className="text-2xl font-bold text-indigo-600" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {formatPrice(balanceAmount)}원
              </span>
            </div>
          </div>
        </div>

        {/* 잔금 결제 버튼 */}
        <button
          onClick={() => setShowBalanceModal(true)}
          className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg flex items-center justify-center gap-2"
          style={{ fontFamily: 'GmarketSans, sans-serif' }}
        >
          <CheckCircle2 className="w-5 h-5" />
          잔금 결제하기 ({formatPrice(balanceAmount)}원)
        </button>

        {/* 안내 메시지 */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
          <p className="font-medium text-amber-900 mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            💡 잔금 결제 안내
          </p>
          <ul className="space-y-1 text-sm text-amber-700" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            <li>• 이사가 정상적으로 완료되었는지 확인해주세요</li>
            <li>• 잔금 결제 후 거래가 완료됩니다</li>
            <li>• 결제 완료 후 리뷰를 작성해주시면 감사하겠습니다</li>
          </ul>
        </div>
      </div>

      {/* 잔금 결제 모달 */}
      {requestData.selectedQuote && (
        <BalancePaymentModal
          isOpen={showBalanceModal}
          onClose={() => setShowBalanceModal(false)}
          onSuccess={handleBalanceSuccess}
          estimateId={requestData.id}
          companyName={requestData.selectedQuote.companyName}
          quotePrice={quotePrice}
        />
      )}
    </>
  );
}
