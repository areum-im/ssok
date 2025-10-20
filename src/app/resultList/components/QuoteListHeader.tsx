// src/app/resultList/components/QuoteListHeader.tsx
'use client';

import React from 'react';

interface QuoteListHeaderProps {
  sortBy: string;
  filterBy: string;
  setSortBy: (sort: string) => void;
  setFilterBy: (filter: string) => void;
}

export default function QuoteListHeader({
  sortBy,
  filterBy,
  setSortBy,
  setFilterBy,
}: QuoteListHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
      <h1 className="text-4xl font-bold tracking-tighter">Moving Quotes</h1>
      <div className="flex items-center gap-2">
        {/* [백엔드 연동] TODO: 정렬 및 필터링 기능을 백엔드 API와 연동해야 합니다. */}
        <button
          className={`px-4 py-2 rounded-lg text-sm font-bold ${sortBy === 'latest' ? 'bg-primary/20 text-primary' : 'bg-surface-light dark:bg-surface-dark hover:bg-primary/10'}`}
          onClick={() => setSortBy('latest')}
        >
          Sort by Latest
        </button>
        <button
          className={`px-4 py-2 rounded-lg text-sm font-bold ${sortBy === 'price-asc' ? 'bg-primary/20 text-primary' : 'bg-surface-light dark:bg-surface-dark hover:bg-primary/10'}`}
          onClick={() => setSortBy('price-asc')}
        >
          Sort by Price (Low to High)
        </button>
        {/* 필터 버튼은 예시로 하나만 남겨둡니다. */}
        <button
          className={`px-4 py-2 rounded-lg text-sm font-bold ${filterBy === 'top-rated' ? 'bg-primary/20 text-primary' : 'bg-surface-light dark:bg-surface-dark hover:bg-primary/10'}`}
          onClick={() => setFilterBy('top-rated')}
        >
          Top Rated
        </button>
      </div>
    </div>
  );
}
