import React, { useState } from 'react';
import { QuoteResponse } from '@/types/request';
import QuoteSortBar from './QuoteSortBar';
import QuoteCard from './QuoteCard';

type SortType = 'price' | 'rating' | 'latest' | 'distance';

interface QuoteListProps {
  quotes: QuoteResponse[];
  selectedQuoteId: string | null;
  onQuoteSelect: (quote: QuoteResponse) => void;
}

export default function QuoteList({ quotes, selectedQuoteId, onQuoteSelect }: QuoteListProps) {
  const [sortBy, setSortBy] = useState<SortType>('price');

  // 정렬 로직
  const sortedQuotes = [...quotes].sort((a, b) => {
    switch (sortBy) {
      case 'price':
        return a.quotePrice - b.quotePrice;
      case 'rating':
        return b.rating - a.rating;
      case 'latest':
        // isNew가 true인 것을 우선
        if (a.isNew && !b.isNew) return -1;
        if (!a.isNew && b.isNew) return 1;
        // 그 다음은 quotedAt 기준
        return new Date(b.quotedAt).getTime() - new Date(a.quotedAt).getTime();
      case 'distance':
        // TODO: 실제 거리 계산 로직 필요
        return 0;
      default:
        return 0;
    }
  });

  // 통계 계산
  const lowestPrice = quotes.length > 0 ? Math.min(...quotes.map((q) => q.quotePrice)) : 0;
  const highestRating = quotes.length > 0 ? Math.max(...quotes.map((q) => q.rating)) : 0;

  return (
    <div>
      <QuoteSortBar sortBy={sortBy} onSortChange={setSortBy} />

      <div className="space-y-3">
        {sortedQuotes.map((quote) => (
          <QuoteCard
            key={quote.id}
            quote={quote}
            isSelected={selectedQuoteId === quote.id}
            isLowestPrice={quote.quotePrice === lowestPrice}
            isHighestRating={quote.rating === highestRating}
            onClick={() => onQuoteSelect(quote)}
          />
        ))}

        {quotes.length === 0 && (
          <div className="text-center py-20">
            <p className="text-gray-500">아직 받은 견적이 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
