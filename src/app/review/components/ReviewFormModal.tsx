'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Star, Image as ImageIcon } from 'lucide-react';
import { ReviewSaveRequest, PartnerResponse } from '@/types';
import { getAllPartners } from '@/app/api/partnerService';
import { uploadReviewImage } from '@/app/api/reviewService';

interface ReviewFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reviewData: ReviewSaveRequest) => void;
  initialPartnerId?: string; // 초기 파트너 ID
  initialPartnerName?: string; // 초기 파트너 이름 (표시용)
  initialRegion?: string; // 초기 지역
  estimateRequestId: string; // [FIX] 견적 요청 ID 필수
}

export function ReviewFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialPartnerId,
  initialPartnerName,
  initialRegion,
  estimateRequestId
}: ReviewFormModalProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [partnerId, setPartnerId] = useState('');
  const [partners, setPartners] = useState<PartnerResponse[]>([]);
  const [isLoadingPartners, setIsLoadingPartners] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // ✅ 추가 필드들
  const [region, setRegion] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);

  // ✅ 이미지 업로드 관련 상태
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const fetchPartners = async () => {
        setIsLoadingPartners(true);
        try {
          const partnerData = await getAllPartners();
          setPartners(partnerData);
        } catch (error) {
          console.error("파트너 목록 로딩 실패:", error);
          // Optionally, show an error to the user
        } finally {
          setIsLoadingPartners(false);
        }
      };
      fetchPartners();
      // Reset form state when modal opens
      setRating(0);
      setComment('');
      // 초기값이 있으면 설정, 없으면 빈 문자열
      setPartnerId(initialPartnerId || '');
      setRegion(initialRegion || '');
      setServiceType('');
      setSelectedKeywords([]);
      setImageFiles([]);
      setImagePreviews([]);
      setErrors({});
    }
  }, [isOpen, initialPartnerId, initialRegion]);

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
        const uploadPromises = imageFiles.map(file => uploadReviewImage(file));
        uploadedImageUrls = await Promise.all(uploadPromises);
      }

      onSubmit({
        partnerId,
        rating,
        comment,
        region: region.trim() || undefined,
        serviceType: serviceType || undefined,
        keywords: selectedKeywords.length > 0 ? selectedKeywords : undefined,
        imageUrls: uploadedImageUrls.length > 0 ? uploadedImageUrls : undefined,
        estimateRequestId: estimateRequestId, // [FIX] ID 전달
      });

      onClose(); // Close modal on successful submission

    } catch (error) {
      console.error("리뷰 제출 중 오류 발생:", error);
      alert(`리뷰 제출에 실패했습니다: ${(error as Error).message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handlePartnerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPartnerId(e.target.value);
    if (errors.partnerId) {
      setErrors(prev => ({ ...prev, partnerId: '' }));
    }
  };

  const handleRatingChange = (newRating: number) => {
    setRating(newRating);
    if (errors.rating) {
      setErrors(prev => ({ ...prev, rating: '' }));
    }
  };

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setComment(e.target.value);
    if (errors.comment) {
      setErrors(prev => ({ ...prev, comment: '' }));
    }
  };

  const availableKeywords = [
    '친절함', '꼼꼼함', '전문성', '가성비',
    '빠른처리', '안전성', '시간엄수', '효율성',
    '책임감', '체계적'
  ];

  const serviceTypes = ['포장이사', '일반이사', '원룸이사', '사무실이사', '보관이사'];

  const handleKeywordToggle = (keyword: string) => {
    const newKeywords = selectedKeywords.includes(keyword)
      ? selectedKeywords.filter(k => k !== keyword)
      : [...selectedKeywords, keyword];

    if (newKeywords.length <= 3) {
      setSelectedKeywords(newKeywords);
      if (errors.keywords && newKeywords.length > 0) {
        setErrors(prev => ({ ...prev, keywords: '' }));
      }
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newFiles: File[] = [];
      const newPreviews: string[] = [];

      files.forEach(file => {
        if (imageFiles.length + newFiles.length < 5) { // Limit to 5 images
          newFiles.push(file);
          newPreviews.push(URL.createObjectURL(file));
        } else {
          alert('이미지는 최대 5개까지 첨부할 수 있습니다.');
          return;
        }
      });

      setImageFiles(prev => [...prev, ...newFiles]);
      setImagePreviews(prev => [...prev, ...newPreviews]);
      e.target.value = ''; // Clear the input so the same file can be selected again
    }
  };

  const handleRemoveImage = (index: number) => {
    URL.revokeObjectURL(imagePreviews[index]); // Revoke the object URL
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  // Clean up object URLs when component unmounts or imagePreviews change
  useEffect(() => {
    return () => {
      imagePreviews.forEach(URL.revokeObjectURL);
    };
  }, [imagePreviews]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit}>
          {/* 헤더 */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-foreground">리뷰 작성</h3>
            <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-accent">
              <X className="w-6 h-6 text-muted" />
            </button>
          </div>

          {/* 파트너 선택 */}
          <div className="mb-4">
            <label htmlFor="partner" className="block text-sm font-medium text-foreground mb-2">
              파트너 선택
            </label>
            <select
              id="partner"
              value={partnerId}
              onChange={handlePartnerChange}
              disabled={isLoadingPartners || !!initialPartnerId} // 초기값이 있으면 비활성화
              className={`w-full px-4 py-2 bg-background border rounded-lg appearance-none ${errors.partnerId ? 'border-red-500' : 'border-border/30'} ${initialPartnerId ? 'opacity-75 cursor-not-allowed' : ''}`}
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
            {errors.partnerId && <p className="text-red-500 text-xs mt-1">{errors.partnerId}</p>}
            {initialPartnerId && initialPartnerName && (
              <p className="text-xs text-muted-foreground mt-1">
                * 완료된 이사 업체가 자동으로 선택되었습니다.
              </p>
            )}
          </div>

          {/* 별점 */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-foreground mb-2">별점</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-8 h-8 cursor-pointer transition-colors ${star <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-muted hover:text-yellow-400'
                    }`}
                  onClick={() => handleRatingChange(star)}
                />
              ))}
            </div>
            {errors.rating && <p className="text-red-500 text-xs mt-1">{errors.rating}</p>}
          </div>

          {/* 리뷰 내용 */}
          <div className="mb-4">
            <label htmlFor="comment" className="block text-sm font-medium text-foreground mb-2">
              리뷰 내용
            </label>
            <textarea
              id="comment"
              rows={5}
              value={comment}
              onChange={handleCommentChange}
              placeholder="솔직한 리뷰를 남겨주세요."
              className={`w-full px-4 py-2 bg-background border rounded-lg resize-none ${errors.comment ? 'border-red-500' : 'border-border/30'}`}
            />
            {errors.comment && <p className="text-red-500 text-xs mt-1">{errors.comment}</p>}
          </div>

          {/* 지역 입력 */}
          <div className="mb-4">
            <label htmlFor="region" className="block text-sm font-medium text-foreground mb-2">
              지역 (선택)
            </label>
            <input
              id="region"
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              placeholder="예: 서울 강남구"
              className="w-full px-4 py-2 bg-background border border-border/30 rounded-lg"
            />
          </div>

          {/* 이사 종류 선택 */}
          <div className="mb-4">
            <label htmlFor="serviceType" className="block text-sm font-medium text-foreground mb-2">
              이사 종류 (선택)
            </label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="w-full px-4 py-2 bg-background border border-border/30 rounded-lg appearance-none"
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
              키워드 선택 (최소 1개, 최대 3개)
            </label>
            <div className="flex flex-wrap gap-2">
              {availableKeywords.map((keyword) => (
                <button
                  key={keyword}
                  type="button"
                  onClick={() => handleKeywordToggle(keyword)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${selectedKeywords.includes(keyword)
                    ? 'bg-primary text-white'
                    : 'bg-accent text-foreground hover:bg-primary/20'
                    } ${selectedKeywords.length >= 3 && !selectedKeywords.includes(keyword) ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {keyword}
                </button>
              ))}
            </div>
            {errors.keywords && <p className="text-red-500 text-xs mt-1">{errors.keywords}</p>}
          </div>

          {/* 이미지 업로드 */}
          <div className="mb-6">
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
                <div key={index} className="relative w-24 h-24 rounded-lg overflow-hidden border border-border/30">
                  <img src={preview} alt={`미리보기 ${index + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 text-xs hover:bg-black/70"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {imageFiles.length < 5 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-24 h-24 flex items-center justify-center border-2 border-dashed border-border/30 rounded-lg text-muted hover:bg-accent transition-colors"
                >
                  <ImageIcon className="w-8 h-8" />
                </button>
              )}
            </div>
          </div>

          {/* 제출 버튼 */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!partnerId || rating === 0 || comment.trim().length < 10 || selectedKeywords.length === 0 || isUploading}
            >
              {isUploading ? '업로드 중...' : '리뷰 등록'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

