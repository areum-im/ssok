// src/app/review/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getReviewsByVendor } from '@/app/api/reviewService';
import { ReviewResponse } from '@/types';
import ReviewHeader from './components/ReviewHeader';
import ReviewSearchFilter from './components/ReviewSearchFilter';
import ReviewCard from './components/ReviewCard';
import ReviewPagination from './components/ReviewPagination';
import ReviewWriteSection from './components/ReviewWriteSection';

export default function ReviewPage() {
  const { isAuthenticated, user } = useAuth();
  
  // ✅ 특정 파트너 ID 사용 (503호스터디오)
  const vendorId = '6912da34c88ab48b476841ec';
  
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<ReviewResponse[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 리뷰 목록 불러오기
  useEffect(() => {
    loadReviews();
  }, [vendorId]);

  // 검색 & 필터링
  useEffect(() => {
    let filtered = [...reviews];

    // 검색어 필터
    if (searchTerm.trim()) {
      filtered = filtered.filter(
        (review) =>
          review.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
          review.reviewerName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 별점 필터
    if (filterRating !== null) {
      filtered = filtered.filter((review) => review.rating === filterRating);
    }

    setFilteredReviews(filtered);
  }, [reviews, searchTerm, filterRating]);

  const loadReviews = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getReviewsByVendor(vendorId);
      setReviews(data);
      setFilteredReviews(data);
    } catch (err) {
      setError((err as Error).message);
      console.error('리뷰 로딩 실패:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <svg
          key={i}
          className={`h-5 w-5 ${
            i < rating
              ? 'text-primary'
              : 'text-subtle-light dark:text-subtle-dark'
          }`}
          fill="currentColor"
          viewBox="0 0 256 256"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M234.5,114.38l-45.1,39.36,13.51,58.6a16,16,0,0,1-23.84,17.34l-51.11-31-51,31a16,16,0,0,1-23.84-17.34L66.61,153.8,21.5,114.38a16,16,0,0,1,9.11-28.06l59.46-5.15,23.21-55.36a15.95,15.95,0,0,1,29.44,0h0L166,81.17l59.44,5.15a16,16,0,0,1,9.11,28.06Z"></path>
        </svg>
      );
    }
    return stars;
  };

  return (
    <main className="container mx-auto flex-grow px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <ReviewHeader />
        
        <ReviewSearchFilter
          searchTerm={searchTerm}
          filterRating={filterRating}
          setSearchTerm={setSearchTerm}
          setFilterRating={setFilterRating}
        />

        {/* 리뷰 작성 섹션 (로그인한 USER만 표시) */}
        {isAuthenticated && user?.role === 'USER' && (
          <ReviewWriteSection
            vendorId={vendorId}
            onReviewCreated={loadReviews}
          />
        )}

        {/* 로딩 상태 */}
        {isLoading && (
          <div className="py-12 text-center">
            <p className="text-subtle-light dark:text-subtle-dark">
              리뷰를 불러오는 중...
            </p>
          </div>
        )}

        {/* 에러 상태 */}
        {error && (
          <div className="rounded-lg bg-red-50 p-6 dark:bg-red-900/20">
            <p className="text-red-600 dark:text-red-400">
              오류: {error}
            </p>
            <button
              onClick={loadReviews}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-white hover:opacity-80"
            >
              다시 시도
            </button>
          </div>
        )}

        {/* 리뷰 목록 */}
        {!isLoading && !error && (
          <>
            {filteredReviews.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-subtle-light dark:text-subtle-dark">
                  {searchTerm || filterRating
                    ? '검색 결과가 없습니다.'
                    : '아직 작성된 리뷰가 없습니다.'}
                </p>
                {isAuthenticated && user?.role === 'USER' && (
                  <p className="mt-2 text-sm text-subtle-light dark:text-subtle-dark">
                    첫 번째 리뷰를 작성해보세요!
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {filteredReviews.map((review) => (
                  <ReviewCard
                    key={review.reviewId}
                    review={review}
                    renderStars={renderStars}
                    onReviewDeleted={loadReviews}
                  />
                ))}
              </div>
            )}

            {filteredReviews.length > 10 && <ReviewPagination />}
          </>
        )}
      </div>
    </main>
  );
}