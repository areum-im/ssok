// src/app/resultList/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import QuoteListHeader from './components/QuoteListHeader';
import QuoteCard from './components/QuoteCard';
import QuotePagination from './components/QuotePagination';

// [백엔드 연동] TODO: 견적 목록 페이지에 필요한 동적 데이터를 백엔드 API를 호출하여 가져와야 합니다.
// 1. 컴포넌트 마운트 시 (useEffect 사용) 백엔드 API (예: GET /api/quotes?sort=latest&filter=all)를 호출하여 견적 목록을 가져옵니다.
// 2. 응답으로 받은 실제 데이터(업체명, 주소, 제시 금액, 평점, 리뷰 수 등)로
//    현재의 목업 데이터를 대체하고, 컴포넌트의 상태를 업데이트해야 합니다.
// 3. 정렬 및 필터링 기능 구현 시, 해당 파라미터를 API 요청에 포함하여 백엔드에 전달해야 합니다.
// 4. 인증이 필요한 API라면, JWT 토큰을 HTTP 헤더에 포함하여 전송해야 합니다.
const mockQuotes = [
  {
    id: 'q1',
    companyName: 'Moving Company Alpha',
    address: '123 Elm Street, Anytown, USA',
    price: 1250,
    rating: 4,
    reviews: 124,
  },
  {
    id: 'q2',
    companyName: 'Moving Company Beta',
    address: '456 Oak Avenue, Anytown, USA',
    price: 980,
    rating: 5,
    reviews: 210,
  },
  {
    id: 'q3',
    companyName: 'Moving Company Gamma',
    address: '789 Pine Lane, Anytown, USA',
    price: 1500,
    rating: 3,
    reviews: 88,
  },
];

export default function ResultListPage() {
  const [quotes, setQuotes] = useState(mockQuotes);
  const [sortBy, setSortBy] = useState('latest'); // 'latest', 'price-asc', 'price-desc'
  const [filterBy, setFilterBy] = useState('all'); // 'all', 'top-rated', etc.

  useEffect(() => {
    // [백엔드 연동] TODO: 실제 백엔드 API를 호출하여 견적 목록 데이터를 가져와야 합니다.
    // 예: fetch(`/api/quotes?sortBy=${sortBy}&filterBy=${filterBy}`, { headers: { Authorization: `Bearer ${token}` } })
    // .then(res => res.json())
    // .then(data => setQuotes(data));

    // 현재는 목업 데이터를 사용합니다.
    console.log(`Fetching quotes with sortBy: ${sortBy}, filterBy: ${filterBy}`);
  }, [sortBy, filterBy]);

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <span key={i} className={`rating-star ${i < rating ? 'filled' : ''}`}>
          ★
        </span>
      );
    }
    return stars;
  };

  return (
    <main className="flex-1 px-4 sm:px-10 lg:px-20 xl:px-40 py-10">
      <div className="max-w-7xl mx-auto">
        <QuoteListHeader
          sortBy={sortBy}
          filterBy={filterBy}
          setSortBy={setSortBy}
          setFilterBy={setFilterBy}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {quotes.map((quote) => (
            <QuoteCard key={quote.id} quote={quote} renderStars={renderStars} />
          ))}
        </div>
        <QuotePagination />
      </div>
    </main>
  );
}