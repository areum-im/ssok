// src/app/review/hooks/usePagination.ts
import { useState, useEffect, useMemo } from 'react';
import { ReviewResponse } from '@/types';

const ITEMS_PER_PAGE = 6;
const MOBILE_VISIBLE_COUNT_INCREMENT = 5;

export function usePagination(sortedReviews: ReviewResponse[]) {
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleCount, setVisibleCount] = useState(MOBILE_VISIBLE_COUNT_INCREMENT);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
    setVisibleCount(MOBILE_VISIBLE_COUNT_INCREMENT);
  }, [sortedReviews]);

  const totalPages = Math.ceil(sortedReviews.length / ITEMS_PER_PAGE);
  
  const visibleReviews = useMemo(() => {
    if (isMobile) {
      return sortedReviews.slice(0, visibleCount);
    }
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return sortedReviews.slice(startIndex, endIndex);
  }, [sortedReviews, isMobile, visibleCount, currentPage]);

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + MOBILE_VISIBLE_COUNT_INCREMENT);
  };

  const hasMore = visibleCount < sortedReviews.length;

  const handlePageChange = (page: number) => {
    if (page > 0 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  
  const paginationRange = useMemo(() => {
    const currentGroup = Math.ceil(currentPage / 3);
    const startPage = (currentGroup - 1) * 3 + 1;
    const endPage = Math.min(startPage + 2, totalPages);
    const pages = [];
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }, [currentPage, totalPages]);

  return {
    visibleReviews,
    handlePageChange,
    handleLoadMore,
    hasMore,
    isMobile,
    currentPage,
    totalPages,
    paginationRange,
    visibleCount,
    totalCount: sortedReviews.length,
  };
}
