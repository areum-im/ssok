// /src/app/userMyPage/components/QuoteList.tsx
import Link from 'next/link';
import { EstimateRequestResponse } from '@/types/request';

// 1. 이 컴포넌트가 받을 props의 타입을 정의합니다.
interface QuoteListProps {
  quotes: EstimateRequestResponse[];
  isLoading?: boolean;
}

// 2. 상태(Status)에 따라 다른 스타일과 한글 이름을 반환하는 헬퍼 함수
const getStatusInfo = (status: EstimateRequestResponse['status']) => {
  switch (status) {
    case 'REQUESTED':
      return { label: '견적요청', className: 'bg-blue-100 text-blue-700 border border-blue-200 shadow-[0px_2px_8px_rgba(0,0,0,0.1)]' };
    case 'SELECTED':
      return { label: '업체선택', className: 'bg-emerald-100 text-emerald-700 border border-emerald-200 shadow-[0px_2px_8px_rgba(0,0,0,0.1)]' };
    case 'COMPLETED':
      return { label: '이사완료', className: 'bg-purple-100 text-purple-700 border border-purple-200 shadow-[0px_2px_8px_rgba(0,0,0,0.1)]' };
    case 'CANCELED':
      return { label: '취소됨', className: 'bg-rose-100 text-rose-700 border border-rose-200 shadow-[0px_2px_8px_rgba(0,0,0,0.1)]' };
    default:
      return { label: status, className: 'bg-gray-100 text-gray-700 border border-gray-200 shadow-[0px_2px_8px_rgba(0,0,0,0.1)]' };
  }
};

// 3. QuoteList 컴포넌트 정의
export default function QuoteList({ quotes, isLoading = false }: QuoteListProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Link
          href="/request"
          className="flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white shadow-[0px_2px_8px_rgba(0,0,0,0.2)] transition-all"
          style={{ background: 'linear-gradient(90deg, #D360F0, #6841E3)' }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'linear-gradient(90deg, #926CE0, #5F39CA)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'linear-gradient(90deg, #D360F0, #6841E3)'}
        >
          + Request New Quote
        </Link>
      </div>

      {isLoading ? (
        <div className="bg-[#FAFAFA] rounded-3xl shadow-[0px_2px_8px_rgba(0,0,0,0.2)] p-12 text-center">
          <p className="text-[#7000E3] font-medium">로딩 중...</p>
        </div>
      ) : quotes.length === 0 ? (
        <div className="bg-[#FAFAFA] rounded-3xl shadow-[0px_2px_8px_rgba(0,0,0,0.2)] p-12 text-center">
          <p className="text-[#5D5753] font-medium">요청한 견적이 없습니다.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {quotes.map((quote) => {
            const statusInfo = getStatusInfo(quote.status);
            return (
              <div
                key={quote.id}
                className="bg-[#FAFAFA] rounded-3xl shadow-[0px_2px_8px_rgba(0,0,0,0.2)] p-6 transition-all hover:shadow-[0px_4px_12px_rgba(0,0,0,0.25)] hover:-translate-y-0.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  {/* 이사 정보 */}
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-[#212121] text-lg mb-1">{quote.fromAddress}</div>
                    <div className="text-[#5D5753] flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                      {quote.toAddress}
                    </div>
                  </div>

                  {/* 날짜 정보 */}
                  <div className="flex items-center gap-6">
                    <div className="text-sm">
                      <div className="text-[#5D5753] mb-1">이사 날짜</div>
                      <div className="font-semibold text-[#212121]">{quote.moveDate}</div>
                    </div>
                    <div className="text-sm">
                      <div className="text-[#5D5753] mb-1">요청일</div>
                      <div className="font-semibold text-[#212121]">
                        {new Date(quote.requestedAt).toLocaleDateString('ko-KR')}
                      </div>
                    </div>
                  </div>

                  {/* 상태 및 액션 */}
                  <div className="flex items-center gap-4">
                    <span className={`inline-flex items-center gap-2 font-semibold px-4 py-2 rounded-full ${statusInfo.className}`}>
                      {statusInfo.label}
                    </span>
                    <Link
                      className="font-semibold text-[#7000E3] hover:text-[#5F39CA] transition-colors whitespace-nowrap"
                      href={`/result/${quote.id}`}
                    >
                      견적 보기 →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}