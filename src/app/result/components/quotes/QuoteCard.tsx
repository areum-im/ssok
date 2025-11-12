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
      className={`bg-white rounded-xl p-6 border-2 cursor-pointer transition-all hover:shadow-lg ${
        isSelected ? 'border-[#7000E3] ring-2 ring-[#7000E3]/20' : 'border-gray-200 hover:border-[#7000E3]/50'
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        {/* 업체 정보 */}
        <div className="flex items-center gap-4 flex-1">
          {/* 업체 이미지/아이콘 */}
          <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center text-2xl flex-shrink-0">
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

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-bold text-gray-900">{quote.companyName}</h3>
              {quote.isNew && (
                <span className="px-2 py-0.5 text-xs font-bold bg-red-500 text-white rounded">
                  NEW
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span className="font-medium text-gray-900">{quote.rating.toFixed(1)}</span>
                <span className="text-gray-500">({quote.reviewCount})</span>
              </div>
              <span className="text-gray-300">·</span>
              <span className="text-gray-500">{quote.responseTime}</span>
            </div>
          </div>
        </div>

        {/* 인증 배지 */}
        <div className="flex gap-2 mx-6">
          {quote.certifications.slice(0, 2).map((cert) => (
            <span
              key={cert}
              className="flex items-center gap-1 px-2 py-1 text-xs font-medium bg-green-50 text-green-700 border border-green-200 rounded"
            >
              <CheckCircle2 className="w-3 h-3" />
              {cert}
            </span>
          ))}
        </div>

        {/* 날짜 및 시간 - TODO: 실제 데이터에 맞게 조정 */}
        <div className="flex items-center gap-4 text-sm mx-6">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span className="text-gray-700">-</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-gray-700">-</span>
          </div>
        </div>

        {/* 가격 */}
        <div className="text-right">
          <div className="flex items-baseline gap-1 mb-1">
            <span className="text-2xl font-bold text-[#7000E3]">
              {formatPrice(quote.quotePrice)}
            </span>
            <span className="text-gray-900">원</span>
          </div>
          <div className="flex gap-1 justify-end">
            {isLowestPrice && (
              <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded">
                <ThumbsUp className="w-3 h-3" />
                최저가
              </span>
            )}
            {isHighestRating && (
              <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 rounded">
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
