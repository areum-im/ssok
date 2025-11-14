import React from 'react';
import { ArrowUpDown, Star, Filter, MapPin } from 'lucide-react';

type SortType = 'price' | 'rating' | 'latest' | 'distance';

interface QuoteSortBarProps {
  sortBy: SortType;
  onSortChange: (sortType: SortType) => void;
}

export default function QuoteSortBar({ sortBy, onSortChange }: QuoteSortBarProps) {
  const sortOptions: { value: SortType; label: string; icon: React.ReactNode }[] = [
    { value: 'price', label: '낮은 가격순', icon: <ArrowUpDown className="w-4 h-4 mr-1.5" /> },
    { value: 'rating', label: '높은 평점순', icon: <Star className="w-4 h-4 mr-1.5" /> },
    { value: 'latest', label: '최신순', icon: <Filter className="w-4 h-4 mr-1.5" /> },
    { value: 'distance', label: '거리순', icon: <MapPin className="w-4 h-4 mr-1.5" /> },
  ];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
      <h2 className="text-lg sm:text-xl font-bold text-[#1E293B]">받은 견적 목록</h2>

      {/* 정렬 버튼들 */}
      <div className="flex flex-wrap gap-2">
        {sortOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => onSortChange(option.value)}
            className={`flex items-center px-3 sm:px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              sortBy === option.value
                ? 'bg-[#6366F1] text-white shadow-md'
                : 'bg-white text-[#64748B] border border-[#A3B3C1]/30 hover:border-[#6366F1] hover:text-[#6366F1]'
            }`}
          >
            {option.icon}
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
