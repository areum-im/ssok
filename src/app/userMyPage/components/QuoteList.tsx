// /src/app/userMyPage/components/QuoteList.tsx
import Link from 'next/link';
import { EstimateRequestResponse } from '@/types';

// 1. 이 컴포넌트가 받을 props의 타입을 정의합니다.
interface QuoteListProps {
  quotes: EstimateRequestResponse[];
  isLoading?: boolean;
}

// 2. 상태(Status)에 따라 다른 스타일과 한글 이름을 반환하는 헬퍼 함수
const getStatusInfo = (status: EstimateRequestResponse['status']) => {
  switch (status) {
    case 'REQUESTED':
      return { label: '견적요청', className: 'bg-blue-500/20 text-blue-400' };
    case 'SELECTED':
      return { label: '업체선택', className: 'bg-green-500/20 text-green-400' };
    case 'COMPLETED':
      return { label: '이사완료', className: 'bg-gray-500/20 text-gray-400' };
    case 'CANCELED':
      return { label: '취소됨', className: 'bg-red-500/20 text-red-400' };
    default:
      return { label: status, className: 'bg-gray-500/20 text-gray-400' };
  }
};

// 3. QuoteList 컴포넌트 정의
export default function QuoteList({ quotes, isLoading = false }: QuoteListProps) {
  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-white">Your Moving Quotes</h2>
        <Link
          href="/request"
          className="flex items-center gap-2 rounded border border-ssok-silver/50 bg-ssok-silver/10 px-4 py-2 text-sm font-bold text-ssok-silver transition-colors hover:bg-ssok-silver/20"
        >
          + Request New Quote
        </Link>
      </div>
      <div className="overflow-hidden rounded-lg border border-border-dark bg-surface-dark">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-black/20">
              <tr>
                <th className="px-6 py-3 text-left font-medium text-white/70">이사 정보</th>
                <th className="px-6 py-3 text-left font-medium text-white/70">이사 날짜</th>
                <th className="px-6 py-3 text-left font-medium text-white/70">요청일</th>
                <th className="px-6 py-3 text-left font-medium text-white/70">상태</th>
                <th className="px-6 py-3 text-right font-medium text-white/70">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-dark">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-white/60">로딩 중...</td>
                </tr>
              ) : quotes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-white/60">요청한 견적이 없습니다.</td>
                </tr>
              ) : (
                quotes.map((quote) => {
                  const statusInfo = getStatusInfo(quote.status);
                  return (
                    <tr key={quote.id}>
                      <td className="whitespace-nowrap px-6 py-4 text-white">
                        <div className="font-medium">{quote.fromAddress}</div>
                        <div className="text-white/60">→ {quote.toAddress}</div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-white/70">{quote.moveDate}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-white/70">
                        {new Date(quote.requestedAt).toLocaleDateString('ko-KR')}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className={`inline-flex items-center gap-2 font-medium px-3 py-1 rounded-full ${statusInfo.className}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <Link 
                          className="font-bold text-ssok-silver transition-opacity hover:opacity-80"
                          href={`/result?requestId=${quote.id}`}>
                          견적 보기
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}