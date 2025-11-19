// src/components/design-system/SSoKActiveFilters.tsx
import React from 'react';
import { X } from 'lucide-react';

interface SSoKActiveFiltersProps {
  filters: {
    searchQuery?: string;
    region?: string;
    subRegion?: string;
    serviceType?: string;
    keyword?: string;
    partnerName?: string;
  };
  onClear: (filterKey: keyof SSoKActiveFiltersProps['filters']) => void;
  className?: string;
}

export const SSoKActiveFilters: React.FC<SSoKActiveFiltersProps> = ({ filters, onClear, className }) => {
  const hasActiveFilters = Object.values(filters).some(value => value && value !== '전체');

  if (!hasActiveFilters) {
    return null;
  }

  return (
    <div className={`flex flex-wrap gap-2 pt-3 ${className}`}>
      {filters.searchQuery && (
        <div className="flex items-center gap-1.5 bg-primary/10 text-primary text-xs px-3 py-1.5 rounded-lg">
          <span>검색: {filters.searchQuery}</span>
          <button onClick={() => onClear('searchQuery')} className="w-4 h-4 rounded-full hover:bg-primary/20 flex items-center justify-center text-primary/70 hover:text-primary">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
      {filters.keyword && (
        <div className="flex items-center gap-1.5 bg-primary/10 text-primary text-xs px-3 py-1.5 rounded-lg">
          <span>키워드: {filters.keyword}</span>
          <button onClick={() => onClear('keyword')} className="w-4 h-4 rounded-full hover:bg-primary/20 flex items-center justify-center text-primary/70 hover:text-primary">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
      {filters.region && filters.region !== '전체' && (
        <div className="flex items-center gap-1.5 bg-primary/10 text-primary text-xs px-3 py-1.5 rounded-lg">
          <span>
            지역: {filters.region} {filters.subRegion && filters.subRegion !== '전체' ? `> ${filters.subRegion}` : ''}
          </span>
          <button
            onClick={() => onClear('region')}
            className="w-4 h-4 rounded-full hover:bg-primary/20 flex items-center justify-center text-primary/70 hover:text-primary"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
      {filters.serviceType && filters.serviceType !== '전체' && (
        <div className="flex items-center gap-1.5 bg-primary/10 text-primary text-xs px-3 py-1.5 rounded-lg">
          <span>종류: {filters.serviceType}</span>
          <button onClick={() => onClear('serviceType')} className="w-4 h-4 rounded-full hover:bg-primary/20 flex items-center justify-center text-primary/70 hover:text-primary">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
      {filters.partnerName && (
        <div className="flex items-center gap-1.5 bg-primary/10 text-primary text-xs px-3 py-1.5 rounded-lg">
          <span>업체명: {filters.partnerName}</span>
          <button onClick={() => onClear('partnerName')} className="w-4 h-4 rounded-full hover:bg-primary/20 flex items-center justify-center text-primary/70 hover:text-primary">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
