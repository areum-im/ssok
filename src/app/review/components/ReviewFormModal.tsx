'use client';

import React, { useState, useEffect } from 'react';
import { X, Star, Image as ImageIcon } from 'lucide-react';
import { ReviewSaveRequest } from '@/types';
import { getAllPartners, PartnerListItem } from '@/app/api/reviewService';

interface ReviewFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reviewData: ReviewSaveRequest) => void;
}

export function ReviewFormModal({ isOpen, onClose, onSubmit }: ReviewFormModalProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [partnerId, setPartnerId] = useState('');
  const [partners, setPartners] = useState<PartnerListItem[]>([]);
  const [isLoadingPartners, setIsLoadingPartners] = useState(false);

  // ✅ 추가 필드들
  const [region, setRegion] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);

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
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerId) {
      alert('리뷰할 파트너를 선택해주세요.');
      return;
    }
    if (rating === 0) {
      alert('별점을 매겨주세요.');
      return;
    }
    if (!comment.trim()) {
      alert('리뷰 내용을 입력해주세요.');
      return;
    }

    onSubmit({
      partnerId,
      rating,
      comment,
      region: region.trim() || undefined,
      serviceType: serviceType || undefined,
      keywords: selectedKeywords.length > 0 ? selectedKeywords : undefined,
      // TODO: 이미지 업로드 기능 추가
    });

    // Reset form
    setRating(0);
    setComment('');
    setPartnerId('');
    setRegion('');
    setServiceType('');
    setSelectedKeywords([]);
  };

  const availableKeywords = [
    '친절함', '꼼꼼함', '전문성', '가성비',
    '빠른처리', '안전성', '시간엄수', '효율성',
    '책임감', '체계적'
  ];

  const serviceTypes = ['포장이사', '일반이사', '원룸이사', '사무실이사', '보관이사'];

  const toggleKeyword = (keyword: string) => {
    setSelectedKeywords(prev =>
      prev.includes(keyword)
        ? prev.filter(k => k !== keyword)
        : [...prev, keyword]
    );
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center"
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
              onChange={(e) => setPartnerId(e.target.value)}
              disabled={isLoadingPartners}
              className="w-full px-4 py-2 bg-background border border-border/30 rounded-lg appearance-none"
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
          </div>

          {/* 별점 */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-foreground mb-2">별점</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-8 h-8 cursor-pointer transition-colors ${
                    star <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-muted hover:text-yellow-400'
                  }`}
                  onClick={() => setRating(star)}
                />
              ))}
            </div>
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
              onChange={(e) => setComment(e.target.value)}
              placeholder="솔직한 리뷰를 남겨주세요."
              className="w-full px-4 py-2 bg-background border border-border/30 rounded-lg resize-none"
            />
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
              키워드 선택 (선택, 최대 3개)
            </label>
            <div className="flex flex-wrap gap-2">
              {availableKeywords.map((keyword) => (
                <button
                  key={keyword}
                  type="button"
                  onClick={() => selectedKeywords.length < 3 || selectedKeywords.includes(keyword) ? toggleKeyword(keyword) : null}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    selectedKeywords.includes(keyword)
                      ? 'bg-primary text-white'
                      : 'bg-accent text-foreground hover:bg-primary/20'
                  } ${selectedKeywords.length >= 3 && !selectedKeywords.includes(keyword) ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {keyword}
                </button>
              ))}
            </div>
          </div>
          
          {/* 이미지 업로드 (UI만) */}
          <div className="mb-6">
             <label className="block text-sm font-medium text-foreground mb-2">사진 첨부 (선택)</label>
             <div className="flex items-center justify-center w-full h-32 border-2 border-dashed border-border/30 rounded-lg hover:bg-accent transition-colors cursor-pointer">
                <div className="text-center text-muted">
                    <ImageIcon className="mx-auto h-8 w-8" />
                    <p className="mt-2 text-sm">클릭하여 이미지 선택</p>
                    <p className="text-xs mt-1">// TODO: 파일 선택 및 미리보기 기능 구현 필요</p>
                </div>
             </div>
          </div>

          {/* 제출 버튼 */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition-colors"
            >
              리뷰 등록
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
