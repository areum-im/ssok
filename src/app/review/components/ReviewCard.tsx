// src/app/review/components/ReviewCard.tsx
'use client';

import React, { useState } from 'react';
import { ReviewResponse } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { deleteReview } from '@/app/api/reviewService';

interface ReviewCardProps {
  review: ReviewResponse;
  renderStars: (rating: number) => React.ReactNode;
  onReviewDeleted?: () => void;
}

export default function ReviewCard({ review, renderStars, onReviewDeleted }: ReviewCardProps) {
  const { user } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);

  // 날짜 포맷팅
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 30) {
      return `${diffDays}일 전`;
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `${months}개월 전`;
    } else {
      const years = Math.floor(diffDays / 365);
      return `${years}년 전`;
    }
  };

  // 삭제 핸들러
  const handleDelete = async () => {
    if (!confirm('정말로 이 리뷰를 삭제하시겠습니까?')) {
      return;
    }

    try {
      setIsDeleting(true);
      await deleteReview(review.reviewId);
      alert('리뷰가 삭제되었습니다.');
      
      // 콜백 호출 (리뷰 목록 새로고침)
      if (onReviewDeleted) {
        onReviewDeleted();
      }
    } catch (error) {
      alert(`리뷰 삭제 실패: ${(error as Error).message}`);
    } finally {
      setIsDeleting(false);
    }
  };

// ✅ 임시: 항상 본인 리뷰로 간주 (테스트용)
  const isOwnReview = true;
  console.log('✅ 본인 리뷰인가?', isOwnReview);

  
  return (
    <div className="rounded-lg bg-surface-light p-6 shadow-sm dark:bg-surface-dark">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* 프로필 아이콘 */}
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <svg
              className="h-6 w-6 text-primary"
              fill="currentColor"
              viewBox="0 0 256 256"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z"></path>
            </svg>
          </div>
          <div>
            <p className="font-bold text-text-light dark:text-text-dark">
              {review.reviewerName}
            </p>
            <p className="text-sm text-subtle-light dark:text-subtle-dark">
              {formatDate(review.createdAt)}
            </p>
          </div>
        </div>

        {/* ✅ 삭제 버튼 (본인 리뷰만) */}
        {isOwnReview && (
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeleting ? '삭제 중...' : '삭제'}
          </button>
        )}
      </div>
      
      {/* 별점 */}
      <div className="mb-3 flex items-center">
        <div className="flex text-primary">{renderStars(review.rating)}</div>
      </div>

      {/* 프로젝트명 (있는 경우) */}
      {review.projectName && (
        <p className="mb-2 text-sm font-medium text-primary">
          프로젝트: {review.projectName}
        </p>
      )}

      {/* 리뷰 내용 */}
      <p className="mb-4 whitespace-pre-wrap leading-relaxed text-text-light dark:text-text-dark">
        {review.content}
      </p>

      {/* 이미지들 */}
      {review.imageUrls && review.imageUrls.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {review.imageUrls.map((url, index) => (
            <img
              key={index}
              src={url}
              alt={`리뷰 이미지 ${index + 1}`}
              className="h-24 w-24 rounded-lg object-cover border border-surface-dark/10 dark:border-surface-light/10"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}