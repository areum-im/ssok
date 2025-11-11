// src/app/review/components/ReviewWriteSection.tsx
'use client';

import React, { useState } from 'react';
import { createReview } from '@/app/api/reviewService';
import { ReviewSaveRequest } from '@/types';

interface ReviewWriteSectionProps {
  vendorId: string;
  estimateRequestId?: string;
  onReviewCreated?: () => void;
}

export default function ReviewWriteSection({
  vendorId,
  estimateRequestId,
  onReviewCreated,
}: ReviewWriteSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (comment.trim().length < 10) {
      alert('리뷰 내용은 최소 10자 이상 입력해주세요.');
      return;
    }

    try {
      setIsSubmitting(true);

      const reviewData: ReviewSaveRequest = {
        partnerId: vendorId,
        rating,
        comment: comment.trim(),
        imageUrls: imageUrls.filter((url) => url.trim() !== ''),
        estimateRequestId,
      };

      await createReview(reviewData);

      alert('리뷰가 성공적으로 작성되었습니다!');

      // 폼 초기화
      setRating(5);
      setComment('');
      setImageUrls([]);
      setIsExpanded(false);

      // 콜백 호출
      if (onReviewCreated) {
        onReviewCreated();
      }
    } catch (error) {
      alert(`리뷰 작성 실패: ${(error as Error).message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (rating: number) => {
    return [1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        onClick={() => setRating(star)}
        className={`text-3xl transition-colors ${
          star <= rating ? 'text-primary' : 'text-subtle-light dark:text-subtle-dark'
        }`}
      >
        ★
      </button>
    ));
  };

  if (!isExpanded) {
    return (
      <div className="mb-8">
        <button
          onClick={() => setIsExpanded(true)}
          className="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-opacity hover:opacity-80"
        >
          + 리뷰 작성하기
        </button>
      </div>
    );
  }

  return (
    <div className="mb-8 rounded-lg bg-surface-light p-6 shadow-sm dark:bg-surface-dark">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xl font-bold text-text-light dark:text-text-dark">
          리뷰 작성
        </h3>
        <button
          onClick={() => setIsExpanded(false)}
          className="text-subtle-light hover:text-text-light dark:text-subtle-dark dark:hover:text-text-dark"
        >
          <svg
            className="h-6 w-6"
            fill="currentColor"
            viewBox="0 0 256 256"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"></path>
          </svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 별점 */}
        <div>
          <label className="mb-2 block text-sm font-medium text-text-light dark:text-text-dark">
            별점 <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-2">
            {renderStars(rating)}
            <span className="ml-2 text-subtle-light dark:text-subtle-dark">
              {rating}점
            </span>
          </div>
        </div>

        {/* 리뷰 내용 */}
        <div>
          <label className="mb-2 block text-sm font-medium text-text-light dark:text-text-dark">
            리뷰 내용 <span className="text-red-500">*</span>
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="업체 이용 후기를 작성해주세요 (최소 10자)"
            rows={5}
            required
            className="w-full rounded-lg border-transparent bg-surface-dark/10 px-4 py-3 text-text-light placeholder-subtle-light ring-1 ring-inset ring-surface-dark/10 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary dark:bg-surface-light/10 dark:text-text-dark dark:placeholder-subtle-dark dark:ring-surface-light/10 dark:focus:ring-primary"
          />
          <p className="mt-1 text-xs text-subtle-light dark:text-subtle-dark">
            {comment.length}자 / 최소 10자
          </p>
        </div>

        {/* 이미지 URL */}
        <div>
          <label className="mb-2 block text-sm font-medium text-text-light dark:text-text-dark">
            이미지 URL{' '}
            <span className="text-xs text-subtle-light dark:text-subtle-dark">
              (선택, 최대 5개)
            </span>
          </label>
          {imageUrls.map((url, index) => (
            <div key={index} className="mb-2 flex gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => {
                  const newUrls = [...imageUrls];
                  newUrls[index] = e.target.value;
                  setImageUrls(newUrls);
                }}
                placeholder="https://example.com/image.jpg"
                className="flex-1 rounded-lg border-transparent bg-surface-dark/10 px-4 py-2 text-text-light placeholder-subtle-light ring-1 ring-inset ring-surface-dark/10 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary dark:bg-surface-light/10 dark:text-text-dark dark:placeholder-subtle-dark dark:ring-surface-light/10 dark:focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => setImageUrls(imageUrls.filter((_, i) => i !== index))}
                className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
              >
                삭제
              </button>
            </div>
          ))}
          {imageUrls.length < 5 && (
            <button
              type="button"
              onClick={() => setImageUrls([...imageUrls, ''])}
              className="rounded-lg bg-surface-dark/10 px-4 py-2 text-text-light ring-1 ring-inset ring-surface-dark/10 hover:bg-surface-dark/20 dark:bg-surface-light/10 dark:text-text-dark dark:ring-surface-light/10 dark:hover:bg-surface-light/20"
            >
              + 이미지 추가
            </button>
          )}
        </div>

        {/* 제출 버튼 */}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 rounded-lg bg-primary py-3 font-semibold text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? '작성 중...' : '리뷰 등록하기'}
          </button>
          <button
            type="button"
            onClick={() => setIsExpanded(false)}
            className="rounded-lg bg-surface-dark/10 px-6 py-3 font-medium text-text-light ring-1 ring-inset ring-surface-dark/10 hover:bg-surface-dark/20 dark:bg-surface-light/10 dark:text-text-dark dark:ring-surface-light/10 dark:hover:bg-surface-light/20"
          >
            취소
          </button>
        </div>
      </form>
    </div>
  );
}