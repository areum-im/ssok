// src/app/resultList/components/QuotePagination.tsx
'use client';

import React from 'react';
import Link from 'next/link';

interface QuotePaginationProps {
  // [백엔드 연동] TODO: 현재 페이지, 총 페이지 수, 페이지 변경 핸들러 등을 props로 받아야 합니다.
  // currentPage: number;
  // totalPages: number;
  // onPageChange: (page: number) => void;
}

export default function QuotePagination({}: QuotePaginationProps) {
  // 현재는 목업 페이지네이션을 렌더링합니다.
  // [백엔드 연동] TODO: 페이지네이션 기능을 백엔드 API와 연동해야 합니다.
  return (
    <div className="flex items-center justify-center mt-12">
      <a className="flex size-10 items-center justify-center rounded-full hover:bg-primary/10" href="#">
        <svg fill="currentColor" height="18px" viewBox="0 0 256 256" width="18px" xmlns="http://www.w3.org/2000/svg">
          <path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"></path>
        </svg>
      </a>
      <a className="text-sm font-bold flex size-10 items-center justify-center text-white rounded-full bg-primary mx-1" href="#">1</a>
      <a className="text-sm font-normal flex size-10 items-center justify-center rounded-full hover:bg-primary/10 mx-1" href="#">2</a>
      <a className="text-sm font-normal flex size-10 items-center justify-center rounded-full hover:bg-primary/10 mx-1" href="#">3</a>
      <a className="text-sm font-normal flex size-10 items-center justify-center rounded-full hover:bg-primary/10 mx-1" href="#">4</a>
      <a className="text-sm font-normal flex size-10 items-center justify-center rounded-full hover:bg-primary/10 mx-1" href="#">5</a>
      <a className="flex size-10 items-center justify-center rounded-full hover:bg-primary/10" href="#">
        <svg fill="currentColor" height="18px" viewBox="0 0 256 256" width="18px" xmlns="http://www.w3.org/2000/svg">
          <path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"></path>
        </svg>
      </a>
    </div>
  );
}
