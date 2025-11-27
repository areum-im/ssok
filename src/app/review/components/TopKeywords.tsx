g// src/app/review/components/TopKeywords.tsx
import React from 'react';
import { Sparkles } from 'lucide-react';
import { KeywordStat } from '@/app/api/reviewService';

interface TopKeywordsProps {
  topKeywords: KeywordStat[];
  selectedKeyword: string | null;
  onKeywordClick: (keyword: string) => void;
}

export function TopKeywords({ topKeywords, selectedKeyword, onKeywordClick }: TopKeywordsProps) {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-5 h-5 text-primary" />
        <h3 className="text-foreground">인기 키워드 TOP 6</h3>
      </div>
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
        {topKeywords.map((item, idx) => (
          <button
            key={item.keyword}
            onClick={() => onKeywordClick(item.keyword)}
            className={`group px-3 sm:px-4 py-2 sm:py-2.5 border rounded-xl text-xs sm:text-sm transition-all duration-200 cursor-pointer flex items-center gap-1.5 sm:gap-2 flex-shrink-0 hover:scale-105 shadow-sm ${
              selectedKeyword === item.keyword
                ? 'bg-primary text-white border-primary'
                : 'bg-card border-border/30 text-foreground hover:bg-primary hover:border-primary hover:text-white'
            }`}
          >
            <span className={selectedKeyword === item.keyword ? 'text-white' : 'text-primary group-hover:text-white'}>#{idx + 1}</span>
            <span>{item.keyword}</span>
            <span className="text-xs opacity-70">{item.count}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
