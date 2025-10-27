'use client';

import React, { useState } from 'react';

interface Review {
  id: string;
  clientName: string;
  rating: number;
  comment: string;
  date: string;
  projectId: string;
}

interface ReviewListProps {
  reviews: Review[];
}

export default function ReviewList({ reviews }: ReviewListProps) {
  const [showAll, setShowAll] = useState(false);

  // 표시할 리뷰 개수 결정
  const displayedReviews = showAll ? reviews : reviews.slice(0, 3);

  // 별점 평균 계산
  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  // 별점별 개수 계산
  const ratingCounts = {
    5: reviews.filter(r => r.rating === 5).length,
    4: reviews.filter(r => r.rating >= 4 && r.rating < 5).length,
    3: reviews.filter(r => r.rating >= 3 && r.rating < 4).length,
    2: reviews.filter(r => r.rating >= 2 && r.rating < 3).length,
    1: reviews.filter(r => r.rating >= 1 && r.rating < 2).length,
  };

  // 별점 렌더링 컴포넌트
  const StarRating = ({ rating }: { rating: number }) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`w-5 h-5 ${
              star <= Math.floor(rating)
                ? 'text-yellow-400 fill-current'
                : star - 0.5 <= rating
                ? 'text-yellow-400 fill-current opacity-50'
                : 'text-white/20 fill-current'
            }`}
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  return (
    <section className="mb-12">
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-white mb-2">고객 후기</h3>
        <p className="text-white/60 text-sm">고객들이 남긴 소중한 피드백입니다</p>
      </div>

      {/* 평점 요약 */}
      <div className="rounded-lg bg-gradient-to-br from-yellow-500/10 to-orange-500/10 backdrop-blur-sm border border-yellow-500/20 p-6 mb-6">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* 평균 별점 */}
          <div className="text-center md:border-r md:border-white/10 md:pr-8">
            <p className="text-6xl font-bold text-white mb-2">{averageRating}</p>
            <StarRating rating={parseFloat(averageRating)} />
            <p className="text-white/60 text-sm mt-2">총 {reviews.length}개의 리뷰</p>
          </div>

          {/* 별점 분포 */}
          <div className="flex-1 space-y-2 w-full">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = ratingCounts[star as keyof typeof ratingCounts];
              const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-3">
                  <span className="text-white/60 text-sm w-8">{star}점</span>
                  <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-400 transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-white/60 text-sm w-8 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 리뷰 목록 */}
      <div className="space-y-4">
        {displayedReviews.length === 0 ? (
          <div className="rounded-lg bg-black/20 backdrop-blur-sm border border-white/10 p-12 text-center">
            <p className="text-white/40">아직 받은 후기가 없습니다.</p>
          </div>
        ) : (
          displayedReviews.map((review) => (
            <div
              key={review.id}
              className="rounded-lg bg-black/20 backdrop-blur-sm border border-white/10 p-6 hover:border-white/20 transition-colors"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  {/* 고객 아바타 */}
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-ssok-silver to-white/50 flex items-center justify-center text-black font-bold text-lg">
                    {review.clientName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-white font-bold">{review.clientName}</h4>
                    <p className="text-white/40 text-sm">{review.date}</p>
                  </div>
                </div>
                <StarRating rating={review.rating} />
              </div>

              {/* 리뷰 내용 */}
              <p className="text-white/80 leading-relaxed mb-3">
                {review.comment}
              </p>

              {/* 프로젝트 연결 */}
              <div className="flex items-center gap-2 text-sm">
                <span className="text-white/40">프로젝트:</span>
                <button className="text-ssok-silver hover:underline font-medium">
                  {review.projectId}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 더보기 버튼 */}
      {reviews.length > 3 && (
        <div className="mt-6 text-center">
          <button
            onClick={() => setShowAll(!showAll)}
            className="px-6 py-3 rounded-lg border border-ssok-silver/50 bg-ssok-silver/10 text-ssok-silver font-medium hover:bg-ssok-silver/20 transition-colors"
          >
            {showAll ? '접기' : `전체 후기 보기 (${reviews.length}개)`}
          </button>
        </div>
      )}

      {/* 후기 요청 CTA */}
      <div className="mt-8 rounded-lg bg-gradient-to-r from-ssok-silver/10 to-white/5 backdrop-blur-sm border border-ssok-silver/20 p-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="text-white font-bold mb-1">더 많은 후기를 받아보세요</h4>
            <p className="text-white/60 text-sm">완료된 프로젝트의 고객에게 후기를 요청할 수 있습니다.</p>
          </div>
          <button className="px-6 py-3 rounded-lg bg-ssok-silver text-black font-bold whitespace-nowrap hover:opacity-90 transition-opacity">
            후기 요청하기
          </button>
        </div>
      </div>
    </section>
  );
}
