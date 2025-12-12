import React, { useState } from 'react';
import { Star, ThumbsUp, Building, ChevronDown, ChevronUp } from 'lucide-react';
import { SSoKCard } from '@/components/SSoKCard';
import { ReviewResponse } from '@/types';

interface ReviewCardNewProps {
  review: ReviewResponse;
  onClick: () => void;
  animationDelay: number;
  isHelpfulClicked: boolean;
  onHelpfulClick: () => void;
  onKeywordClick: (keyword: string | null) => void;
  onPartnerNameClick: (partnerName: string | null) => void;
  onServiceTypeClick: (serviceType: string | null) => void;
  onRegionClick: (region: string | null) => void;
}

export function ReviewCardNew({
  review,
  onClick,
  animationDelay,
  isHelpfulClicked,
  onHelpfulClick,
  onKeywordClick,
  onPartnerNameClick,
  onServiceTypeClick,
  onRegionClick,
}: ReviewCardNewProps) {
  const [isReplyExpanded, setIsReplyExpanded] = useState(false);

  // 날짜 포맷팅 (ISO -> YYYY.MM.DD)
  const formatDate = (isoDate: string) => {
    const date = new Date(isoDate);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  };

  // 사용자 아바타 이니셜 생성
  const getInitial = (name: string | null | undefined) => {
    if (!name) {
      return '?';
    }
    return name.charAt(0).toUpperCase();
  };

  const buttonClass = "px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 text-xs hover:bg-gray-200 transition-colors dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700";

  return (
    <SSoKCard
      onClick={onClick}
      className="overflow-hidden hover:scale-[1.02] hover:shadow-xl transition-all duration-300 cursor-pointer group flex flex-col"
      style={{
        animation: `fadeInUp 0.4s ease-out ${animationDelay}s both`
      }}
    >
      {/* 카드 상단: 사용자 정보 + 별점 */}
      <div className="p-4 pb-3">
        <div className="flex items-start justify-between gap-3 mb-3">
          {/* 왼쪽: 사용자 아바타 + 이름 */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-sm font-semibold flex-shrink-0 border-2 border-primary/10 text-primary">
              {getInitial(review.reviewerName)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-foreground text-sm truncate">
                  {review.reviewerName}
                </span>
              </div>
              <div className="text-muted text-xs">
                {formatDate(review.createdAt)}
              </div>
            </div>
          </div>

          {/* 오른쪽: 별점 */}
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <div className="flex items-center gap-1 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 px-2 py-0.5 rounded-lg border border-yellow-500/30">
              <Star className="w-3 h-3 text-yellow-600 fill-yellow-500" />
              <span className="text-foreground text-xs">{review.rating}</span>
            </div>
          </div>
        </div>

        {/* 업체명, 서비스 종류, 지역 */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted mb-3">
          {review.partnerName && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPartnerNameClick(review.partnerName!);
              }}
              className={buttonClass}
            >
              {review.partnerName}
            </button>
          )}
          {review.serviceType && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onServiceTypeClick(review.serviceType!);
              }}
              className={buttonClass}
            >
              {review.serviceType}
            </button>
          )}
          {review.region && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRegionClick(review.region!);
              }}
              className={buttonClass}
            >
              {review.region}
            </button>
          )}
        </div>

        {/* 리뷰 내용 (2줄 제한) */}
        <p className="text-foreground text-sm leading-relaxed line-clamp-2 mb-3">
          {review.content}
        </p>

        {/* 키워드 */}
        {review.keywords && review.keywords.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {review.keywords.map((keyword, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  onKeywordClick(keyword);
                }}
                className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs hover:bg-primary/20 transition-colors"
              >
                #{keyword}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 포토 리뷰 이미지 */}
      {review.imageUrls && review.imageUrls.length > 0 && (
        <div className="px-4 pb-3">
          {review.imageUrls.length === 1 && (
            <div className="aspect-video bg-gradient-to-br from-accent to-accent/50 rounded-lg overflow-hidden">
              <img
                src={review.imageUrls[0]}
                alt="리뷰 이미지"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {review.imageUrls.length === 2 && (
            <div className="grid grid-cols-2 gap-2">
              {review.imageUrls.map((url, idx) => (
                <div
                  key={idx}
                  className="aspect-video bg-gradient-to-br from-accent to-accent/50 rounded-lg overflow-hidden"
                >
                  <img
                    src={url}
                    alt={`리뷰 이미지 ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          {review.imageUrls.length >= 3 && (
            <div className="grid grid-cols-3 gap-2">
              {/* 메인 이미지 (왼쪽, 2칸 차지) */}
              <div className="col-span-2 aspect-video bg-gradient-to-br from-accent to-accent/50 rounded-lg overflow-hidden">
                <img
                  src={review.imageUrls[0]}
                  alt="리뷰 이미지 1"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* 서브 이미지 (오른쪽, 세로 2개) */}
              <div className="col-span-1 flex flex-col gap-2">
                <div className="flex-1 bg-gradient-to-br from-accent to-accent/50 rounded-lg overflow-hidden">
                  <img
                    src={review.imageUrls[1]}
                    alt="리뷰 이미지 2"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 bg-gradient-to-br from-accent to-accent/50 rounded-lg overflow-hidden relative group/more">
                  <img
                    src={review.imageUrls[2]}
                    alt="리뷰 이미지 3"
                    className="w-full h-full object-cover"
                  />
                  {/* 더 많은 이미지가 있을 경우 표시 */}
                  {review.imageUrls.length > 3 && (
                    <div className="absolute inset-0 bg-foreground/70 rounded-lg flex items-center justify-center opacity-0 group-hover/more:opacity-100 transition-opacity">
                      <span className="text-white text-xl">
                        +{review.imageUrls.length - 3}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 파트너 답글 - 토글 버튼 */}
      {review.vendorReply && (
        <div className="px-4 pb-3">
          {/* 답글 보기 버튼 */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsReplyExpanded(!isReplyExpanded);
            }}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-primary/5 hover:bg-primary/10 border border-primary/20 transition-all w-full group/reply"
          >
            <Building className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-medium text-primary">
              업체 답글 {isReplyExpanded ? '숨기기' : '보기'}
            </span>
            <div className="ml-auto">
              {isReplyExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-primary group-hover/reply:translate-y-[-2px] transition-transform" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-primary group-hover/reply:translate-y-[2px] transition-transform" />
              )}
            </div>
          </button>

          {/* 답글 내용 - 펼쳐졌을 때만 표시 */}
          {isReplyExpanded && (
            <div className="mt-2 relative">
              {/* 답글 연결선 */}
              <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/40 to-primary/10 rounded-full" />

              <div className="ml-3 p-3 rounded-xl bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20">
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="p-1 rounded-lg bg-primary/10">
                    <Building className="w-3 h-3 text-primary" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-foreground">{review.partnerName}</span>
                    <span className="text-[10px] text-muted-foreground ml-1.5">
                      {review.repliedAt ? formatDate(review.repliedAt) : ''}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-foreground/90 leading-relaxed whitespace-pre-wrap pl-0.5">
                  {review.vendorReply}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 카드 하단: 도움됨 */}
      <div className="mt-auto p-4 pt-3 flex items-center justify-between border-t border-border/30">
        <button
          className={`flex items-center gap-1.5 transition-colors text-sm group/btn ${isHelpfulClicked ? 'text-primary' : 'text-muted hover:text-primary'
            }`}
          onClick={(e) => {
            e.stopPropagation();
            onHelpfulClick();
          }}
        >
          <ThumbsUp
            className={`w-4 h-4 group-hover/btn:scale-110 transition-transform ${isHelpfulClicked ? 'fill-primary' : ''
              }`}
          />
          <span className="text-xs">도움돼요 {review.helpfulCount || 0}</span>
        </button>
      </div>
    </SSoKCard>
  );
}
