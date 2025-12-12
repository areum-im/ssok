'use client';

import React from 'react';
import { Star, Clock, TrendingUp, MessageSquare, Building, MessageCircle, Trash2, Edit3 } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';

interface ReviewData {
  id: string; // 문자열 ID로 변경
  customerName: string;
  rating: number;
  date: string;
  content: string;
  helpful: number;
  projectType: string;
  hasReply: boolean;
  vendorReply?: string | null;
  repliedAt?: string | null;
}

interface PartnerReviewsProps {
  reviews: ReviewData[];
  partnerName: string;
  partnerRating: number;
  partnerReviewCount: number;
  reviewRatingFilter: 'all' | 5 | 4 | 3 | 2 | 1;
  setReviewRatingFilter: (filter: 'all' | 5 | 4 | 3 | 2 | 1) => void;
  reviewReplyFilter: 'all' | 'replied' | 'unreplied';
  setReviewReplyFilter: (filter: 'all' | 'replied' | 'unreplied') => void;
  editingReplyId: string | null; // 문자열 ID로 변경
  setEditingReplyId: (id: string | null) => void;
  replyText: Record<string, string>; // 문자열 ID로 변경
  setReplyText: (text: Record<string, string>) => void;
  onSaveReply: (reviewId: string) => Promise<void>; // 답글 저장 함수 추가
  onDeleteReply: (reviewId: string) => Promise<void>; // 답글 삭제 함수 추가
}

export default function PartnerReviews({
  reviews,
  partnerName,
  partnerRating,
  partnerReviewCount,
  reviewRatingFilter,
  setReviewRatingFilter,
  reviewReplyFilter,
  setReviewReplyFilter,
  editingReplyId,
  setEditingReplyId,
  replyText,
  setReplyText,
  onSaveReply,
  onDeleteReply
}: PartnerReviewsProps) {
  const filteredReviews = reviews.filter(review => {
    if (reviewRatingFilter !== 'all' && review.rating !== reviewRatingFilter) return false;
    if (reviewReplyFilter === 'replied' && !review.hasReply) return false;
    if (reviewReplyFilter === 'unreplied' && review.hasReply) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl">받은 리뷰</h2>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-warning fill-yellow-400" />
            <span className="text-xl">{partnerRating}</span>
            <span className="text-muted">({partnerReviewCount}개)</span>
          </div>
        </div>

        {/* 필터 섹션 */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setReviewRatingFilter('all');
              setReviewReplyFilter('all');
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${
              reviewRatingFilter === 'all' && reviewReplyFilter === 'all'
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card border-border hover:border-primary/30'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm">평점순</span>
          </button>
          <button
            onClick={() => {
              setReviewRatingFilter(5);
              setReviewReplyFilter('all');
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${
              reviewRatingFilter === 5
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card border-border hover:border-primary/30'
            }`}
          >
            <Star className="w-4 h-4" />
            <span className="text-sm">5점만</span>
          </button>
          <button
            onClick={() => {
              setReviewRatingFilter('all');
              setReviewReplyFilter('unreplied');
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${
              reviewReplyFilter === 'unreplied'
                ? 'bg-primary text-white border-primary shadow-md'
                : 'bg-card border-border hover:border-primary/30'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span className="text-sm">답글 미작성</span>
          </button>
        </div>
      </div>

      {/* 결과 카운트 */}
      <div className="flex items-center justify-between px-1">
        <p className="text-sm text-muted">
          {filteredReviews.length}개의 리뷰
        </p>
      </div>

      {filteredReviews.length > 0 ? (
        <div className="space-y-4">
          {filteredReviews.map((review) => {
            const isEditing = editingReplyId === review.id;

            return (
              <SSoKCard key={review.id} className="p-5 hover:shadow-lg transition-all">
                {/* 리뷰 내용 */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-base">{review.customerName}</h3>
                      <SSoKBadge variant="default" className="text-xs">{review.projectType}</SSoKBadge>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating ? 'fill-yellow-400 text-warning' : 'text-border'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-muted">{review.date}</span>
                    </div>
                  </div>
                </div>

                <p className="text-sm mb-3 leading-relaxed">{review.content}</p>

                <div className="flex items-center justify-between pt-3 border-t border-border/30 mb-3">
                  <p className="text-xs text-muted">도움됨 {review.helpful}명</p>
                </div>

                {/* 답글 수정 폼 */}
                {isEditing && (
                  <div className="mt-3 p-4 rounded-xl bg-accent/20 border border-border">
                    <div className="flex items-center gap-2 mb-3">
                      <Building className="w-4 h-4 text-primary" />
                      <span className="text-sm">{partnerName}</span>
                    </div>
                    <textarea
                      value={replyText[review.id] || ''}
                      onChange={(e) => setReplyText({ ...replyText, [review.id]: e.target.value })}
                      placeholder="고객에게 전달할 답글을 작성하세요"
                      rows={4}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none mb-3"
                    />
                    <div className="flex gap-2">
                      <SSoKButton
                        variant="primary"
                        size="sm"
                        className="flex-1"
                        onClick={() => onSaveReply(review.id)}
                      >
                        저장
                      </SSoKButton>
                      <SSoKButton
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingReplyId(null);
                          setReplyText({ ...replyText, [review.id]: '' });
                        }}
                      >
                        취소
                      </SSoKButton>
                    </div>
                  </div>
                )}

                {/* 답글 작성 버튼 (답글이 없을 때만) */}
                {!isEditing && !review.hasReply && (
                  <div className="mt-3">
                    <SSoKButton
                      variant="primary"
                      size="sm"
                      className="gap-1.5 w-full"
                      onClick={() => {
                        setEditingReplyId(review.id);
                        if (!replyText[review.id]) {
                          setReplyText({ ...replyText, [review.id]: '' });
                        }
                      }}
                    >
                      <MessageCircle className="w-4 h-4" />
                      답글 작성하기
                    </SSoKButton>
                  </div>
                )}

                {/* 기존 답글 표시 - 모던한 디자인 */}
                {review.hasReply && review.vendorReply && !isEditing && (
                  <div className="mt-4 relative">
                    {/* 답글 연결선 */}
                    <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/40 to-primary/10 rounded-full" />

                    <div className="ml-4 p-4 rounded-2xl bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 shadow-sm hover:shadow-md transition-all duration-200">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-primary/10">
                            <Building className="w-3.5 h-3.5 text-primary" />
                          </div>
                          <div>
                            <span className="text-sm font-semibold text-foreground">{partnerName}</span>
                            <span className="text-xs text-muted-foreground ml-2">
                              {review.repliedAt ? new Date(review.repliedAt).toLocaleDateString('ko-KR') : ''}
                            </span>
                          </div>
                        </div>

                        {/* 수정/삭제 버튼 */}
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              setEditingReplyId(review.id);
                              if (!replyText[review.id]) {
                                setReplyText({ ...replyText, [review.id]: review.vendorReply || '' });
                              }
                            }}
                            className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
                            title="수정"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('답글을 삭제하시겠습니까?')) {
                                onDeleteReply(review.id);
                              }
                            }}
                            className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                            title="삭제"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap pl-1">
                        {review.vendorReply}
                      </p>
                    </div>
                  </div>
                )}
              </SSoKCard>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-xl bg-accent/30 flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-10 h-10 text-muted" />
          </div>
          <h3 className="mb-2">조건에 맞는 리뷰가 없습니다</h3>
          <p className="text-muted text-sm">
            필터 조건을 변경해보세요
          </p>
        </div>
      )}
    </div>
  );
}
