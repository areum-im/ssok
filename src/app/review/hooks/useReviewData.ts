// src/app/review/hooks/useReviewData.ts
import { useState, useEffect, useCallback } from 'react';
import { getAllReviews, toggleHelpfulStatus, createReview } from '@/app/api/reviewService';
import { ReviewResponse, ReviewSaveRequest } from '@/types';

export function useReviewData() {
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [helpfulClickedSet, setHelpfulClickedSet] = useState<Set<string>>(new Set());

  const loadReviews = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getAllReviews();
      setReviews(data);
    } catch (err) {
      setError((err as Error).message);
      console.error('리뷰 로딩 실패:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleHelpfulClick = useCallback(async (reviewId: string) => {
    try {
      const response = await toggleHelpfulStatus(reviewId);

      setHelpfulClickedSet((prev) => {
        const newSet = new Set(prev);
        if (response.isHelpfulClicked) {
          newSet.add(reviewId);
        } else {
          newSet.delete(reviewId);
        }
        return newSet;
      });

      setReviews((prevReviews) =>
        prevReviews.map((review) =>
          review.reviewId === reviewId
            ? { ...review, helpfulCount: response.helpfulCount }
            : review
        )
      );
    } catch (error) {
      console.error("도움돼요 상태 업데이트 실패:", error);
      // Optionally, show an error message to the user
    }
  }, []);

  const handleReviewSubmit = useCallback(async (reviewData: ReviewSaveRequest, callback: () => void) => {
    try {
      const newReview = await createReview(reviewData);
      setReviews(prevReviews => [newReview, ...prevReviews]);
      callback(); // e.g., onClose modal
    } catch (error) {
      console.error("리뷰 작성 실패:", error);
      alert(`리뷰 작성에 실패했습니다: ${(error as Error).message}`);
    }
  }, []);

  return {
    reviews,
    setReviews,
    isLoading,
    error,
    loadReviews,
    helpfulClickedSet,
    handleHelpfulClick,
    handleReviewSubmit,
  };
}
