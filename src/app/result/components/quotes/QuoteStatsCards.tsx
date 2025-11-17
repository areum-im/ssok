import React from 'react';
import { TrendingUp, Award, Star } from 'lucide-react';
import { QuoteResponse } from '@/types/request';

interface QuoteStatsCardsProps {
  quotes: QuoteResponse[];
}

export default function QuoteStatsCards({ quotes }: QuoteStatsCardsProps) {
  // 통계 계산
  const quoteCount = quotes.length;
  const lowestPrice = quotes.length > 0 ? Math.min(...quotes.map((q) => q.quotePrice)) : 0;
  const highestRating = quotes.length > 0 ? Math.max(...quotes.map((q) => q.rating)) : 0;

  // 가격 포맷팅
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      {/* 받은 견적 개수 */}
      <div className="bg-white rounded-xl p-4 sm:p-6 border border-[#A3B3C1]/30 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#6366F1]/10 flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-[#6366F1]" />
          </div>
          <div>
            <p className="text-sm text-[#64748B]">받은 견적</p>
            <p className="text-[#1E293B] mt-0.5">
              <span className="text-2xl font-bold">{quoteCount}</span>개
            </p>
          </div>
        </div>
      </div>

      {/* 최저 견적 */}
      <div className="bg-white rounded-xl p-4 sm:p-6 border border-[#A3B3C1]/30 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
            <Award className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-[#64748B]">최저 견적</p>
            <p className="text-[#1E293B] mt-0.5">
              <span className="text-2xl font-bold">{formatPrice(lowestPrice)}</span>원
            </p>
          </div>
        </div>
      </div>

      {/* 최고 평점 */}
      <div className="bg-white rounded-xl p-4 sm:p-6 border border-[#A3B3C1]/30 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center">
            <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
          </div>
          <div>
            <p className="text-sm text-[#64748B]">최고 평점</p>
            <p className="text-[#1E293B] mt-0.5">
              <span className="text-2xl font-bold">{highestRating.toFixed(1)}</span>점
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
