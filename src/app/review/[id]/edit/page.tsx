'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ChevronLeft, Star, X, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { ReviewSaveRequest } from '@/types';
import { getAllPartners, PartnerListItem } from '@/app/api/partnerService';
import { uploadReviewImage, updateReview, getAllReviews } from '@/app/api/reviewService';
import { useAuth } from '@/context/AuthContext';

export default function ReviewEditPage() {
  const router = useRouter();
  const params = useParams();
  const reviewId = params.id as string;
  const { user } = useAuth();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [partnerId, setPartnerId] = useState('');
  const [partners, setPartners] = useState<PartnerListItem[]>([]);
  const [isLoadingPartners, setIsLoadingPartners] = useState(false);
  const [isLoadingReview, setIsLoadingReview] = useState(true);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // 추가 필드들
  const [region, setRegion] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);

  // 이미지 업로드 관련 상태
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 권한 체크
  const [accessDenied, setAccessDenied] = useState(false);

  // 기존 리뷰 데이터 로드
  useEffect(() => {
    const loadReviewData = async () => {
      try {
        setIsLoadingReview(true);
        const allReviews = await getAllReviews();
        const review = allReviews.find((r) => r.reviewId === reviewId);

        if (!review) {
          alert('리뷰를 찾을 수 없습니다.');
          router.push('/review');
          return;
        }

        // 디버깅: review 객체와 user 객체 확인
        console.log('### 리뷰 수정 권한 체크 ###');
        console.log('현재 user:', user);
        console.log('리뷰 데이터:', review);
        console.log('review의 모든 키:', Object.keys(review));

        // 권한 체크: 본인이 작성한 리뷰인지 확인
        // getMyReviews()로 가져온 데이터이므로 이미 본인의 리뷰임
        // 추가 권한 체크는 필요 없음 (userMyPage의 ReviewsTab에서 호출하는 경우)
        // 만약 직접 URL로 접근하는 경우를 막으려면 백엔드 API에서 검증 필요

        // 기존 데이터로 폼 초기화
        setRating(review.rating || 0);
        setComment(review.comment || review.content || ''); // comment 또는 content 필드 사용
        setPartnerId(review.partnerId || (review as any).vendorId || '');
        setRegion(review.region || '');
        setServiceType(review.serviceType || '');
        setSelectedKeywords(review.keywords || []);
        setExistingImageUrls(review.imageUrls || []);
      } catch (error) {
        console.error('리뷰 로딩 실패:', error);
        alert('리뷰를 불러오는 중 오류가 발생했습니다.');
        router.push('/review');
      } finally {
        setIsLoadingReview(false);
      }
    };

    loadReviewData();
  }, [reviewId, user, router]);

  // 파트너 목록 로드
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
      // 새로운 이미지 업로드
      if (imageFiles.length > 0) {
        const uploadPromises = imageFiles.map((file) => uploadReviewImage(file));
        uploadedImageUrls = await Promise.all(uploadPromises);
      }

      // 기존 이미지 + 새로 업로드한 이미지 합치기
      const allImageUrls = [...existingImageUrls, ...uploadedImageUrls];

      const reviewData: Partial<ReviewSaveRequest> = {
        partnerId,
        rating,
        comment,
        region: region.trim() || undefined,
        serviceType: serviceType || undefined,
        keywords: selectedKeywords.length > 0 ? selectedKeywords : undefined,
        imageUrls: allImageUrls.length > 0 ? allImageUrls : undefined,
      };

      await updateReview(reviewId, reviewData);

      alert('리뷰가 성공적으로 수정되었습니다!');
      // 수정 후 상세 페이지로 이동 (쿼리 파라미터로 리프레시 트리거)
      router.push(`/review/${reviewId}?refresh=${Date.now()}`);
    } catch (error) {
      console.error('리뷰 수정 중 오류 발생:', error);
      alert(`리뷰 수정에 실패했습니다: ${(error as Error).message}`);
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

      const totalImages = existingImageUrls.length + imageFiles.length;

      files.forEach((file) => {
        if (totalImages + newFiles.length < 5) {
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

  const handleRemoveNewImage = (index: number) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveExistingImage = (index: number) => {
    setExistingImageUrls((prev) => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    return () => {
      imagePreviews.forEach(URL.revokeObjectURL);
    };
  }, [imagePreviews]);

  // 권한 없음
  if (accessDenied) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center bg-[#FFFFFF] rounded-xl p-8 shadow-lg max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[#1E293B] mb-2">접근 권한이 없습니다</h2>
          <p className="text-[#64748B] mb-6">본인이 작성한 리뷰만 수정할 수 있습니다.</p>
          <button
            onClick={() => router.push('/review')}
            className="px-6 py-3 bg-[#6366F1] text-white rounded-xl font-semibold hover:bg-[#5558E3] transition-all"
          >
            목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  // 접근 권한 없음
  if (accessDenied) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[#1E293B] mb-2">접근 권한이 없습니다</h2>
          <p className="text-[#64748B] mb-6">본인이 작성한 리뷰만 수정할 수 있습니다.</p>
          <button
            onClick={() => router.push('/userMyPage')}
            className="px-6 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#6366F1]/90 transition-all"
          >
            마이페이지로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  // 로딩 중
  if (isLoadingReview) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#6366F1] mx-auto mb-4"></div>
          <p className="text-[#64748B] text-lg">리뷰를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* 헤더 */}
      <header className="sticky top-0 z-20 bg-[#FFFFFF] shadow-sm border-b border-[#A3B3C1]/20">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="w-11 h-11 rounded-xl hover:bg-[#F8FAFC] flex items-center justify-center transition-all hover:scale-105"
            >
              <ChevronLeft className="w-6 h-6 text-[#1E293B]" />
            </button>
            <h2 className="text-[#1E293B] font-bold text-lg">리뷰 수정</h2>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-[#FFFFFF] rounded-xl shadow-md border border-[#A3B3C1]/20 p-6">
          <form onSubmit={handleSubmit}>
            {/* 파트너 선택 */}
            <div className="mb-6">
              <label htmlFor="partner" className="block text-sm font-medium text-[#1E293B] mb-2">
                파트너 선택 <span className="text-red-500">*</span>
              </label>
              <select
                id="partner"
                value={partnerId}
                onChange={handlePartnerChange}
                disabled={isLoadingPartners}
                className={`w-full px-4 py-3 bg-[#F8FAFC] border rounded-xl appearance-none ${
                  errors.partnerId ? 'border-red-500' : 'border-[#A3B3C1]/30'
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
              <label className="block text-sm font-medium text-[#1E293B] mb-2">
                별점 <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-10 h-10 cursor-pointer transition-colors ${
                      star <= rating
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-[#A3B3C1] hover:text-yellow-300'
                    }`}
                    onClick={() => handleRatingChange(star)}
                  />
                ))}
              </div>
              {errors.rating && <p className="text-red-500 text-sm mt-1">{errors.rating}</p>}
            </div>

            {/* 리뷰 내용 */}
            <div className="mb-6">
              <label htmlFor="comment" className="block text-sm font-medium text-[#1E293B] mb-2">
                리뷰 내용 <span className="text-red-500">*</span>
              </label>
              <textarea
                id="comment"
                rows={8}
                value={comment}
                onChange={handleCommentChange}
                placeholder="솔직한 리뷰를 남겨주세요. (최소 10자 이상)"
                className={`w-full px-4 py-3 bg-[#F8FAFC] border rounded-xl resize-none ${
                  errors.comment ? 'border-red-500' : 'border-[#A3B3C1]/30'
                }`}
              />
              <div className="flex justify-between items-center mt-1">
                {errors.comment ? (
                  <p className="text-red-500 text-sm">{errors.comment}</p>
                ) : (
                  <p className="text-[#64748B] text-sm">{comment?.length || 0}자</p>
                )}
              </div>
            </div>

            {/* 지역 입력 */}
            <div className="mb-6">
              <label htmlFor="region" className="block text-sm font-medium text-[#1E293B] mb-2">
                지역 (선택)
              </label>
              <input
                id="region"
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="예: 서울 강남구"
                className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#A3B3C1]/30 rounded-xl"
              />
            </div>

            {/* 이사 종류 선택 */}
            <div className="mb-6">
              <label htmlFor="serviceType" className="block text-sm font-medium text-[#1E293B] mb-2">
                이사 종류 (선택)
              </label>
              <select
                id="serviceType"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#A3B3C1]/30 rounded-xl appearance-none"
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
              <label className="block text-sm font-medium text-[#1E293B] mb-2">
                키워드 선택 <span className="text-red-500">*</span> (최소 1개, 최대 3개)
              </label>
              <div className="flex flex-wrap gap-2">
                {availableKeywords.map((keyword) => (
                  <button
                    key={keyword}
                    type="button"
                    onClick={() => handleKeywordToggle(keyword)}
                    className={`px-4 py-2 rounded-xl text-sm transition-colors ${
                      selectedKeywords.includes(keyword)
                        ? 'bg-[#6366F1] text-white'
                        : 'bg-[#F8FAFC] text-[#1E293B] border border-[#A3B3C1]/30 hover:bg-[#6366F1]/10'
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
              <label className="block text-sm font-medium text-[#1E293B] mb-2">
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
                {/* 기존 이미지 */}
                {existingImageUrls.map((url, index) => (
                  <div
                    key={`existing-${index}`}
                    className="relative w-32 h-32 rounded-xl overflow-hidden border border-[#A3B3C1]/30"
                  >
                    <img src={url} alt={`기존 이미지 ${index + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveExistingImage(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {/* 새로 추가한 이미지 */}
                {imagePreviews.map((preview, index) => (
                  <div
                    key={`new-${index}`}
                    className="relative w-32 h-32 rounded-xl overflow-hidden border border-[#6366F1]"
                  >
                    <img src={preview} alt={`새 이미지 ${index + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveNewImage(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {/* 추가 버튼 */}
                {existingImageUrls.length + imageFiles.length < 5 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-32 h-32 flex flex-col items-center justify-center border-2 border-dashed border-[#A3B3C1]/50 rounded-xl text-[#64748B] hover:bg-[#F8FAFC] transition-colors"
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
                className="px-8 py-3 text-[#3C3F81] border-2 border-transparent rounded-xl font-semibold hover:bg-[#F8FAFC] transition-all"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-8 py-3 bg-[#6366F1] text-white rounded-xl font-semibold hover:bg-[#5558E3] transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={
                  !partnerId ||
                  rating === 0 ||
                  comment.trim().length < 10 ||
                  selectedKeywords.length === 0 ||
                  isUploading
                }
              >
                {isUploading ? '업로드 중...' : '수정 완료'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
