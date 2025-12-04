'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  variant?: 'simple' | 'detailed';
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  variant = 'simple',
}: PaginationProps) {
  if (totalPages <= 1) return null;

  // 간단한 버전 (모달용) - < 1/3 >
  if (variant === 'simple') {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className={`w-10 h-10 rounded-xl bg-[#F8FAFC] hover:bg-[#E2E8F0] flex items-center justify-center transition-colors ${
            currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <ChevronLeft className="w-5 h-5 text-[#64748B]" />
        </button>
        <span className="mx-2 text-[#64748B] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          {currentPage} / {totalPages}
        </span>
        <button
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className={`w-10 h-10 rounded-xl bg-[#F8FAFC] hover:bg-[#E2E8F0] flex items-center justify-center transition-colors ${
            currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <ChevronRight className="w-5 h-5 text-[#64748B]" />
        </button>
      </div>
    );
  }

  // 상세 버전 (페이지용) - < 1 2 3 4 >
  const getPageNumbers = () => {
    const pages: number[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      // 총 페이지가 5개 이하면 모두 표시
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // 총 페이지가 5개 초과일 때
      if (currentPage <= 3) {
        // 현재 페이지가 앞쪽에 있을 때
        pages.push(1, 2, 3, 4, 5);
      } else if (currentPage >= totalPages - 2) {
        // 현재 페이지가 뒤쪽에 있을 때
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // 현재 페이지가 중간에 있을 때
        for (let i = currentPage - 2; i <= currentPage + 2; i++) {
          pages.push(i);
        }
      }
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="flex items-center gap-2">
      {/* 이전 버튼 */}
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
          currentPage === 1
            ? 'bg-[#F8FAFC] text-[#94A3B8] cursor-not-allowed'
            : 'bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]'
        }`}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {/* 페이지 번호들 */}
      {pageNumbers.map((pageNum) => (
        <button
          key={pageNum}
          onClick={() => onPageChange(pageNum)}
          className={`w-10 h-10 rounded-xl transition-all ${
            currentPage === pageNum
              ? 'bg-[#6366F1] text-white shadow-lg'
              : 'bg-white text-[#64748B] hover:bg-[#F8FAFC] border border-[#E2E8F0]'
          }`}
          style={{ fontFamily: 'GmarketSans, sans-serif' }}
        >
          {pageNum}
        </button>
      ))}

      {/* 다음 버튼 */}
      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
          currentPage === totalPages
            ? 'bg-[#F8FAFC] text-[#94A3B8] cursor-not-allowed'
            : 'bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]'
        }`}
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
