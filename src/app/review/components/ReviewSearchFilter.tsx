// src/app/review/components/ReviewSearchFilter.tsx
'use client';

import React from 'react';

interface ReviewSearchFilterProps {
  searchTerm: string;
  filterRating: number | null;
  setSearchTerm: (term: string) => void;
  setFilterRating: (rating: number | null) => void;
}

export default function ReviewSearchFilter({
  searchTerm,
  filterRating,
  setSearchTerm,
  setFilterRating,
}: ReviewSearchFilterProps) {
  return (
    <div className="mb-8 space-y-4">
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <svg className="h-5 w-5 text-subtle-light dark:text-subtle-dark" fill="currentColor" height="20" viewBox="0 0 256 256" width="20" xmlns="http://www.w3.org/2000/svg">
            <path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"></path>
          </svg>
        </div>
        <input
          className="w-full rounded-lg border-transparent bg-surface-light py-3 pl-10 pr-4 text-text-light placeholder-subtle-light ring-1 ring-inset ring-surface-dark/10 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary dark:bg-surface-dark dark:text-text-dark dark:placeholder-subtle-dark dark:ring-surface-light/10 dark:focus:ring-primary"
          placeholder="Search reviews..."
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {/* [백엔드 연동] TODO: 필터링 기능을 백엔드 API와 연동해야 합니다. */}
        <button
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-opacity hover:opacity-80 ${filterRating === null ? 'bg-primary text-white' : 'bg-surface-light text-text-light ring-1 ring-inset ring-surface-dark/10 dark:bg-surface-dark dark:text-text-dark dark:ring-surface-light/10 dark:hover:bg-primary/20'}`}
          onClick={() => setFilterRating(null)}
        >
          All
        </button>
        {[5, 4].map((rating) => (
          <button
            key={rating}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${filterRating === rating ? 'bg-primary text-white' : 'bg-surface-light text-text-light ring-1 ring-inset ring-surface-dark/10 hover:bg-primary/10 dark:bg-surface-dark dark:text-text-dark dark:ring-surface-light/10 dark:hover:bg-primary/20'}`}
            onClick={() => setFilterRating(rating)}
          >
            {rating} stars
          </button>
        ))}
      </div>
    </div>
  );
}
