import React from 'react';
import DepositPaymentModal from '@/app/result/components/quotes/DepositPaymentModal';
import BalancePaymentModal from '@/app/result/components/quotes/BalancePaymentModal';
import { ReviewFormModal } from '@/app/review/components/ReviewFormModal';

interface QuoteModalsProps {
  // 선입금 모달
  showPaymentModal: boolean;
  pendingQuoteSelection: {
    quoteId: string;
    auctionId: string;
    companyName: string;
    amount: number;
  } | null;
  onClosePaymentModal: () => void;
  onPaymentSuccess: () => void;

  // 잔금 모달
  showBalanceModal: boolean;
  balancePaymentInfo: {
    auctionId: string;
    companyName: string;
    amount: number;
    partnerId?: string;
  } | null;
  onCloseBalanceModal: () => void;
  onBalanceSuccess: () => void;

  // 리뷰 모달
  showReviewModal: boolean;
  reviewTarget: {
    estimateRequestId: string;
    partnerId: string;
    partnerName: string;
    region?: string;
  } | null;
  onCloseReviewModal: () => void;
  onReviewSubmit: (reviewData: any) => Promise<void>;
}

/**
 * 견적 관련 모든 모달을 관리하는 컴포넌트
 * - 선입금 결제 모달
 * - 잔금 결제 모달
 * - 리뷰 작성 모달
 */
export default function QuoteModals({
  showPaymentModal,
  pendingQuoteSelection,
  onClosePaymentModal,
  onPaymentSuccess,
  showBalanceModal,
  balancePaymentInfo,
  onCloseBalanceModal,
  onBalanceSuccess,
  showReviewModal,
  reviewTarget,
  onCloseReviewModal,
  onReviewSubmit,
}: QuoteModalsProps) {
  return (
    <>
      {/* 선입금 결제 모달 */}
      <DepositPaymentModal
        isOpen={showPaymentModal}
        onClose={onClosePaymentModal}
        onSuccess={onPaymentSuccess}
        estimateId={pendingQuoteSelection?.auctionId || ''}
        quoteId={pendingQuoteSelection?.quoteId || ''}
        companyName={pendingQuoteSelection?.companyName || ''}
        quotePrice={pendingQuoteSelection?.amount || 0}
      />

      {/* 잔금 결제 모달 */}
      <BalancePaymentModal
        isOpen={showBalanceModal}
        onClose={onCloseBalanceModal}
        onSuccess={onBalanceSuccess}
        estimateId={balancePaymentInfo?.auctionId || ''}
        companyName={balancePaymentInfo?.companyName || ''}
        quotePrice={balancePaymentInfo?.amount || 0}
      />

      {/* 리뷰 작성 모달 */}
      <ReviewFormModal
        isOpen={showReviewModal}
        onClose={onCloseReviewModal}
        onSubmit={onReviewSubmit}
        initialPartnerId={reviewTarget?.partnerId}
        initialPartnerName={reviewTarget?.partnerName}
        initialRegion={reviewTarget?.region}
        estimateRequestId={reviewTarget?.estimateRequestId || ''}
      />
    </>
  );
}
