'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { PortfolioSummaryResponse } from '@/types';

interface PortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
  portfolios: PortfolioSummaryResponse[];
  initialIndex?: number;
}

export default function PortfolioModal({
  isOpen,
  onClose,
  portfolios,
  initialIndex = 0,
}: PortfolioModalProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // 모달이 열릴 때 초기 인덱스 설정
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex);
    }
  }, [isOpen, initialIndex]);

  // ESC 키로 모달 닫기
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      // 모달 열릴 때 스크롤 방지
      document.body.style.overflow = 'hidden';
    }

    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // 좌우 화살표 키 네비게이션
  useEffect(() => {
    const handleArrow = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleArrow);
    }

    return () => {
      window.removeEventListener('keydown', handleArrow);
    };
  }, [isOpen, currentIndex]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % portfolios.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + portfolios.length) % portfolios.length);
  };

  // 터치 이벤트 핸들러 (모바일 스와이프)
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      handleNext();
    } else if (isRightSwipe) {
      handlePrev();
    }
  };

  if (!isOpen) return null;

  const currentPortfolio = portfolios[currentIndex];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* 모달 컨텐츠 */}
      <div
        className="relative w-full max-w-5xl h-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex justify-between items-center mb-4 text-white">
          <div className="flex-1">
            <h3 className="text-xl font-bold">{currentPortfolio.title}</h3>
            <p className="text-sm text-gray-300">{currentPortfolio.description}</p>
          </div>
          <button
            onClick={onClose}
            className="ml-4 p-2 hover:bg-white/10 rounded-full transition-colors"
            aria-label="닫기"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 이미지 컨테이너 */}
        <div className="relative flex-1 flex items-center justify-center min-h-0">
          {/* 이미지 래퍼 (터치 이벤트용) */}
          <div
            className="relative w-full h-full flex items-center justify-center px-16 md:px-20"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            {/* 메인 이미지 */}
            {currentPortfolio.imageUrls && currentPortfolio.imageUrls.length > 0 && (
              <img
                src={currentPortfolio.imageUrls[0]}
                alt={currentPortfolio.title}
                className="max-w-full max-h-full object-contain rounded-lg"
              />
            )}
          </div>

          {/* 이전 버튼 (이미지 위에 오버레이) */}
          {portfolios.length > 1 && (
            <button
              onClick={handlePrev}
              className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 p-2 md:p-3 bg-white/20 hover:bg-white/30 rounded-full transition-colors backdrop-blur-sm z-10"
              aria-label="이전 이미지"
            >
              <ChevronLeft className="w-6 h-6 md:w-8 md:h-8 text-white" />
            </button>
          )}

          {/* 다음 버튼 (이미지 위에 오버레이) */}
          {portfolios.length > 1 && (
            <button
              onClick={handleNext}
              className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 p-2 md:p-3 bg-white/20 hover:bg-white/30 rounded-full transition-colors backdrop-blur-sm z-10"
              aria-label="다음 이미지"
            >
              <ChevronRight className="w-6 h-6 md:w-8 md:h-8 text-white" />
            </button>
          )}
        </div>

        {/* 하단 인디케이터 */}
        {portfolios.length > 1 && (
          <div className="mt-4 flex justify-center items-center gap-2">
            <span className="text-white text-sm">
              {currentIndex + 1} / {portfolios.length}
            </span>
            <div className="flex gap-1 ml-2">
              {portfolios.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentIndex
                      ? 'bg-white w-8'
                      : 'bg-white/40 hover:bg-white/60'
                  }`}
                  aria-label={`${index + 1}번째 포트폴리오로 이동`}
                />
              ))}
            </div>
          </div>
        )}

        {/* 썸네일 그리드 (데스크탑 전용) */}
        {portfolios.length > 1 && (
          <div className="hidden md:flex mt-4 gap-2 overflow-x-auto pb-2">
            {portfolios.map((portfolio, index) => (
              <button
                key={portfolio.id}
                onClick={() => setCurrentIndex(index)}
                className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                  index === currentIndex
                    ? 'border-white scale-105'
                    : 'border-white/30 hover:border-white/60 opacity-60 hover:opacity-100'
                }`}
              >
                {portfolio.imageUrls && portfolio.imageUrls.length > 0 && (
                  <img
                    src={portfolio.imageUrls[0]}
                    alt={portfolio.title}
                    className="w-full h-full object-cover"
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
