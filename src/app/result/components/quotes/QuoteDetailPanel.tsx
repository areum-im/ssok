import React, { useState } from 'react';
import {
  X,
  Star,
  Phone,
  MapPin,
  FileText,
  CheckCircle2,
  Package,
  MessageCircle,
} from 'lucide-react';
import { QuoteResponse } from '@/types/request';
import DepositPaymentModal from './DepositPaymentModal';
import { selectEstimateQuote } from '@/app/api/requestService';

interface QuoteDetailPanelProps {
  quote: QuoteResponse | null;
  onClose: () => void;
  estimateId: string;
  requestStatus?: 'REQUESTED' | 'IN_PROGRESS' | 'COMPLETED' | 'SELECTED' | 'DEPOSIT_PAID' | 'MOVE_COMPLETED' | 'BALANCE_PAID' | 'CANCELED';
  onVendorSelected?: () => void;
}

export default function QuoteDetailPanel({ quote, onClose, estimateId, requestStatus, onVendorSelected }: QuoteDetailPanelProps) {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);

  console.log('QuoteDetailPanel received quote:', quote); // Debug log
  console.log('QuoteDetailPanel requestStatus:', requestStatus); // Debug log

  if (!quote) return null;

  // 이미 선택되었거나 완료된 견적인지 확인
  const isAlreadySelected = requestStatus === 'SELECTED' || requestStatus === 'COMPLETED' || requestStatus === 'DEPOSIT_PAID';

  const handleSelectClick = () => {
    console.log('🔵 handleSelectClick 호출됨');
    console.log('🔵 requestStatus:', requestStatus);
    console.log('🔵 isAlreadySelected:', isAlreadySelected);

    if (isAlreadySelected) {
      alert('이미 업체를 선택하셨습니다.');
      return;
    }

    console.log('🔵 모달 표시 시작');
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = () => {
    alert('✔️ 선입금 결제가 완료되었습니다!');
    setShowPaymentModal(false);
    if (onVendorSelected) {
      onVendorSelected();
    }
    onClose();
    window.location.reload();
  };

  // 가격 포맷팅
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  return (
    <>
      {/* 우측 패널 */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[500px] bg-white border-l border-[#A3B3C1]/30 shadow-2xl transform transition-transform duration-500 ease-in-out z-50 ${quote ? 'translate-x-0' : 'translate-x-full'
          }`}
      >
        <div className="h-full flex flex-col">
          {/* 패널 헤더 */}
          <div className="px-4 sm:px-6 py-6 border-b border-[#A3B3C1]/30">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#F8FAFC] flex items-center justify-center text-2xl">
                  {quote.vendorImageUrl || quote.profileImageUrl ? (
                    <img
                      src={quote.vendorImageUrl || quote.profileImageUrl || ''}
                      alt={quote.companyName}
                      className="w-full h-full rounded-xl object-cover"
                    />
                  ) : (
                    <span>🏢</span>
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#1E293B]">{quote.companyName}</h2>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span className="text-sm font-medium text-[#1E293B]">
                      {quote.rating.toFixed(1)}
                    </span>
                    <span className="text-sm text-[#64748B]">({quote.reviewCount}개 리뷰)</span>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-xl hover:bg-[#F8FAFC] flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-[#64748B]" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {quote.certifications.map((cert) => (
                <span
                  key={cert}
                  className="flex items-center gap-1 px-2 py-1 text-xs font-medium bg-green-50 text-green-700 border border-green-200 rounded-full"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {cert}
                </span>
              ))}
            </div>
          </div>

          {/* 패널 내용 - 스크롤 가능 */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-6">
            {/* 견적 금액 */}
            <div className="bg-gradient-to-br from-[#6366F1]/10 to-[#6366F1]/5 rounded-xl p-6 border-2 border-[#6366F1]/30">
              <div className="text-center">
                <p className="text-sm text-[#64748B] mb-2">총 견적 금액</p>
                <div className="flex items-baseline justify-center gap-2 mb-2">
                  <span className="text-4xl font-bold text-[#6366F1]">
                    {formatPrice(quote.quotePrice)}
                  </span>
                  <span className="text-xl text-[#1E293B]">원</span>
                </div>
                <p className="text-xs text-[#64748B]">부가세 포함</p>
              </div>
            </div>

            {/* 업체 정보 */}
            {(quote.contact || quote.address || quote.businessRegistrationNumber) && (
              <div>
                <h3 className="text-base font-bold text-[#1E293B] mb-3">업체 정보</h3>
                <div className="space-y-2 text-sm">
                  {quote.contact && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-[#F8FAFC]">
                      <Phone className="w-4 h-4 text-[#64748B]" />
                      <span className="text-[#1E293B]">{quote.contact}</span>
                    </div>
                  )}
                  {quote.address && (
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-[#F8FAFC]">
                      <MapPin className="w-4 h-4 text-[#64748B] mt-0.5" />
                      <span className="text-[#1E293B]">{quote.address}</span>
                    </div>
                  )}
                  {quote.businessRegistrationNumber && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-[#F8FAFC]">
                      <FileText className="w-4 h-4 text-[#64748B]" />
                      <span className="text-[#1E293B]">
                        사업자번호: {quote.businessRegistrationNumber}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 업체 메시지 */}
            {quote.vendorMessage && (
              <div>
                <h3 className="text-base font-bold text-[#1E293B] mb-3">업체 메시지</h3>
                <div className="bg-[#F8FAFC] rounded-xl p-4 border border-[#A3B3C1]/30">
                  <div className="flex items-start gap-2">
                    <MessageCircle className="w-4 h-4 text-[#64748B] mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-[#1E293B] leading-relaxed">{quote.vendorMessage}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 패널 하단 - 액션 버튼 */}
          <div className="px-4 sm:px-6 py-4 border-t border-[#A3B3C1]/30 space-y-2">
            <button
              onClick={handleSelectClick}
              disabled={isSelecting || isAlreadySelected}
              className={`w-full py-3 font-medium rounded-xl transition-colors flex items-center justify-center gap-2 ${isAlreadySelected
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-[#6366F1] text-white hover:bg-[#5558E3]'
                }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isAlreadySelected ? '이미 선택된 견적입니다' : isSelecting ? '처리 중...' : '이 업체 선택하기'}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button className="py-2 bg-white text-[#64748B] font-medium rounded-xl border border-[#A3B3C1]/30 hover:border-[#6366F1] hover:text-[#6366F1] transition-colors flex items-center justify-center gap-2">
                <MessageCircle className="w-4 h-4" />
                문의하기
              </button>
              <button className="py-2 bg-white text-[#64748B] font-medium rounded-xl border border-[#A3B3C1]/30 hover:border-[#6366F1] hover:text-[#6366F1] transition-colors flex items-center justify-center gap-2">
                <Phone className="w-4 h-4" />
                전화하기
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 오버레이 - 블러 제거 */}
      {quote && (
        <div
          className="fixed inset-0 bg-black/20 z-40 transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      {/* Deposit Payment Modal */}
      <DepositPaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSuccess={handlePaymentSuccess}
        estimateId={estimateId}
        quoteId={quote.id}
        companyName={quote.companyName}
        quotePrice={quote.quotePrice}
      />
    </>
  );
}
