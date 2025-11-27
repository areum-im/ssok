'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { ChevronLeft, Star, ThumbsUp, MapPin, Calendar, Building2 } from 'lucide-react';
import { ReviewResponse } from '@/types';
import { getAllReviews, toggleHelpfulStatus } from '@/app/api/reviewService';

export default function ReviewDetailPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const reviewId = params.id as string;

  const [review, setReview] = useState<ReviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isHelpfulClicked, setIsHelpfulClicked] = useState(false);

  useEffect(() => {
    const fetchReview = async () => {
      try {
        setIsLoading(true);
        const allReviews = await getAllReviews();
        const foundReview = allReviews.find(r => r.reviewId === reviewId);

        if (!foundReview) {
          setError('리뷰를 찾을 수 없습니다.');
        } else {
          setReview(foundReview);
        }
      } catch (err: any) {
        console.error('리뷰 조회 실패:', err);
        setError(err.message || '리뷰를 불러오는데 실패했습니다.');
      } finally {
        setIsLoading(false);
      }
    };

    if (reviewId) {
      fetchReview();
    }
  }, [reviewId, searchParams]); // searchParams 추가하여 쿼리 파라미터 변경 시 리프레시

  const handleHelpfulClick = async () => {
    try {
      const response = await toggleHelpfulStatus(reviewId);
      setIsHelpfulClicked(response.isHelpfulClicked);
      // review의 helpfulCount도 업데이트
      setReview(prev => prev ? {...prev, helpfulCount: response.helpfulCount} : null);
    } catch (error: any) {
      console.error('도움됨 처리 실패:', error);
      alert(error.message || '로그인이 필요합니다.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#6366F1] mx-auto mb-4"></div>
          <p className="text-[#64748B] text-lg">리뷰를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error || !review) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center bg-[#FFFFFF] rounded-xl p-8 shadow-lg max-w-md">
          <p className="text-[#1E293B] text-lg mb-6">{error || '리뷰를 찾을 수 없습니다.'}</p>
          <button
            onClick={() => router.push('/review')}
            className="px-6 py-3 bg-[#6366F1] text-white rounded-xl font-semibold hover:bg-[#5558E3] transition-all hover:scale-105"
          >
            목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* 헤더 */}
      <header className="sticky top-0 z-20 bg-[#FFFFFF] shadow-sm border-b border-[#A3B3C1]/20">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="w-11 h-11 rounded-xl hover:bg-[#F8FAFC] flex items-center justify-center transition-all hover:scale-105"
            >
              <ChevronLeft className="w-6 h-6 text-[#1E293B]" />
            </button>
            <h2 className="text-[#1E293B] font-bold text-lg">리뷰 상세</h2>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="max-w-5xl mx-auto px-6 py-6">
        {/* 히어로 섹션 - 별점과 파트너 정보 */}
        <div className="bg-gradient-to-br from-[#6366F1]/5 to-[#6366F1]/10 rounded-xl p-6 mb-4">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Building2 className="w-5 h-5 text-[#6366F1]" />
                <h1 className="text-2xl font-bold text-[#1E293B]">{review.partnerName}</h1>
              </div>
              <div className="flex items-center gap-2 text-[#64748B]">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">{new Date(review.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>

            {/* 별점 강조 */}
            <div className="flex flex-col items-center bg-[#FFFFFF] rounded-xl px-5 py-3 shadow-md">
              <div className="flex items-center gap-1 mb-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-6 h-6 ${
                      i < review.rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-[#A3B3C1]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-3xl font-bold text-[#6366F1]">{review.rating.toFixed(1)}</span>
            </div>
          </div>

          {/* 지역 및 서비스 타입 뱃지 */}
          <div className="flex flex-wrap gap-3">
            {review.region && (
              <div className="flex items-center gap-2 px-4 py-2 bg-[#FFFFFF] rounded-xl shadow-sm">
                <MapPin className="w-4 h-4 text-[#6366F1]" />
                <span className="text-sm font-medium text-[#1E293B]">{review.region}</span>
              </div>
            )}
            {review.serviceType && (
              <div className="px-4 py-2 bg-[#FFFFFF] rounded-xl shadow-sm">
                <span className="text-sm font-medium text-[#6366F1]">{review.serviceType}</span>
              </div>
            )}
          </div>
        </div>

        {/* 키워드 + 리뷰 본문 통합 카드 */}
        <div className="bg-[#FFFFFF] rounded-xl p-6 shadow-md mb-4">
          {/* 키워드 섹션 */}
          {review.keywords && review.keywords.length > 0 && (
            <div className="mb-5 pb-5 border-b border-[#A3B3C1]/20">
              <h3 className="text-xs font-semibold text-[#64748B] mb-3 uppercase tracking-wide">이런 점이 좋았어요</h3>
              <div className="flex flex-wrap gap-2">
                {review.keywords.map((keyword, idx) => (
                  <span
                    key={idx}
                    className="px-4 py-2 bg-[#6366F1]/10 text-[#6366F1] rounded-xl text-sm font-semibold hover:bg-[#6366F1]/20 transition-colors"
                  >
                    #{keyword}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 리뷰 본문 */}
          <div>
            <h3 className="text-xs font-semibold text-[#64748B] mb-3 uppercase tracking-wide">리뷰 내용</h3>
            <p className="text-[#1E293B] leading-relaxed whitespace-pre-wrap">
              {review.content || review.comment || ''}
            </p>
          </div>
        </div>

        {/* 이미지 갤러리 */}
        {review.imageUrls && review.imageUrls.length > 0 && (
          <div className="bg-[#FFFFFF] rounded-xl p-5 shadow-md mb-4">
            <h3 className="text-xs font-semibold text-[#64748B] mb-3 uppercase tracking-wide">사진</h3>
            <div className="grid grid-cols-3 gap-3">
              {review.imageUrls.map((url, idx) => (
                <div key={idx} className="group relative overflow-hidden rounded-xl aspect-square">
                  <img
                    src={url}
                    alt={`리뷰 이미지 ${idx + 1}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 하단 액션 바 */}
        <div className="bg-[#FFFFFF] rounded-xl p-5 shadow-md flex items-center justify-between">
          <button
            onClick={handleHelpfulClick}
            className={`flex items-center gap-3 px-6 py-3 rounded-xl font-semibold transition-all hover:scale-105 ${
              isHelpfulClicked
                ? 'bg-[#6366F1] text-white shadow-lg'
                : 'bg-[#F8FAFC] text-[#1E293B] border-2 border-[#A3B3C1]/30 hover:border-[#6366F1] hover:text-[#6366F1]'
            }`}
          >
            <ThumbsUp className={`w-5 h-5 ${isHelpfulClicked ? 'fill-current' : ''}`} />
            <span>
              도움됨 {review.helpfulCount + (isHelpfulClicked ? 1 : 0)}
            </span>
          </button>

          <button
            onClick={() => router.push('/review')}
            className="px-8 py-3 text-[#3C3F81] border-2 border-transparent rounded-xl font-semibold hover:bg-[#F8FAFC] transition-all hover:scale-105"
          >
            목록으로
          </button>
        </div>
      </main>
    </div>
  );
}
