import React from 'react';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { CheckCircle2, CreditCard, Star, MessageCircle, Phone } from 'lucide-react';

interface QuoteActionButtonsProps {
  status: string;
  companyName: string;
  amount: number;
  quoteId: string;
  estimateRequestId: string;
  vendorId: string;
  onSelectQuote: () => void;
  onDepositPayment: () => void;
  onBalancePayment: () => void;
  onReviewClick: () => void;
}

/**
 * 견적 상태에 따른 액션 버튼 렌더링
 *
 * 상태 흐름:
 * 1. PENDING/REQUESTED → "업체 선택하기" (선택 + 선입금)
 * 2. SELECTED → "선입금 결제하기"
 * 3. DEPOSIT_PAID → "선입금 완료" (비활성)
 * 4. MOVE_COMPLETED → "잔금 결제하기" (90%)
 * 5. BALANCE_PAID/COMPLETED → "리뷰 작성하기"
 */
export default function QuoteActionButtons({
  status,
  companyName,
  amount,
  quoteId,
  estimateRequestId,
  vendorId,
  onSelectQuote,
  onDepositPayment,
  onBalancePayment,
  onReviewClick,
}: QuoteActionButtonsProps) {

  // 상태 정규화 (대소문자 무관)
  const normalizedStatus = status?.toUpperCase() || 'PENDING';

  console.log('[QuoteActionButtons] 상태:', normalizedStatus, '업체:', companyName);

  // 1. 이사 완료 → 잔금 결제 (최우선)
  if (normalizedStatus === 'MOVE_COMPLETED') {
    return (
      <>
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-3">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-blue-900 text-sm mb-1 font-medium">
                이사가 완료되었습니다!
              </p>
              <p className="text-blue-700 text-xs">
                업체가 전달한 완료 내용을 확인하고 잔금(90%)을 결제해주세요.
              </p>
            </div>
          </div>
        </div>
        <SSoKButton
          variant="primary"
          className="w-full py-3"
          onClick={(e) => {
            e.stopPropagation();
            onBalancePayment();
          }}
        >
          <CreditCard className="w-4 h-4 mr-2" />
          잔금 결제하기 (90%)
        </SSoKButton>
        <ContactButtons />
      </>
    );
  }

  // 2. 잔금 결제 완료 → 리뷰 작성
  if (normalizedStatus === 'BALANCE_PAID' || normalizedStatus === 'COMPLETED') {
    return (
      <>
        <SSoKButton
          variant="primary"
          className="w-full py-3"
          onClick={(e) => {
            e.stopPropagation();
            onReviewClick();
          }}
        >
          <Star className="w-4 h-4 mr-1.5" />
          리뷰 작성하기
        </SSoKButton>
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
          <CheckCircle2 className="w-4 h-4 inline mr-2" />
          이사가 완료되었습니다. 서비스는 어떠셨나요?
        </div>
        <ContactButtons />
      </>
    );
  }

  // 3. 업체 선택 완료 → 선입금 결제
  if (normalizedStatus === 'SELECTED') {
    return (
      <>
        <SSoKButton
          variant="primary"
          className="w-full py-3"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            console.log('선입금 결제 버튼 클릭!');
            onDepositPayment();
          }}
        >
          <CreditCard className="w-4 h-4 mr-1.5" />
          선입금 결제하기 (10%)
        </SSoKButton>
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700 mt-2">
          <CheckCircle2 className="w-4 h-4 inline mr-2" />
          업체 선택 완료! 선입금을 결제해주세요.
        </div>
        <ContactButtons />
      </>
    );
  }

  // 4. 선입금 완료 → 대기 (비활성)
  if (normalizedStatus === 'ACCEPTED' || normalizedStatus === 'DEPOSIT_PAID') {
    return (
      <>
        <SSoKButton
          variant="outline"
          className="w-full py-3 border-[#6366F1] text-[#6366F1] bg-[#6366F1]/5 cursor-default"
          disabled
        >
          <CheckCircle2 className="w-4 h-4 mr-1.5" />
          선입금 완료 - 이사일 대기 중
        </SSoKButton>
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
          <CheckCircle2 className="w-4 h-4 inline mr-2" />
          선입금이 완료되었습니다. 이사일을 기다려주세요!
        </div>
        <ContactButtons />
      </>
    );
  }

  // 5. 기본 → 업체 선택하기
  return (
    <>
      <SSoKButton
        variant="primary"
        className="w-full py-3"
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          console.log('업체 선택 버튼 클릭!');
          onSelectQuote();
        }}
      >
        <CheckCircle2 className="w-4 h-4 mr-1.5" />
        이 업체 선택하기
      </SSoKButton>
      <ContactButtons />
    </>
  );
}

/**
 * 문의하기/전화하기 공통 버튼
 */
function ContactButtons() {
  return (
    <div className="grid grid-cols-2 gap-2 mt-2">
      <SSoKButton
        variant="ghost"
        className="w-full"
        onClick={(e) => {
          e.stopPropagation();
          alert('문의하기 기능은 준비중입니다.');
        }}
      >
        <MessageCircle className="w-4 h-4 mr-1.5" />
        문의하기
      </SSoKButton>
      <SSoKButton
        variant="ghost"
        className="w-full"
        onClick={(e) => {
          e.stopPropagation();
          alert('전화하기 기능은 준비중입니다.');
        }}
      >
        <Phone className="w-4 h-4 mr-1.5" />
        전화하기
      </SSoKButton>
    </div>
  );
}
