// src/app/review/components/ReviewCard.tsx
'use client';

import React from 'react';
import { ReviewResponse } from '@/types';

interface ReviewCardProps {
  review: ReviewResponse;
  renderStars: (rating: number) => React.ReactNode;  // ← 이 부분 수정
}

export default function ReviewCard({ review, renderStars }: ReviewCardProps) {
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

  return (
    <div className="rounded-lg bg-surface-light p-6 shadow-sm dark:bg-surface-dark">
      <div className="mb-4 flex items-center gap-4">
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
      <p className="whitespace-pre-wrap leading-relaxed text-text-light dark:text-text-dark">
        {review.content}
      </p>
    </div>
  );
}