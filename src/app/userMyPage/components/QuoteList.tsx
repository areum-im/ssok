// 이사 견적 목록을 표시하는 UI 컴포넌트입니다.

import Link from 'next/link';

// 1. 데이터 타입을 정의합니다.
interface Quote {
  id: string;
  date: string;
  status: string;
}

// 2. 이 컴포넌트가 받을 props의 타입을 정의합니다.
interface QuoteListProps {
  quotes: Quote[];
}

// 3. 상태(Status)에 따라 다른 스타일을 반환하는 헬퍼 함수
// 이 함수는 견적 목록에서만 사용되므로, 이 컴포넌트 안에 함께 둡니다.
const getStatusBadge = (status: string) => {
  switch (status) {
    case 'In Progress': return 'bg-yellow-500/20 text-yellow-400';
    case 'Confirmed': return 'bg-green-500/20 text-green-400';
    case 'Completed': return 'bg-gray-500/20 text-gray-400';
    default: return 'bg-gray-500/20 text-gray-400';
  }
};

// 4. QuoteList 컴포넌트 정의
export default function QuoteList({ quotes }: QuoteListProps) {
  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-white">Your Moving Quotes</h2>
        <button className="flex items-center gap-2 rounded border border-ssok-silver/50 bg-ssok-silver/10 px-4 py-2 text-sm font-bold text-ssok-silver transition-colors hover:bg-ssok-silver/20">
          Request New Quote
        </button>
      </div>
      {/* 테이블을 감싸는 이 div는 화면이 작아졌을 때 테이블 내용이 깨지지 않고, 좌우로 스크롤될 수 있도록 해주는 중요한 반응형 처리입니다. */}
      <div className="overflow-hidden rounded-lg border border-border-dark bg-surface-dark">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-black/20">
              <tr>
                <th className="px-6 py-3 text-left font-medium text-white/70">Request ID</th>
                <th className="px-6 py-3 text-left font-medium text-white/70">Date</th>
                <th className="px-6 py-3 text-left font-medium text-white/70">Status</th>
                <th className="px-6 py-3 text-right font-medium text-white/70">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-dark">
              {/* 부모로부터 받은 quotes 배열을 map 함수로 순회하며 각 견적을 테이블 행으로 렌더링합니다. */}
              {quotes.map((quote) => (
                <tr key={quote.id}>
                  <td className="whitespace-nowrap px-6 py-4 font-mono text-white">{quote.id}</td>
                  <td className="whitespace-nowrap px-6 py-4 text-white/70">{quote.date}</td>
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className={`inline-flex items-center gap-2 font-medium px-3 py-1 rounded-full ${getStatusBadge(quote.status)}`}>
                      {quote.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-right">
                    <Link className="font-bold text-ssok-silver transition-opacity hover:opacity-80" href="#">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
