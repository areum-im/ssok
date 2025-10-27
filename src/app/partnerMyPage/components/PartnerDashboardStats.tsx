'use client';

import React from 'react';

interface PartnerDashboardStatsProps {
  totalQuotesSent: number;
  averageRating: number;
  totalReviews: number;
  conversionRate: number;
  onQuoteClick: () => void;
}

export default function PartnerDashboardStats({
  totalQuotesSent,
  averageRating,
  totalReviews,
  conversionRate,
  onQuoteClick
}: PartnerDashboardStatsProps) {
  // 별점을 시각적으로 표시하는 컴포넌트
  const StarRating = ({ rating }: { rating: number }) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`w-6 h-6 ${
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
        <span className="ml-2 text-2xl font-bold text-white">{rating.toFixed(1)}</span>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 mb-12">
      {/* 견적 보낸 개수 - 클릭 가능 */}
      <button
        onClick={onQuoteClick}
        className="flex flex-col gap-2 rounded-lg bg-black/20 p-6 backdrop-blur-sm border border-white/10 hover:border-ssok-silver/50 transition-all duration-300 text-left group"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-white/60">보낸 견적</p>
          <svg 
            className="w-5 h-5 text-ssok-silver opacity-0 group-hover:opacity-100 transition-opacity"
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        <p className="text-5xl font-bold text-ssok-silver">{totalQuotesSent}</p>
        <p className="text-xs text-white/40 mt-1">클릭하여 목록 보기</p>
      </button>

      {/* 평균 별점 */}
      <div className="flex flex-col gap-2 rounded-lg bg-gradient-to-br from-yellow-500/10 to-orange-500/10 p-6 backdrop-blur-sm border border-yellow-500/20">
        <p className="text-sm font-medium text-white/60">평균 별점</p>
        <StarRating rating={averageRating} />
        <p className="text-xs text-white/40 mt-1">총 {totalReviews}개의 리뷰</p>
      </div>

      {/* 전체 리뷰 수 */}
      <div className="flex flex-col gap-2 rounded-lg bg-black/20 p-6 backdrop-blur-sm border border-white/10">
        <p className="text-sm font-medium text-white/60">받은 리뷰</p>
        <p className="text-5xl font-bold text-white">{totalReviews}</p>
        <p className="text-xs text-white/40 mt-1">고객 만족도</p>
      </div>

      {/* 전환율 */}
      <div className="flex flex-col gap-2 rounded-lg bg-gradient-to-br from-green-500/10 to-emerald-500/10 p-6 backdrop-blur-sm border border-green-500/20">
        <p className="text-sm font-medium text-white/60">견적 전환율</p>
        <div className="flex items-baseline gap-1">
          <p className="text-5xl font-bold text-green-400">{conversionRate}</p>
          <span className="text-2xl font-bold text-green-400">%</span>
        </div>
        <p className="text-xs text-white/40 mt-1">견적 수락률</p>
      </div>
    </div>
  );
}
