'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '@/app/api/authConfig';
import { selectEstimateQuote } from '@/app/api/requestService';

interface DepositPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  estimateId: string;
  quoteId: string;
  companyName: string;
  quotePrice: number;
}

export default function DepositPaymentModal({
  isOpen,
  onClose,
  onSuccess,
  estimateId,
  quoteId,
  companyName,
  quotePrice,
}: DepositPaymentModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  // 선입금 금액 계산 (10%)
  const depositAmount = Math.floor(quotePrice * 0.1);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    const formatted = value.match(/.{1,4}/g)?.join('-') || value;
    if (value.length <= 16) {
      setCardNumber(formatted);
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 2) {
      setExpiry(value);
    } else if (value.length <= 4) {
      setExpiry(`${value.slice(0, 2)}/${value.slice(2)}`);
    }
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 3) {
      setCvc(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      // 1. 견적 선택 API 호출
      await selectEstimateQuote(estimateId, quoteId);

      // 2. 선입금 처리 API 호출 (PATCH 메서드)
      await api.patch(`/estimates/${estimateId}/deposit`);

      await new Promise((resolve) => setTimeout(resolve, 1000));
      onSuccess();
    } catch (error) {
      console.error('선입금 처리 실패:', error);
      alert('선입금 처리에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsProcessing(false);
    }
  };

  console.log('🔥 DepositPaymentModal 렌더링:', { isOpen, estimateId, quoteId, companyName, quotePrice });
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-[9999]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl p-8 max-w-md w-full mx-4 shadow-2xl z-[9999]"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                선입금 결제 (10%)
              </h2>
              <button onClick={onClose} className="w-10 h-10 rounded-xl hover:bg-[#F8FAFC] flex items-center justify-center transition-colors">
                <X className="w-5 h-5 text-[#64748B]" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-[#F8FAFC] rounded-xl p-4 border-2 border-[#E2E8F0]">
                <p className="text-sm text-[#64748B] mb-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>선택한 업체</p>
                <p className="text-lg font-bold text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{companyName}</p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>총 견적 금액</span>
                  <span className="text-lg font-bold text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formatPrice(quotePrice)}원</span>
                </div>

                <div className="bg-gradient-to-br from-[#6366F1]/10 to-[#6366F1]/5 rounded-xl p-6 border-2 border-[#6366F1]/30">
                  <p className="text-sm text-[#64748B] mb-2 text-center" style={{ fontFamily: 'GmarketSans, sans-serif' }}>선입금 (10%)</p>
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-3xl font-bold text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formatPrice(depositAmount)}</span>
                    <span className="text-xl text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>원</span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-sm">
                  <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>잔금 (이사 완료 후)</span>
                  <span className="font-bold text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{formatPrice(quotePrice - depositAmount)}원</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    <CreditCard className="w-4 h-4 inline mr-2" />카드 번호
                  </label>
                  <input type="text" value={cardNumber} onChange={handleCardNumberChange} placeholder="0000-0000-0000-0000" className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors" style={{ fontFamily: 'GmarketSans, sans-serif' }} required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>유효기간</label>
                    <input type="text" value={expiry} onChange={handleExpiryChange} placeholder="MM/YY" className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors" style={{ fontFamily: 'GmarketSans, sans-serif' }} required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>CVC</label>
                    <input type="text" value={cvc} onChange={handleCvcChange} placeholder="123" className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors" style={{ fontFamily: 'GmarketSans, sans-serif' }} required />
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <div className="flex gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-amber-900" style={{ fontFamily: 'GmarketSans, sans-serif' }}>선입금 안내</p>
                    <p className="text-sm text-amber-700" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      • 선입금은 총 금액의 10%입니다<br />
                      • 이사 완료 후 잔금 90%를 결제합니다<br />
                      • 선입금 결제 후 업체와 일정을 조율하세요
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={onClose} className="flex-1 px-6 py-3 bg-white text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:border-[#6366F1] hover:text-[#6366F1] transition-all" style={{ fontFamily: 'GmarketSans, sans-serif' }} disabled={isProcessing}>취소</button>
                <button type="submit" className="flex-1 px-6 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed" style={{ fontFamily: 'GmarketSans, sans-serif' }} disabled={isProcessing}>
                  {isProcessing ? '처리 중...' : <><CheckCircle2 className="w-5 h-5" />선입금 결제</>}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
