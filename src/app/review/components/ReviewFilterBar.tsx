import React from 'react';
import { SSoKSortButton } from '@/components/design-system/SSoKSortButton';
import { SSoKFilterButton } from '@/components/design-system/SSoKFilterButton';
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
  handleClearFilters: () => void;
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
  handleClearFilters,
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
          <SSoKFilterButton
            label="전체"
            icon={<Filter />}
            isActive={isAllFilterActive}
            isMobile={true}
            onClick={handleClearFilters}
            showChevron={false}
          />

          <SSoKFilterButton
            label="지역"
            value={selectedRegion || '지역'}
            icon={<MapPin />}
            isActive={!!selectedRegion}
            isMobile={true}
            onClick={() => setIsRegionModalOpen(!isRegionModalOpen)}
            showChevron={true}
            isDropdownOpen={isRegionModalOpen}
          />

          <SSoKFilterButton
            label="이사종류"
            value={selectedServiceType || '이사종류'}
            icon={<Package />}
            isActive={!!selectedServiceType}
            isMobile={true}
            onClick={() => setIsServiceModalOpen(!isServiceModalOpen)}
            showChevron={true}
            isDropdownOpen={isServiceModalOpen}
          />
        </div>

        {/* 2줄: 정렬 옵션 */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <SSoKSortButton
            label="추천순"
            icon={<TrendingUp />}
            size="sm"
            isActive={selectedSort === 'recommend'}
            onClick={() => setSelectedSort('recommend')}
          />
          <SSoKSortButton
            label="평점순"
            icon={<Star />}
            size="sm"
            isActive={selectedSort === 'rating'}
            onClick={() => setSelectedSort('rating')}
          />
          <SSoKSortButton
            label="최신순"
            icon={<Clock />}
            size="sm"
            isActive={selectedSort === 'recent'}
            onClick={() => setSelectedSort('recent')}
          />
        </div>
      </div>

      {/* 데스크톱: 1줄 레이아웃 */}
      <div className="hidden md:flex items-center justify-between gap-4 flex-wrap">
        {/* 왼쪽: 필터들 */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide flex-1">
          <SSoKFilterButton
            label="전체"
            subLabel="모든 리뷰"
            icon={<Filter />}
            isActive={isAllFilterActive}
            isMobile={false}
            onClick={handleClearFilters}
            showChevron={false}
          />

          <SSoKFilterButton
            label="지역"
            value={selectedRegion || '지역'}
            subLabel={selectedRegion ? '선택됨' : '지역 선택'}
            icon={<MapPin />}
            isActive={!!selectedRegion}
            isMobile={false}
            onClick={() => setIsRegionModalOpen(!isRegionModalOpen)}
            showChevron={true}
            isDropdownOpen={isRegionModalOpen}
          />

          <SSoKFilterButton
            label="이사종류"
            value={selectedServiceType || '이사종류'}
            subLabel={selectedServiceType ? '선택됨' : '종류 선택'}
            icon={<Package />}
            isActive={!!selectedServiceType}
            isMobile={false}
            onClick={() => setIsServiceModalOpen(!isServiceModalOpen)}
            showChevron={true}
            isDropdownOpen={isServiceModalOpen}
          />
        </div>

        {/* 오른쪽: 정렬 옵션 */}
        <div className="flex items-center gap-2">
          <SSoKSortButton
            label="추천순"
            icon={<TrendingUp />}
            isActive={selectedSort === 'recommend'}
            onClick={() => setSelectedSort('recommend')}
          />
          <SSoKSortButton
            label="평점순"
            icon={<Star />}
            isActive={selectedSort === 'rating'}
            onClick={() => setSelectedSort('rating')}
          />
          <SSoKSortButton
            label="최신순"
            icon={<Clock />}
            isActive={selectedSort === 'recent'}
            onClick={() => setSelectedSort('recent')}
          />
        </div>
      </div>
    </div>
  );
}
