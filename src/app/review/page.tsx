// src/app/review/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import ReviewHeader from './components/ReviewHeader';
import ReviewSearchFilter from './components/ReviewSearchFilter';
import ReviewCard from './components/ReviewCard';
import ReviewPagination from './components/ReviewPagination';

// [백엔드 연동] TODO: 리뷰 페이지에 필요한 동적 데이터를 백엔드 API를 호출하여 가져와야 합니다.
// 1. 컴포넌트 마운트 시 (useEffect 사용) 백엔드 API (예: GET /api/reviews?search=keyword&filter=5stars)를 호출하여 리뷰 목록을 가져옵니다.
// 2. 응답으로 받은 실제 데이터(작성자, 날짜, 평점, 내용, 프로필 이미지 등)로
//    현재의 목업 데이터를 대체하고, 컴포넌트의 상태를 업데이트해야 합니다.
// 3. 검색 및 필터링 기능 구현 시, 해당 파라미터를 API 요청에 포함하여 백엔드에 전달해야 합니다.
// 4. 인증이 필요한 API라면, JWT 토큰을 HTTP 헤더에 포함하여 전송해야 합니다.
const mockReviews = [
  {
    id: 'r1',
    author: 'Sophia Carter',
    date: '2 months ago',
    rating: 5,
    content: 'I had a fantastic experience with this service. The 3D design of my new apartment was incredibly helpful in visualizing the space, and the moving quotes I received were competitive and transparent. The entire process was smooth and stress-free. Highly recommend!',
    profileImageUrl: '/images/journey/go.png',
  },
  {
    id: 'r2',
    author: 'Ethan Bennett',
    date: '3 months ago',
    rating: 4,
    content: 'The 3D design tool is intuitive and allowed me to experiment with different layouts. The moving quotes were useful, though I wish there were more options available in my area. Overall, a solid service that helped me plan my move effectively.',
    profileImageUrl: '/images/journey/go.png',
  },
  {
    id: 'r3',
    author: 'Olivia Hayes',
    date: '4 months ago',
    rating: 5,
    content: 'This service exceeded my expectations. The 3D design was detailed and accurate, and the moving quotes were a great starting point for my research. The customer support team was responsive and helpful throughout. I\'ll definitely use this again for future moves.',
    profileImageUrl: '/images/journey/go.png',
  }
];

export default function ReviewPage() {
  const [reviews, setReviews] = useState(mockReviews);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRating, setFilterRating] = useState<number | null>(null);

  useEffect(() => {
    // [백엔드 연동] TODO: 실제 백엔드 API를 호출하여 리뷰 목록 데이터를 가져와야 합니다.
    // 예: fetch(`/api/reviews?search=${searchTerm}&rating=${filterRating}`, { headers: { Authorization: `Bearer ${token}` } })
    // .then(res => res.json())
    // .then(data => setReviews(data));

    // 현재는 목업 데이터를 사용합니다.
    console.log(`Fetching reviews with search: ${searchTerm}, rating: ${filterRating}`);
  }, [searchTerm, filterRating]);

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <svg key={i} className={`h-5 w-5 ${i < rating ? 'text-primary' : 'text-subtle-light dark:text-subtle-dark'}`} fill="currentColor" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg"><path d="M234.5,114.38l-45.1,39.36,13.51,58.6a16,16,0,0,1-23.84,17.34l-51.11-31-51,31a16,16,0,0,1-23.84-17.34L66.61,153.8,21.5,114.38a16,16,0,0,1,9.11-28.06l59.46-5.15,23.21-55.36a15.95,15.95,0,0,1,29.44,0h0L166,81.17l59.44,5.15a16,16,0,0,1,9.11,28.06Z"></path></svg>
      );
    }
    return stars;
  };

  return (
    <main className="container mx-auto flex-grow px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <ReviewHeader />
        <ReviewSearchFilter
          searchTerm={searchTerm}
          filterRating={filterRating}
          setSearchTerm={setSearchTerm}
          setFilterRating={setFilterRating}
        />
        <div className="space-y-6">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} renderStars={renderStars} />
          ))}
        </div>
        <ReviewPagination />
      </div>
    </main>
  );
}