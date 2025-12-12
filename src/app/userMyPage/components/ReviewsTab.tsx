'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  MessageSquare,
  Star,
  Calendar,
  FileText,
  Clock,
  MoreVertical,
  Edit,
  Trash2,
  Building,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { SSoKCard } from '@/components/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';
import { useAuth } from '@/context/AuthContext';
import { getMyReviews, deleteReview } from '@/app/api/reviewService';
import { ReviewResponse } from '@/types';

const ReviewsTab = () => {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [reviewSortOrder, setReviewSortOrder] = useState<'latest' | 'oldest'>('latest');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());

  // 답글 토글 함수
  const toggleReply = (reviewId: string) => {
    const newSet = new Set(expandedReplies);
    if (newSet.has(reviewId)) {
      newSet.delete(reviewId);
    } else {
      newSet.add(reviewId);
    }
    setExpandedReplies(newSet);
  };

  // 리뷰 데이터 가져오기
  const fetchReviews = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      setIsLoading(true);
      const data = await getMyReviews();
      console.log('### 디버깅: getMyReviews() 결과:', JSON.stringify(data, null, 2));
      console.log('### 디버깅: 리뷰 개수:', data.length);
      setReviews(data);
    } catch (error) {
      console.error('❌ 리뷰를 불러오는 데 실패했습니다:', error);
      setReviews([]);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // 날짜 포맷팅 (ISO Date -> YYYY.MM.DD)
  const formatDate = (isoDate: string) => {
    const date = new Date(isoDate);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  };

  // 리뷰 삭제
  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm('정말로 이 리뷰를 삭제하시겠습니까?')) return;

    try {
      await deleteReview(reviewId);
      alert('리뷰가 삭제되었습니다.');
      // 리뷰 목록 새로고침
      fetchReviews();
    } catch (error) {
      console.error('리뷰 삭제 실패:', error);
      alert('리뷰 삭제에 실패했습니다.');
    }
  };

  // 날짜별 정렬
  const sortedReviews = [...reviews].sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    return reviewSortOrder === 'latest' ? dateB.getTime() - dateA.getTime() : dateA.getTime() - dateB.getTime();
  });

  if (isLoading) {
    return <div className="text-center py-12 text-muted-foreground">리뷰를 불러오는 중...</div>;
  }

  return (
    <div className="space-y-6">
      {/* 헤더 & 정렬 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl mb-1">내가 쓴 리뷰</h2>
          <p className="text-sm text-muted-foreground">총 {reviews.length}개의 리뷰</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setReviewSortOrder('latest')}
            className={`px-4 py-2 rounded-xl text-sm transition-all ${
              reviewSortOrder === 'latest'
                ? 'bg-primary text-white shadow-lg'
                : 'bg-card hover:bg-accent/50 text-muted-foreground'
            }`}
          >
            최신순
          </button>
          <button
            onClick={() => setReviewSortOrder('oldest')}
            className={`px-4 py-2 rounded-xl text-sm transition-all ${
              reviewSortOrder === 'oldest'
                ? 'bg-primary text-white shadow-lg'
                : 'bg-card hover:bg-accent/50 text-muted-foreground'
            }`}
          >
            오래된순
          </button>
        </div>
      </div>

      {/* 리뷰 목록 */}
      {sortedReviews.length > 0 ? (
        <div className="space-y-4">
          {sortedReviews.map((review) => {
            console.log('### 디버깅: 개별 리뷰 렌더링:', review.reviewId, review);
            return (
            <SSoKCard key={review.reviewId} className="p-6 hover:shadow-lg transition-all">
              {/* 헤더: 업체명, 평점, 메뉴 */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg truncate">{review.partnerName}</h3>
                    <SSoKBadge variant="primary" className="text-xs">완료</SSoKBadge>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-border'
                          }`}
                        />
                      ))}
                      <span className="text-sm ml-1">{review.rating}.0</span>
                    </div>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      작성일: {formatDate(review.createdAt)}
                    </span>
                  </div>
                </div>
                <div className="relative flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenMenuId(openMenuId === review.reviewId ? null : review.reviewId);
                    }}
                    className="p-1.5 rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <MoreVertical className="w-4 h-4 text-muted-foreground" />
                  </button>
                  {openMenuId === review.reviewId && (
                    <div className="absolute right-0 top-full mt-1 bg-card border border-border/30 rounded-xl shadow-lg py-1 z-50 min-w-[120px]">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(null);
                          router.push(`/review/${review.reviewId}/edit`);
                        }}
                        className="w-full px-4 py-2 text-left text-sm transition-all flex items-center gap-2 hover:bg-accent/50"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>수정</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(null);
                          handleDeleteReview(review.reviewId);
                        }}
                        className="w-full px-4 py-2 text-left text-sm transition-all flex items-center gap-2 hover:bg-accent/50"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-error" />
                        <span className="text-error">삭제</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* 프로젝트 정보 */}
              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-border/30">
                {review.projectName && (
                  <>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FileText className="w-4 h-4" />
                      <span>{review.projectName}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">•</span>
                  </>
                )}
                {review.region && (
                  <>
                    <span className="text-sm text-muted-foreground">{review.region}</span>
                    <span className="text-xs text-muted-foreground">•</span>
                  </>
                )}
                {review.serviceType && (
                  <span className="text-sm text-muted-foreground">{review.serviceType}</span>
                )}
              </div>

              {/* 리뷰 내용 */}
              <p className="text-sm leading-relaxed mb-4">{review.content}</p>

              {/* 키워드 태그 */}
              {review.keywords && review.keywords.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap mb-4">
                  {review.keywords.map((keyword, idx) => (
                    <SSoKBadge key={idx} variant="secondary" className="text-xs">
                      {keyword}
                    </SSoKBadge>
                  ))}
                </div>
              )}

              {/* 이미지 */}
              {review.imageUrls && review.imageUrls.length > 0 && (
                <div className="flex gap-2 flex-wrap mb-4">
                  {review.imageUrls.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt={`리뷰 이미지 ${idx + 1}`}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                  ))}
                </div>
              )}

              {/* 파트너 답글 - 토글 버튼 */}
              {review.vendorReply && (
                <div className="mt-4">
                  {/* 답글 보기 버튼 */}
                  <button
                    onClick={() => toggleReply(review.reviewId)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary/5 hover:bg-primary/10 border border-primary/20 transition-all w-full group"
                  >
                    <Building className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-primary">
                      업체 답글 {expandedReplies.has(review.reviewId) ? '숨기기' : '보기'}
                    </span>
                    <div className="ml-auto">
                      {expandedReplies.has(review.reviewId) ? (
                        <ChevronUp className="w-4 h-4 text-primary group-hover:translate-y-[-2px] transition-transform" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-primary group-hover:translate-y-[2px] transition-transform" />
                      )}
                    </div>
                  </button>

                  {/* 답글 내용 - 펼쳐졌을 때만 표시 */}
                  {expandedReplies.has(review.reviewId) && (
                    <div className="mt-3 relative animate-in slide-in-from-top-2 duration-200">
                      {/* 답글 연결선 */}
                      <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/40 to-primary/10 rounded-full" />

                      <div className="ml-4 p-4 rounded-2xl bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="p-1.5 rounded-lg bg-primary/10">
                            <Building className="w-3.5 h-3.5 text-primary" />
                          </div>
                          <div>
                            <span className="text-sm font-semibold text-foreground">{review.partnerName}</span>
                            <span className="text-xs text-muted-foreground ml-2">
                              {review.repliedAt ? formatDate(review.repliedAt) : ''}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap pl-1">
                          {review.vendorReply}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 하단: 도움됨 */}
              <div className="flex items-center justify-between pt-4 border-t border-border/30">
                <p className="text-xs text-muted-foreground">
                  이 리뷰가 {review.helpfulCount}명에게 도움이 되었습니다
                </p>
                <SSoKButton variant="ghost" className="text-xs">
                  이사 업체 다시 보기
                </SSoKButton>
              </div>
            </SSoKCard>
          )})}
        </div>
      ) : (
        /* 리뷰가 없을 때 */
        <SSoKCard className="p-12 text-center">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-xl mb-2">아직 작성한 리뷰가 없습니다</h3>
          <p className="text-muted-foreground text-sm mb-6">
            완료된 이사에 대한 리뷰를 작성해보세요
          </p>
          <SSoKButton variant="primary">
            견적 현황 보기
          </SSoKButton>
        </SSoKCard>
      )}
    </div>
  );
};

export default ReviewsTab;
