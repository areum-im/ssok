import React from 'react';
import {
  Filter,
  TrendingUp,
  Star,
  Clock,
  ChevronDown,
  MapPin,
  Package
} from 'lucide-react';

type SortType = 'recommend' | 'rating' | 'recent';

interface ReviewFilterBarProps {
  selectedSort: SortType;
  setSelectedSort: (sort: SortType) => void;
  selectedRegion: string | null;
  selectedServiceType: string | null;
  isAllFilterActive: boolean;
  handleFilterChange: () => void;
  setIsRegionModalOpen: (open: boolean) => void;
  setIsServiceModalOpen: (open: boolean) => void;
  isRegionModalOpen: boolean;
  isServiceModalOpen: boolean;
  isMobile: boolean;
}

export function ReviewFilterBar({
  selectedSort,
  setSelectedSort,
  selectedRegion,
  selectedServiceType,
  isAllFilterActive,
  handleFilterChange,
  setIsRegionModalOpen,
  setIsServiceModalOpen,
  isRegionModalOpen,
  isServiceModalOpen,
  isMobile
}: ReviewFilterBarProps) {
  return (
    <div className="mb-6">
      {/* 모바일: 2줄 레이아웃 */}
      <div className="md:hidden space-y-3">
        {/* 1줄: 필터들 */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <button
            onClick={handleFilterChange}
            className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2 text-sm ${
              isAllFilterActive
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card text-foreground border-border/30 hover:bg-accent'
            }`}
          >
            <Filter className="w-4 h-4 flex-shrink-0" />
            <span className="whitespace-nowrap">전체</span>
          </button>

          <button
            onClick={() => setIsRegionModalOpen(!isRegionModalOpen)}
            className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2 text-sm ${
              selectedRegion
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card text-foreground border-border/30 hover:bg-accent'
            }`}
          >
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <span className="whitespace-nowrap">{selectedRegion || '지역'}</span>
            <ChevronDown
              className={`w-3 h-3 flex-shrink-0 transition-transform ${
                isRegionModalOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            onClick={() => setIsServiceModalOpen(!isServiceModalOpen)}
            className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2 text-sm ${
              selectedServiceType
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card text-foreground border-border/30 hover:bg-accent'
            }`}
          >
            <Package className="w-4 h-4 flex-shrink-0" />
            <span className="whitespace-nowrap">
              {selectedServiceType || '이사종류'}
            </span>
            <ChevronDown
              className={`w-3 h-3 flex-shrink-0 transition-transform ${
                isServiceModalOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* 2줄: 정렬 옵션 */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <button
            onClick={() => setSelectedSort('recommend')}
            className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 text-xs flex items-center gap-1.5 ${
              selectedSort === 'recommend'
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card text-foreground border-border/30 hover:bg-accent'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span className="whitespace-nowrap">추천순</span>
          </button>
          <button
            onClick={() => setSelectedSort('rating')}
            className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 text-xs flex items-center gap-1.5 ${
              selectedSort === 'rating'
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card text-foreground border-border/30 hover:bg-accent'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span className="whitespace-nowrap">평점순</span>
          </button>
          <button
            onClick={() => setSelectedSort('recent')}
            className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 text-xs flex items-center gap-1.5 ${
              selectedSort === 'recent'
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card text-foreground border-border/30 hover:bg-accent'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span className="whitespace-nowrap">최신순</span>
          </button>
        </div>
      </div>

      {/* 데스크톱: 1줄 레이아웃 */}
      <div className="hidden md:flex items-center justify-between gap-4 flex-wrap">
        {/* 왼쪽: 필터들 */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide flex-1">
          <button
            onClick={handleFilterChange}
            className={`px-4 py-3 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2.5 min-w-[140px] ${
              isAllFilterActive
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card text-foreground border-border/30 hover:bg-accent'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                isAllFilterActive ? 'bg-white/20' : 'bg-primary/10'
              }`}
            >
              <Filter
                className={`w-4 h-4 ${
                  isAllFilterActive ? 'text-white' : 'text-primary'
                }`}
              />
            </div>
            <div className="flex flex-col items-start">
              <span className="text-sm">전체</span>
              <span
                className={`text-xs ${
                  isAllFilterActive ? 'text-white/80' : 'text-muted'
                }`}
              >
                모든 리뷰
              </span>
            </div>
          </button>

          <button
            onClick={() => setIsRegionModalOpen(!isRegionModalOpen)}
            className={`px-4 py-3 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2.5 min-w-[140px] ${
              selectedRegion
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card text-foreground border-border/30 hover:bg-accent'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                selectedRegion ? 'bg-white/20' : 'bg-primary/10'
              }`}
            >
              <MapPin
                className={`w-4 h-4 ${
                  selectedRegion ? 'text-white' : 'text-primary'
                }`}
              />
            </div>
            <div className="flex flex-col items-start flex-1">
              <span className="text-sm">{selectedRegion || '지역'}</span>
              <span
                className={`text-xs ${
                  selectedRegion ? 'text-white/80' : 'text-muted'
                }`}
              >
                {selectedRegion ? '선택됨' : '지역 선택'}
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 ${
                selectedRegion ? 'text-white' : 'text-muted'
              } transition-transform ${isRegionModalOpen ? 'rotate-180' : ''}`}
            />
          </button>

          <button
            onClick={() => setIsServiceModalOpen(!isServiceModalOpen)}
            className={`px-4 py-3 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2.5 min-w-[140px] ${
              selectedServiceType
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card text-foreground border-border/30 hover:bg-accent'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                selectedServiceType ? 'bg-white/20' : 'bg-primary/10'
              }`}
            >
              <Package
                className={`w-4 h-4 ${
                  selectedServiceType ? 'text-white' : 'text-primary'
                }`}
              />
            </div>
            <div className="flex flex-col items-start flex-1">
              <span className="text-sm">
                {selectedServiceType || '이사종류'}
              </span>
              <span
                className={`text-xs ${
                  selectedServiceType ? 'text-white/80' : 'text-muted'
                }`}
              >
                {selectedServiceType ? '선택됨' : '종류 선택'}
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 ${
                selectedServiceType ? 'text-white' : 'text-muted'
              } transition-transform ${isServiceModalOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        {/* 오른쪽: 정렬 옵션 */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedSort('recommend')}
            className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 text-sm flex items-center gap-1.5 ${
              selectedSort === 'recommend'
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card text-foreground border-border/30 hover:bg-accent'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>추천순</span>
          </button>
          <button
            onClick={() => setSelectedSort('rating')}
            className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 text-sm flex items-center gap-1.5 ${
              selectedSort === 'rating'
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card text-foreground border-border/30 hover:bg-accent'
            }`}
          >
            <Star className="w-4 h-4" />
            <span>평점순</span>
          </button>
          <button
            onClick={() => setSelectedSort('recent')}
            className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 text-sm flex items-center gap-1.5 ${
              selectedSort === 'recent'
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card text-foreground border-border/30 hover:bg-accent'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>최신순</span>
          </button>
        </div>
      </div>
    </div>
  );
}
