'use client';

import React, { useState } from 'react';
import { ChevronLeft, Sparkles, ChevronRight, X } from 'lucide-react';

// Child Components
import { ReviewCardNew } from './components/ReviewCardNew';
import { ReviewFilterBar } from './components/ReviewFilterBar';
import { ReviewFormModal } from './components/ReviewFormModal';
import { RegionFilterModal } from './components/RegionFilterModal';
import { ServiceTypeFilterModal } from './components/ServiceTypeFilterModal';
import { TopKeywords } from './components/TopKeywords';

// Custom Hooks
import { useReviewData } from './hooks/useReviewData';
import { useReviewFilters } from './hooks/useReviewFilters';
import { usePagination } from './hooks/usePagination';
import { useTopKeywords } from './hooks/useTopKeywords';
import { ReviewResponse } from '@/types';

export default function ReviewPage() {
  // --- HOOKS ---
  const {
    reviews,
    isLoading,
    error,
    loadReviews,
    helpfulClickedSet,
    handleHelpfulClick,
    handleReviewSubmit,
  } = useReviewData();

  const {
    sortedReviews,
    filters,
    setFilters,
    handlers,
    isAllFilterActive,
  } = useReviewFilters(reviews);

  const {
    visibleReviews,
    handlePageChange,
    handleLoadMore,
    hasMore,
    isMobile,
    currentPage,
    totalPages,
    paginationRange,
    visibleCount,
    totalCount,
  } = usePagination(sortedReviews);

  const { topKeywords } = useTopKeywords();

  // --- MODAL STATE ---
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isRegionModalOpen, setIsRegionModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<ReviewResponse | null>(null); // For detail view modal, if needed

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-background">
      {/* AppBar */}
      <header className="sticky top-0 z-20 bg-card shadow-sm border-b border-border/30">
        <div className="max-w-7xl mx-auto px-4 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <button
                onClick={() => window.history.back()}
                className="w-10 h-10 rounded-xl hover:bg-accent flex items-center justify-center transition-colors flex-shrink-0"
              >
                <ChevronLeft className="w-6 h-6 text-foreground" />
              </button>
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-foreground truncate">이용 후기</h2>
                <span className="text-muted whitespace-nowrap flex-shrink-0">
                  | {reviews.length.toLocaleString()}개
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsReviewModalOpen(true)}
              className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition-colors flex-shrink-0"
            >
              리뷰 작성
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* 인기 키워드 */}
        <TopKeywords 
          topKeywords={topKeywords}
          selectedKeyword={filters.keyword}
          onKeywordClick={handlers.handleKeywordClick}
        />

        {/* 필터 & 정렬 바 */}
        <ReviewFilterBar
          selectedSort={filters.sort}
          setSelectedSort={setFilters.setSort}
          selectedRegion={filters.region}
          selectedServiceType={filters.serviceType}
          isAllFilterActive={isAllFilterActive}
          handleClearFilters={handlers.clearFilters}
          setIsRegionModalOpen={setIsRegionModalOpen}
          setIsServiceModalOpen={setIsServiceModalOpen}
          isRegionModalOpen={isRegionModalOpen}
          isServiceModalOpen={isServiceModalOpen}
          isMobile={isMobile}
        />

        {/* 활성 필터 표시 */}
        {!isAllFilterActive && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {filters.keyword && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs">
                <span>키워드: {filters.keyword}</span>
                <button onClick={() => setFilters.setKeyword(null)} className="w-4 h-4 rounded-full hover:bg-primary/20 flex items-center justify-center">
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            {filters.region && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs">
                <span>지역: {filters.region}</span>
                <button onClick={() => setFilters.setRegion(null)} className="w-4 h-4 rounded-full hover:bg-primary/20 flex items-center justify-center">
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            {filters.serviceType && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs">
                <span>이사종류: {filters.serviceType}</span>
                <button onClick={() => setFilters.setServiceType(null)} className="w-4 h-4 rounded-full hover:bg-primary/20 flex items-center justify-center">
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            {filters.partnerName && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs">
                <span>업체명: {filters.partnerName}</span>
                <button onClick={() => handlers.handlePartnerNameClick(null)} className="w-4 h-4 rounded-full hover:bg-primary/20 flex items-center justify-center">
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* 로딩 및 에러 상태 */}
        {isLoading && <div className="py-12 text-center text-muted">리뷰를 불러오는 중...</div>}
        {error && (
          <div className="rounded-lg bg-red-50 p-6 dark:bg-red-900/20">
            <p className="text-red-600 dark:text-red-400">오류: {error}</p>
            <button onClick={loadReviews} className="mt-4 rounded-lg bg-primary px-4 py-2 text-white hover:opacity-80">
              다시 시도
            </button>
          </div>
        )}

        {/* 리뷰 카드 피드 */}
        {!isLoading && !error && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleReviews.map((review, idx) => (
                <ReviewCardNew
                  key={review.reviewId}
                  review={review}
                  onClick={() => setSelectedReview(review)}
                  animationDelay={idx * 0.05}
                  isHelpfulClicked={helpfulClickedSet.has(review.reviewId)}
                  onHelpfulClick={() => handleHelpfulClick(review.reviewId)}
                  onKeywordClick={handlers.handleKeywordClick}
                  onPartnerNameClick={handlers.handlePartnerNameClick}
                  onServiceTypeClick={handlers.handleServiceTypeClick}
                  onRegionClick={handlers.handleRegionClick}
                />
              ))}
            </div>

            {/* 리뷰 없음 */}
            {visibleReviews.length === 0 && (
              <div className="py-12 text-center text-muted">필터 조건에 맞는 리뷰가 없습니다.</div>
            )}

            {/* 페이지네이션 (데스크톱) */}
            {!isMobile && totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-all disabled:bg-accent disabled:text-muted disabled:cursor-not-allowed bg-card border border-border/30 text-foreground hover:bg-primary hover:text-white hover:border-primary hover:scale-105"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                {paginationRange.map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all text-sm ${
                      currentPage === page
                        ? 'bg-primary text-white scale-105 shadow-md border border-primary'
                        : 'bg-card border border-border/30 text-foreground hover:bg-primary hover:text-white hover:border-primary hover:scale-105'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-all disabled:bg-accent disabled:text-muted disabled:cursor-not-allowed bg-card border border-border/30 text-foreground hover:bg-primary hover:text-white hover:border-primary hover:scale-105"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* 모바일: 더보기 버튼 */}
            {isMobile && hasMore && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={handleLoadMore}
                  className="px-8 py-3 rounded-xl bg-card border border-border/30 text-foreground hover:bg-primary hover:text-white hover:border-primary transition-all hover:scale-105 shadow-sm"
                >
                  더보기 ({visibleCount} / {totalCount})
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* MODALS */}
      <ReviewFormModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmit={(reviewData) => handleReviewSubmit(reviewData, () => setIsReviewModalOpen(false))}
      />
      <RegionFilterModal
        isOpen={isRegionModalOpen}
        onClose={() => setIsRegionModalOpen(false)}
        onApply={setFilters.setRegion}
      />
      <ServiceTypeFilterModal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
        onApply={setFilters.setServiceType}
        selectedServiceType={filters.serviceType}
      />

      {/* CSS 애니메이션 */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}
