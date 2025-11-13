// src/app/review/components/ReviewWriteSection.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { createReview, uploadReviewImage, getAllPartners, PartnerListItem } from '@/app/api/reviewService';
import { ReviewSaveRequest } from '@/types';

interface ReviewWriteSectionProps {
  vendorId?: string;
  estimateRequestId?: string;
  onReviewCreated?: () => void;
}

export default function ReviewWriteSection({
  vendorId,
  estimateRequestId,
  onReviewCreated,
}: ReviewWriteSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [partners, setPartners] = useState<PartnerListItem[]>([]);
  const [selectedPartnerId, setSelectedPartnerId] = useState(vendorId || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingPartners, setIsLoadingPartners] = useState(false);

  // 파트너 목록 불러오기
  useEffect(() => {
    if (isExpanded && !vendorId) {
      loadPartners();
    }
  }, [isExpanded, vendorId]);

  const loadPartners = async () => {
    try {
      setIsLoadingPartners(true);
      const data = await getAllPartners();
      
      console.log('🔍 받아온 파트너 데이터:', data);
      console.log('🔍 데이터 타입:', typeof data);
      console.log('🔍 배열인가?', Array.isArray(data));
      
      // ✅ 배열인지 확인하고 설정
      if (Array.isArray(data)) {
        setPartners(data);
        if (data.length > 0 && !selectedPartnerId) {
          setSelectedPartnerId(data[0].id);
        }
      } else if (data && typeof data === 'object' && 'content' in data) {
        // ✅ content 필드가 있는 경우
        const partners = (data as any).content;
        if (Array.isArray(partners)) {
          setPartners(partners);
          if (partners.length > 0 && !selectedPartnerId) {
            setSelectedPartnerId(partners[0].id);
          }
        }
      } else {
        console.error('파트너 데이터가 배열이 아닙니다:', data);
        setPartners([]);
        alert('파트너 목록 형식이 올바르지 않습니다.');
      }
    } catch (error) {
      console.error('파트너 목록 로딩 실패:', error);
      alert('파트너 목록을 불러오는데 실패했습니다.');
    } finally {
      setIsLoadingPartners(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedPartnerId) {
      alert('파트너를 선택해주세요.');
      return;
    }

    if (comment.trim().length < 10) {
      alert('리뷰 내용은 최소 10자 이상 입력해주세요.');
      return;
    }

    try {
      setIsSubmitting(true);

      const reviewData: ReviewSaveRequest = {
        partnerId: selectedPartnerId,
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

      if (onReviewCreated) {
        onReviewCreated();
      }
    } catch (error) {
      alert(`리뷰 작성 실패: ${(error as Error).message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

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
      setImageUrls([...imageUrls, imageUrl]);
    } catch (error) {
      alert(`이미지 업로드 실패: ${(error as Error).message}`);
    } finally {
      setIsUploading(false);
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
        {/* 파트너 선택 드롭다운 (vendorId가 없을 때만 표시) */}
        {!vendorId && (
          <div>
            <label className="mb-2 block text-sm font-medium text-text-light dark:text-text-dark">
              업체 선택 <span className="text-red-500">*</span>
            </label>
            {isLoadingPartners ? (
              <p className="text-subtle-light dark:text-subtle-dark">
                업체 목록을 불러오는 중...
              </p>
            ) : (
              <select
                value={selectedPartnerId}
                onChange={(e) => setSelectedPartnerId(e.target.value)}
                required
                className="w-full rounded-lg border-transparent bg-surface-dark/10 px-4 py-3 text-text-light ring-1 ring-inset ring-surface-dark/10 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary dark:bg-surface-light/10 dark:text-text-dark dark:ring-surface-light/10 dark:focus:ring-primary"
              >
                <option value="">업체를 선택하세요</option>
                {partners.length > 0 && partners.map((partner) => (
                  <option key={partner.id} value={partner.id}>
                    {partner.name} ({partner.region}) - ⭐ {partner.rating.toFixed(1)} ({partner.reviewCount}개 리뷰)
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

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

        {/* 이미지 업로드 */}
        <div>
          <label className="mb-2 block text-sm font-medium text-text-light dark:text-text-dark">
            이미지 업로드{' '}
            <span className="text-xs text-subtle-light dark:text-subtle-dark">
              (선택, 최대 5개)
            </span>
          </label>
          
          {imageUrls.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {imageUrls.map((url, index) => (
                <div key={index} className="relative">
                  <img
                    src={url}
                    alt={`업로드 ${index + 1}`}
                    className="h-20 w-20 rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImageUrls(imageUrls.filter((_, i) => i !== index))}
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
          
          {imageUrls.length < 5 && (
            <div>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="image-upload"
                disabled={isUploading}
              />
              <label
                htmlFor="image-upload"
                className={`inline-block cursor-pointer rounded-lg bg-surface-dark/10 px-4 py-2 text-text-light ring-1 ring-inset ring-surface-dark/10 hover:bg-surface-dark/20 dark:bg-surface-light/10 dark:text-text-dark dark:ring-surface-light/10 dark:hover:bg-surface-light/20 ${
                  isUploading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isUploading ? '업로드 중...' : '+ 이미지 추가'}
              </label>
              <p className="mt-1 text-xs text-subtle-light dark:text-subtle-dark">
                JPG, PNG, GIF 형식 (최대 5MB)
              </p>
            </div>
          )}
        </div>

        {/* 제출 버튼 */}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isSubmitting || isUploading}
            className="flex-1 rounded-lg bg-primary py-3 font-semibold text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? '작성 중...' : '리뷰 등록하기'}
          </button>
          <button
            type="button"
            onClick={() => setIsExpanded(false)}
            disabled={isSubmitting || isUploading}
            className="rounded-lg bg-surface-dark/10 px-6 py-3 font-medium text-text-light ring-1 ring-inset ring-surface-dark/10 hover:bg-surface-dark/20 dark:bg-surface-light/10 dark:text-text-dark dark:ring-surface-light/10 dark:hover:bg-surface-light/20 disabled:opacity-50"
          >
            취소
          </button>
        </div>
      </form>
    </div>
  );
}