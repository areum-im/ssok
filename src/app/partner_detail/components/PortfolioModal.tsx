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
  const [currentPortfolioIndex, setCurrentPortfolioIndex] = useState(initialIndex);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // 모달이 열릴 때 초기 인덱스 설정
  useEffect(() => {
    if (isOpen) {
      setCurrentPortfolioIndex(initialIndex);
      setCurrentImageIndex(0); // 이미지도 첫 번째로 리셋
    }
  }, [isOpen, initialIndex]);

  // 포트폴리오가 변경될 때 이미지 인덱스 리셋
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [currentPortfolioIndex]);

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
        handlePrevImage();
      } else if (e.key === 'ArrowRight') {
        handleNextImage();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleArrow);
    }

    return () => {
      window.removeEventListener('keydown', handleArrow);
    };
  }, [isOpen, currentPortfolioIndex, currentImageIndex]);

  const currentPortfolio = portfolios[currentPortfolioIndex];
  const currentImages = currentPortfolio?.imageUrls || [];

  // 이미지 슬라이드 핸들러
  const handleNextImage = () => {
    if (currentImages.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % currentImages.length);
    }
  };

  const handlePrevImage = () => {
    if (currentImages.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + currentImages.length) % currentImages.length);
    }
  };

  // 포트폴리오 슬라이드 핸들러
  const handleNextPortfolio = () => {
    setCurrentPortfolioIndex((prev) => (prev + 1) % portfolios.length);
  };

  const handlePrevPortfolio = () => {
    setCurrentPortfolioIndex((prev) => (prev - 1 + portfolios.length) % portfolios.length);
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
      handleNextImage();
    } else if (isRightSwipe) {
      handlePrevImage();
    }
  };

  if (!isOpen) return null;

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
            {currentImages.length > 0 && (
              <img
                key={`${currentPortfolioIndex}-${currentImageIndex}`}
                src={currentImages[currentImageIndex]}
                alt={`${currentPortfolio.title} - ${currentImageIndex + 1}`}
                className="max-w-full max-h-full object-contain rounded-lg transition-opacity duration-300"
              />
            )}
          </div>

          {/* 이전 버튼 (이미지 슬라이드) */}
          {currentImages.length > 1 && (
            <button
              onClick={handlePrevImage}
              className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 p-2 md:p-3 bg-white/20 hover:bg-white/30 rounded-full transition-colors backdrop-blur-sm z-10"
              aria-label="이전 이미지"
            >
              <ChevronLeft className="w-6 h-6 md:w-8 md:h-8 text-white" />
            </button>
          )}

          {/* 다음 버튼 (이미지 슬라이드) */}
          {currentImages.length > 1 && (
            <button
              onClick={handleNextImage}
              className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 p-2 md:p-3 bg-white/20 hover:bg-white/30 rounded-full transition-colors backdrop-blur-sm z-10"
              aria-label="다음 이미지"
            >
              <ChevronRight className="w-6 h-6 md:w-8 md:h-8 text-white" />
            </button>
          )}
        </div>

        {/* 이미지 인디케이터 (현재 포트폴리오 내의 이미지들) */}
        {currentImages.length > 1 && (
          <div className="mt-4 flex justify-center items-center gap-2">
            <span className="text-white text-sm">
              이미지 {currentImageIndex + 1} / {currentImages.length}
            </span>
            <div className="flex gap-1 ml-2">
              {currentImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all ${index === currentImageIndex
                      ? 'bg-white w-8'
                      : 'bg-white/40 hover:bg-white/60'
                    }`}
                  aria-label={`${index + 1}번째 이미지로 이동`}
                />
              ))}
            </div>
          </div>
        )}

        {/* 포트폴리오 인디케이터 (여러 포트폴리오가 있을 때) */}
        {portfolios.length > 1 && (
          <div className="mt-4 flex justify-center items-center gap-2">
            <button
              onClick={handlePrevPortfolio}
              className="p-1 hover:bg-white/10 rounded transition-colors"
              aria-label="이전 포트폴리오"
            >
              <ChevronLeft className="w-4 h-4 text-white" />
            </button>
            <span className="text-white text-sm">
              포트폴리오 {currentPortfolioIndex + 1} / {portfolios.length}
            </span>
            <button
              onClick={handleNextPortfolio}
              className="p-1 hover:bg-white/10 rounded transition-colors"
              aria-label="다음 포트폴리오"
            >
              <ChevronRight className="w-4 h-4 text-white" />
            </button>
          </div>
        )}

        {/* 썸네일 그리드 (데스크탑 전용 - 현재 포트폴리오의 이미지들) */}
        {currentImages.length > 1 && (
          <div className="hidden md:flex mt-4 gap-2 overflow-x-auto pb-2">
            {currentImages.map((imageUrl, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${index === currentImageIndex
                    ? 'border-white scale-105'
                    : 'border-white/30 hover:border-white/60 opacity-60 hover:opacity-100'
                  }`}
              >
                <img
                  src={imageUrl}
                  alt={`${currentPortfolio.title} 썸네일 ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* 포트폴리오 썸네일 그리드 (여러 포트폴리오가 있을 때) */}
        {portfolios.length > 1 && (
          <div className="mt-4 pt-4 border-t border-white/20">
            <p className="text-white text-xs text-center mb-2 opacity-70">다른 포트폴리오</p>
            <div className="flex gap-2 overflow-x-auto pb-2 justify-center">
              {portfolios.map((portfolio, index) => (
                <button
                  key={portfolio.id}
                  onClick={() => setCurrentPortfolioIndex(index)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${index === currentPortfolioIndex
                      ? 'border-blue-400 scale-105'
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
          </div>
        )}
      </div>
    </div>
  );
}
