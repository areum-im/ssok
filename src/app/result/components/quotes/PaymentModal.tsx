import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, CheckCircle2 } from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  companyName: string;
  quotePrice: number;
}

export default function PaymentModal({
  isOpen,
  onClose,
  onConfirm,
  companyName,
  quotePrice,
}: PaymentModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  // 카드 번호 포맷팅 (4자리마다 하이픈)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, ''); // 숫자만 추출
    const formatted = value.match(/.{1,4}/g)?.join('-') || value; // 4자리마다 하이픈
    if (value.length <= 16) {
      setCardNumber(formatted);
    }
  };

  // 유효기간 포맷팅 (MM/YY)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, ''); // 숫자만 추출
    if (value.length <= 2) {
      setExpiry(value);
    } else if (value.length <= 4) {
      setExpiry(`${value.slice(0, 2)}/${value.slice(2)}`);
    }
  };

  // CVC 입력 (숫자만, 최대 3자리)
  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 3) {
      setCvc(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // 형식적인 처리 시간 (1초 대기)
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setIsProcessing(false);
    onConfirm();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 오버레이 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-[9999]"
          />

          {/* 모달 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl p-8 max-w-md w-full mx-4 shadow-2xl z-[9999]"
          >
            {/* 헤더 */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                업체 선택 확정
              </h2>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-xl hover:bg-[#F8FAFC] flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-[#64748B]" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 업체 정보 */}
              <div className="bg-[#F8FAFC] rounded-xl p-4 border-2 border-[#E2E8F0]">
                <p className="text-sm text-[#64748B] mb-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  선택한 업체
                </p>
                <p className="text-lg font-bold text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  {companyName}
                </p>
              </div>

              {/* 견적 금액 */}
              <div className="bg-gradient-to-br from-[#6366F1]/10 to-[#6366F1]/5 rounded-xl p-6 border-2 border-[#6366F1]/30">
                <p className="text-sm text-[#64748B] mb-2 text-center" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  총 견적 금액
                </p>
                <div className="flex items-baseline justify-center gap-2">
                  <span className="text-3xl font-bold text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    {formatPrice(quotePrice)}
                  </span>
                  <span className="text-xl text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    원
                  </span>
                </div>
              </div>

              {/* 결제 정보 (형식적) */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    <CreditCard className="w-4 h-4 inline mr-2" />
                    카드 번호
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="0000-0000-0000-0000"
                    className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      유효기간
                    </label>
                    <input
                      type="text"
                      value={expiry}
                      onChange={handleExpiryChange}
                      placeholder="MM/YY"
                      className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      CVC
                    </label>
                    <input
                      type="text"
                      value={cvc}
                      onChange={handleCvcChange}
                      placeholder="123"
                      className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* 안내 메시지 */}
              <div className="bg-[#6366F1]/5 border border-[#6366F1]/20 rounded-xl p-4">
                <p className="text-sm text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  💡 이 업체를 선택하시면 견적 요청이 확정되며, 선택한 업체와 계약이 진행됩니다.
                </p>
              </div>

              {/* 버튼 */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-6 py-3 bg-white text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:border-[#6366F1] hover:text-[#6366F1] transition-all"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  disabled={isProcessing}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    '처리 중...'
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      선택 완료
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
