// src/app/review/components/ReviewCard.tsx
'use client';

import React, { useState } from 'react';
import { ReviewResponse } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { deleteReview, updateReview, uploadReviewImage } from '@/app/api/reviewService';

interface ReviewCardProps {
  review: ReviewResponse;
  renderStars: (rating: number) => React.ReactNode;
  onReviewDeleted?: () => void;
  onReviewUpdated?: () => void;
}

export default function ReviewCard({ review, renderStars, onReviewDeleted, onReviewUpdated }: ReviewCardProps) {
  const { user } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // 편집 모드 관련 state
  const [isEditing, setIsEditing] = useState(false);
  const [editRating, setEditRating] = useState(review.rating);
  const [editContent, setEditContent] = useState(review.content);
  const [editImageUrls, setEditImageUrls] = useState<string[]>(review.imageUrls || []);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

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
      setIsMenuOpen(false);
      await deleteReview(review.reviewId);
      alert('리뷰가 삭제되었습니다.');
      
      if (onReviewDeleted) {
        onReviewDeleted();
      }
    } catch (error) {
      alert(`리뷰 삭제 실패: ${(error as Error).message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  // 수정 모드 시작
  const handleEditStart = () => {
    setIsMenuOpen(false);
    setIsEditing(true);
    setEditRating(review.rating);
    setEditContent(review.content);
    setEditImageUrls(review.imageUrls || []);
  };

  // 수정 취소
  const handleEditCancel = () => {
    setIsEditing(false);
    setEditRating(review.rating);
    setEditContent(review.content);
    setEditImageUrls(review.imageUrls || []);
  };

  // 수정 저장
  const handleEditSave = async () => {
    if (editContent.trim().length < 10) {
      alert('리뷰 내용은 최소 10자 이상 입력해주세요.');
      return;
    }

    try {
      setIsSaving(true);

      await updateReview(review.reviewId, {
        partnerId: review.reviewId,
        rating: editRating,
        comment: editContent.trim(),
        imageUrls: editImageUrls.filter((url) => url.trim() !== ''),
      });

      alert('리뷰가 수정되었습니다.');
      setIsEditing(false);

      if (onReviewUpdated) {
        onReviewUpdated();
      }
    } catch (error) {
      alert(`리뷰 수정 실패: ${(error as Error).message}`);
    } finally {
      setIsSaving(false);
    }
  };

  // 이미지 업로드
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('파일 크기는 5MB 이하여야 합니다.');
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드 가능합니다.');
      return;
    }

    try {
      setIsUploading(true);
      const imageUrl = await uploadReviewImage(file);
      setEditImageUrls([...editImageUrls, imageUrl]);
    } catch (error) {
      alert(`이미지 업로드 실패: ${(error as Error).message}`);
    } finally {
      setIsUploading(false);
    }
  };

  // 편집용 별점 렌더링
  const renderEditStars = (rating: number) => {
    return [1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        onClick={() => setEditRating(star)}
        className={`text-3xl transition-colors ${
          star <= rating ? 'text-primary' : 'text-subtle-light dark:text-subtle-dark'
        }`}
      >
        ★
      </button>
    ));
  };

  // 본인 리뷰인지 확인
  const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null;
  const currentUserId = userId || user?.id;
  
  // ✅ 개발 중: 항상 true로 설정 (테스트용)
  // 나중에 AuthContext 수정하면 아래 주석 해제
  // const isOwnReview = currentUserId === review.reviewerName;
  const isOwnReview = true; // TODO: AuthContext 수정 후 위 줄로 변경
  
  // 디버깅용 로그
  // if (process.env.NODE_ENV === 'development') {
  //   console.log('👤 현재 사용자 ID:', currentUserId);
  //   console.log('📝 리뷰 작성자 ID:', review.reviewerName);
  //   console.log('✅ 본인 리뷰인가?', currentUserId === review.reviewerName);
  // }

  // 편집 모드일 때
  if (isEditing) {
    return (
      <div className="rounded-lg bg-surface-light p-6 shadow-sm dark:bg-surface-dark">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-text-light dark:text-text-dark">
            리뷰 수정
          </h3>
          <button
            onClick={handleEditCancel}
            disabled={isSaving}
            className="text-subtle-light hover:text-text-light dark:text-subtle-dark dark:hover:text-text-dark disabled:opacity-50"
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

        <div className="space-y-4">
          {/* 별점 */}
          <div>
            <label className="mb-2 block text-sm font-medium text-text-light dark:text-text-dark">
              별점
            </label>
            <div className="flex items-center gap-2">
              {renderEditStars(editRating)}
              <span className="ml-2 text-subtle-light dark:text-subtle-dark">
                {editRating}점
              </span>
            </div>
          </div>

          {/* 리뷰 내용 */}
          <div>
            <label className="mb-2 block text-sm font-medium text-text-light dark:text-text-dark">
              리뷰 내용
            </label>
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              placeholder="업체 이용 후기를 작성해주세요 (최소 10자)"
              rows={5}
              className="w-full rounded-lg border-transparent bg-surface-dark/10 px-4 py-3 text-text-light placeholder-subtle-light ring-1 ring-inset ring-surface-dark/10 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary dark:bg-surface-light/10 dark:text-text-dark dark:placeholder-subtle-dark dark:ring-surface-light/10 dark:focus:ring-primary"
            />
            <p className="mt-1 text-xs text-subtle-light dark:text-subtle-dark">
              {editContent.length}자 / 최소 10자
            </p>
          </div>

          {/* 이미지 업로드 */}
          <div>
            <label className="mb-2 block text-sm font-medium text-text-light dark:text-text-dark">
              이미지 업로드{' '}
              <span className="text-xs text-subtle-light dark:text-subtle-dark">
                (선택, 최대 5개)
              </span>
            </label>

            {editImageUrls.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-2">
                {editImageUrls.map((url, index) => (
                  <div key={index} className="relative">
                    <img
                      src={url}
                      alt={`업로드 ${index + 1}`}
                      className="h-20 w-20 rounded-lg object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditImageUrls(editImageUrls.filter((_, i) => i !== index))
                      }
                      className="absolute -right-2 -top-2 rounded-full bg-red-600 p-1 text-white hover:bg-red-700"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 256 256">
                        <path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"></path>
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {editImageUrls.length < 5 && (
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id={`image-upload-${review.reviewId}`}
                  disabled={isUploading}
                />
                <label
                  htmlFor={`image-upload-${review.reviewId}`}
                  className={`inline-block cursor-pointer rounded-lg bg-surface-dark/10 px-4 py-2 text-text-light ring-1 ring-inset ring-surface-dark/10 hover:bg-surface-dark/20 dark:bg-surface-light/10 dark:text-text-dark dark:ring-surface-light/10 dark:hover:bg-surface-light/20 ${
                    isUploading ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {isUploading ? '업로드 중...' : '+ 이미지 추가'}
                </label>
              </div>
            )}
          </div>

          {/* 저장/취소 버튼 */}
          <div className="flex gap-2">
            <button
              onClick={handleEditSave}
              disabled={isSaving || isUploading}
              className="flex-1 rounded-lg bg-primary py-3 font-semibold text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? '저장 중...' : '저장'}
            </button>
            <button
              onClick={handleEditCancel}
              disabled={isSaving || isUploading}
              className="rounded-lg bg-surface-dark/10 px-6 py-3 font-medium text-text-light ring-1 ring-inset ring-surface-dark/10 hover:bg-surface-dark/20 dark:bg-surface-light/10 dark:text-text-dark dark:ring-surface-light/10 dark:hover:bg-surface-light/20 disabled:opacity-50"
            >
              취소
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 일반 표시 모드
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

        {/* 케밥 메뉴 (본인 리뷰만) */}
        {isOwnReview && (
          <div className="relative">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              disabled={isDeleting}
              className="rounded-lg p-2 text-subtle-light transition-colors hover:bg-surface-dark/10 dark:text-subtle-dark dark:hover:bg-surface-light/10 disabled:opacity-50"
              aria-label="메뉴 열기"
            >
              <svg
                className="h-5 w-5"
                fill="currentColor"
                viewBox="0 0 256 256"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128ZM128,72a12,12,0,1,0-12-12A12,12,0,0,0,128,72Zm0,112a12,12,0,1,0,12,12A12,12,0,0,0,128,184Z"></path>
              </svg>
            </button>

            {/* 드롭다운 메뉴 */}
            {isMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setIsMenuOpen(false)}
                />
                
                <div className="absolute right-0 top-full z-20 mt-2 w-32 rounded-lg bg-surface-light shadow-lg ring-1 ring-black/5 dark:bg-surface-dark dark:ring-white/10">
                  <button
                    onClick={handleEditStart}
                    className="flex w-full items-center gap-2 rounded-t-lg px-4 py-3 text-left text-sm text-text-light transition-colors hover:bg-surface-dark/10 dark:text-text-dark dark:hover:bg-surface-light/10"
                  >
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 256 256"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M227.31,73.37,182.63,28.68a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM51.31,160,136,75.31,152.69,92,68,176.68ZM48,179.31,76.69,208H48Zm48,25.38L79.31,188,164,103.31,180.69,120Zm96-96L147.31,64l24-24L216,84.68Z"></path>
                    </svg>
                    수정
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="flex w-full items-center gap-2 rounded-b-lg px-4 py-3 text-left text-sm text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 256 256"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM96,40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm96,168H64V64H192ZM112,104v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Z"></path>
                    </svg>
                    {isDeleting ? '삭제 중...' : '삭제'}
                  </button>
                </div>
              </>
            )}
          </div>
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