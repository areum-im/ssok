// src/app/review/components/ReviewPagination.tsx
'use client';

import React from 'react';
import Link from 'next/link';

interface ReviewPaginationProps {
  // [백엔드 연동] TODO: 현재 페이지, 총 페이지 수, 페이지 변경 핸들러 등을 props로 받아야 합니다.
  // currentPage: number;
  // totalPages: number;
  // onPageChange: (page: number) => void;
}

export default function ReviewPagination({}: ReviewPaginationProps) {
  // 현재는 목업 페이지네이션을 렌더링합니다.
  // [백엔드 연동] TODO: 페이지네이션 기능을 백엔드 API와 연동해야 합니다.
  return (
    <div className="mt-8 flex items-center justify-center space-x-1">
      <a className="flex h-10 w-10 items-center justify-center rounded-full text-subtle-light transition-colors hover:bg-surface-light dark:text-subtle-dark dark:hover:bg-surface-dark" href="#">
        <svg fill="currentColor" height="18" viewBox="0 0 256 256" width="18" xmlns="http://www.w3.org/2000/svg"><path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"></path></svg>
      </a>
      <a className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-white" href="#">1</a>
      <a className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium text-subtle-light transition-colors hover:bg-surface-light dark:text-subtle-dark dark:hover:bg-surface-dark" href="#">2</a>
      <a className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium text-subtle-light transition-colors hover:bg-surface-light dark:text-subtle-dark dark:hover:bg-surface-dark" href="#">3</a>
      <a className="flex h-10 w-10 items-center justify-center rounded-full text-subtle-light transition-colors hover:bg-surface-light dark:text-subtle-dark dark:hover:bg-surface-dark" href="#">
        <svg fill="currentColor" height="18" viewBox="0 0 256 256" width="18" xmlns="http://www.w3.org/2000/svg"><path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"></path></svg>
      </a>
    </div>
  );
}
