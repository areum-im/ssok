'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Star, X, Image as ImageIcon } from 'lucide-react';
import { ReviewSaveRequest } from '@/types';
import { getAllPartners, PartnerListItem } from '@/app/api/partnerService';
import { uploadReviewImage, createReview } from '@/app/api/reviewService';

export default function ReviewWritePage() {
  const router = useRouter();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [partnerId, setPartnerId] = useState('');
  const [partners, setPartners] = useState<PartnerListItem[]>([]);
  const [isLoadingPartners, setIsLoadingPartners] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // 추가 필드들
  const [region, setRegion] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);

  // 이미지 업로드 관련 상태
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchPartners = async () => {
      setIsLoadingPartners(true);
      try {
        const partnerData = await getAllPartners();
        setPartners(partnerData);
      } catch (error) {
        console.error('파트너 목록 로딩 실패:', error);
      } finally {
        setIsLoadingPartners(false);
      }
    };
    fetchPartners();
  }, []);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!partnerId) {
      newErrors.partnerId = '리뷰할 파트너를 선택해주세요.';
    }
    if (rating === 0) {
      newErrors.rating = '별점을 매겨주세요.';
    }
    if (!comment.trim()) {
      newErrors.comment = '리뷰 내용을 입력해주세요.';
    } else if (comment.trim().length < 10) {
      newErrors.comment = '리뷰 내용은 10자 이상 입력해주세요.';
    }
    if (selectedKeywords.length === 0) {
      newErrors.keywords = '키워드를 1개 이상 선택해주세요.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    setIsUploading(true);
    let uploadedImageUrls: string[] = [];

    try {
      if (imageFiles.length > 0) {
        const uploadPromises = imageFiles.map((file) => uploadReviewImage(file));
        uploadedImageUrls = await Promise.all(uploadPromises);
      }

      const reviewData: ReviewSaveRequest = {
        partnerId,
        rating,
        comment,
        region: region.trim() || undefined,
        serviceType: serviceType || undefined,
        keywords: selectedKeywords.length > 0 ? selectedKeywords : undefined,
        imageUrls: uploadedImageUrls.length > 0 ? uploadedImageUrls : undefined,
      };

      await createReview(reviewData);

      alert('리뷰가 성공적으로 등록되었습니다!');
      router.push('/review');
    } catch (error) {
      console.error('리뷰 제출 중 오류 발생:', error);
      alert(`리뷰 제출에 실패했습니다: ${(error as Error).message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handlePartnerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPartnerId(e.target.value);
    if (errors.partnerId) {
      setErrors((prev) => ({ ...prev, partnerId: '' }));
    }
  };

  const handleRatingChange = (newRating: number) => {
    setRating(newRating);
    if (errors.rating) {
      setErrors((prev) => ({ ...prev, rating: '' }));
    }
  };

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setComment(e.target.value);
    if (errors.comment) {
      setErrors((prev) => ({ ...prev, comment: '' }));
    }
  };

  const availableKeywords = [
    '친절함',
    '꼼꼼함',
    '전문성',
    '가성비',
    '빠른처리',
    '안전성',
    '시간엄수',
    '효율성',
    '책임감',
    '체계적',
  ];

  const serviceTypes = ['포장이사', '일반이사', '원룸이사', '사무실이사', '보관이사'];

  const handleKeywordToggle = (keyword: string) => {
    const newKeywords = selectedKeywords.includes(keyword)
      ? selectedKeywords.filter((k) => k !== keyword)
      : [...selectedKeywords, keyword];

    if (newKeywords.length <= 3) {
      setSelectedKeywords(newKeywords);
      if (errors.keywords && newKeywords.length > 0) {
        setErrors((prev) => ({ ...prev, keywords: '' }));
      }
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newFiles: File[] = [];
      const newPreviews: string[] = [];

      files.forEach((file) => {
        if (imageFiles.length + newFiles.length < 5) {
          newFiles.push(file);
          newPreviews.push(URL.createObjectURL(file));
        } else {
          alert('이미지는 최대 5개까지 첨부할 수 있습니다.');
          return;
        }
      });

      setImageFiles((prev) => [...prev, ...newFiles]);
      setImagePreviews((prev) => [...prev, ...newPreviews]);
      e.target.value = '';
    }
  };

  const handleRemoveImage = (index: number) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    return () => {
      imagePreviews.forEach(URL.revokeObjectURL);
    };
  }, [imagePreviews]);

  return (
    <div className="min-h-screen bg-background">
      {/* 헤더 */}
      <header className="sticky top-0 z-20 bg-card shadow-sm border-b border-border/30">
        <div className="max-w-4xl mx-auto px-4 py-3.5">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="w-10 h-10 rounded-xl hover:bg-accent flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-6 h-6 text-foreground" />
            </button>
            <h2 className="text-foreground font-semibold">리뷰 작성</h2>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-card rounded-2xl shadow-sm border border-border/30 p-6">
          <form onSubmit={handleSubmit}>
            {/* 파트너 선택 */}
            <div className="mb-6">
              <label htmlFor="partner" className="block text-sm font-medium text-foreground mb-2">
                파트너 선택 <span className="text-red-500">*</span>
              </label>
              <select
                id="partner"
                value={partnerId}
                onChange={handlePartnerChange}
                disabled={isLoadingPartners}
                className={`w-full px-4 py-3 bg-background border rounded-lg appearance-none ${
                  errors.partnerId ? 'border-red-500' : 'border-border/30'
                }`}
              >
                <option value="" disabled>
                  {isLoadingPartners ? '파트너 목록 로딩 중...' : '리뷰할 파트너를 선택하세요'}
                </option>
                {partners.map((partner) => (
                  <option key={partner.id} value={partner.id}>
                    {partner.name}
                  </option>
                ))}
              </select>
              {errors.partnerId && <p className="text-red-500 text-sm mt-1">{errors.partnerId}</p>}
            </div>

            {/* 별점 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-foreground mb-2">
                별점 <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-10 h-10 cursor-pointer transition-colors ${
                      star <= rating
                        ? 'text-yellow-500 fill-yellow-500'
                        : 'text-muted hover:text-yellow-400'
                    }`}
                    onClick={() => handleRatingChange(star)}
                  />
                ))}
              </div>
              {errors.rating && <p className="text-red-500 text-sm mt-1">{errors.rating}</p>}
            </div>

            {/* 리뷰 내용 */}
            <div className="mb-6">
              <label htmlFor="comment" className="block text-sm font-medium text-foreground mb-2">
                리뷰 내용 <span className="text-red-500">*</span>
              </label>
              <textarea
                id="comment"
                rows={8}
                value={comment}
                onChange={handleCommentChange}
                placeholder="솔직한 리뷰를 남겨주세요. (최소 10자 이상)"
                className={`w-full px-4 py-3 bg-background border rounded-lg resize-none ${
                  errors.comment ? 'border-red-500' : 'border-border/30'
                }`}
              />
              <div className="flex justify-between items-center mt-1">
                {errors.comment ? (
                  <p className="text-red-500 text-sm">{errors.comment}</p>
                ) : (
                  <p className="text-muted text-sm">{comment.length}자</p>
                )}
              </div>
            </div>

            {/* 지역 입력 */}
            <div className="mb-6">
              <label htmlFor="region" className="block text-sm font-medium text-foreground mb-2">
                지역 (선택)
              </label>
              <input
                id="region"
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="예: 서울 강남구"
                className="w-full px-4 py-3 bg-background border border-border/30 rounded-lg"
              />
            </div>

            {/* 이사 종류 선택 */}
            <div className="mb-6">
              <label htmlFor="serviceType" className="block text-sm font-medium text-foreground mb-2">
                이사 종류 (선택)
              </label>
              <select
                id="serviceType"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="w-full px-4 py-3 bg-background border border-border/30 rounded-lg appearance-none"
              >
                <option value="">선택하세요</option>
                {serviceTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* 키워드 선택 */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-foreground mb-2">
                키워드 선택 <span className="text-red-500">*</span> (최소 1개, 최대 3개)
              </label>
              <div className="flex flex-wrap gap-2">
                {availableKeywords.map((keyword) => (
                  <button
                    key={keyword}
                    type="button"
                    onClick={() => handleKeywordToggle(keyword)}
                    className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                      selectedKeywords.includes(keyword)
                        ? 'bg-primary text-white'
                        : 'bg-accent text-foreground hover:bg-primary/20'
                    } ${
                      selectedKeywords.length >= 3 && !selectedKeywords.includes(keyword)
                        ? 'opacity-50 cursor-not-allowed'
                        : ''
                    }`}
                  >
                    {keyword}
                  </button>
                ))}
              </div>
              {errors.keywords && <p className="text-red-500 text-sm mt-1">{errors.keywords}</p>}
            </div>

            {/* 이미지 업로드 */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-foreground mb-2">
                사진 첨부 (선택, 최대 5개)
              </label>
              <input
                type="file"
                ref={fileInputRef}
                multiple
                accept="image/*"
                className="hidden"
                onChange={handleImageSelect}
              />
              <div className="flex flex-wrap gap-3">
                {imagePreviews.map((preview, index) => (
                  <div
                    key={index}
                    className="relative w-32 h-32 rounded-lg overflow-hidden border border-border/30"
                  >
                    <img src={preview} alt={`미리보기 ${index + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {imageFiles.length < 5 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-32 h-32 flex flex-col items-center justify-center border-2 border-dashed border-border/30 rounded-lg text-muted hover:bg-accent transition-colors"
                  >
                    <ImageIcon className="w-8 h-8 mb-1" />
                    <span className="text-xs">사진 추가</span>
                  </button>
                )}
              </div>
            </div>

            {/* 제출 버튼 */}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-6 py-3 bg-card border border-border/30 text-foreground rounded-lg hover:bg-accent transition-colors"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-8 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={
                  !partnerId ||
                  rating === 0 ||
                  comment.trim().length < 10 ||
                  selectedKeywords.length === 0 ||
                  isUploading
                }
              >
                {isUploading ? '업로드 중...' : '리뷰 등록'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
