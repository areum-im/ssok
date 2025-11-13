import React from 'react';
import { Star, Calendar, Clock, CheckCircle2, ThumbsUp, Award } from 'lucide-react';
import { QuoteResponse } from '@/types/request';

interface QuoteCardProps {
  quote: QuoteResponse;
  isSelected: boolean;
  isLowestPrice: boolean;
  isHighestRating: boolean;
  onClick: () => void;
}

export default function QuoteCard({
  quote,
  isSelected,
  isLowestPrice,
  isHighestRating,
  onClick,
}: QuoteCardProps) {
  // 가격 포맷팅
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  return (
    <div
      className={`bg-white rounded-xl p-4 sm:p-6 border cursor-pointer transition-all hover:shadow-md ${
        isSelected ? 'border-[#6366F1] shadow-md' : 'border-[#A3B3C1]/30 hover:border-[#6366F1]/50'
      }`}
      onClick={onClick}
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* 업체 정보 */}
        <div className="flex items-center gap-3 sm:gap-4 flex-1">
          {/* 업체 이미지/아이콘 */}
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#F8FAFC] flex items-center justify-center text-2xl flex-shrink-0">
            {quote.vendorImageUrl || quote.profileImageUrl ? (
              <img
                src={quote.vendorImageUrl || quote.profileImageUrl || ''}
                alt={quote.companyName}
                className="w-full h-full rounded-xl object-cover"
              />
            ) : (
              <span>🏢</span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold text-[#1E293B]">{quote.companyName}</h3>
              {quote.isNew && (
                <span className="px-2 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full">
                  NEW
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm flex-wrap">
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span className="font-medium text-[#1E293B]">{quote.rating.toFixed(1)}</span>
                <span className="text-[#64748B]">({quote.reviewCount})</span>
              </div>
              <span className="text-[#A3B3C1]">·</span>
              <span className="text-[#64748B]">{quote.responseTime}</span>
            </div>
          </div>
        </div>

        {/* 인증 배지 */}
        <div className="flex gap-2 flex-wrap">
          {quote.certifications.slice(0, 2).map((cert) => (
            <span
              key={cert}
              className="flex items-center gap-1 px-2 py-1 text-xs font-medium bg-green-50 text-green-700 border border-green-200 rounded-full"
            >
              <CheckCircle2 className="w-3 h-3" />
              {cert}
            </span>
          ))}
        </div>

        {/* 가격 */}
        <div className="flex items-center justify-between lg:flex-col lg:items-end gap-2">
          <div className="flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-bold text-[#6366F1]">
              {formatPrice(quote.quotePrice)}
            </span>
            <span className="text-[#1E293B]">원</span>
          </div>
          <div className="flex gap-1 flex-wrap justify-end">
            {isLowestPrice && (
              <span className="flex items-center gap-1 px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded-full">
                <ThumbsUp className="w-3 h-3" />
                최저가
              </span>
            )}
            {isHighestRating && (
              <span className="flex items-center gap-1 px-2 py-1 text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 rounded-full">
                <Award className="w-3 h-3" />
                최고평점
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
