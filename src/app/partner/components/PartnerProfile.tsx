// src/app/partner/components/PartnerProfile.tsx
'use client';

import React from 'react';
import Image from 'next/image';

interface PartnerProfileProps {
  name: string;
  rating: number;
  reviews: number;
  description: string;
  profileImageUrl: string;
}

export default function PartnerProfile({
  name,
  rating,
  reviews,
  description,
  profileImageUrl,
}: PartnerProfileProps) {
  return (
    <div className="mb-12 flex flex-col items-start gap-6 md:flex-row md:items-center">
      {/* [백엔드 연동] TODO: 파트너의 실제 프로필 이미지 URL을 백엔드 API 응답에서 받아와야 합니다. */}
      {/* 현재는 partnerData 객체의 profileImageUrl을 사용하고 있으며, 이는 백엔드에서 가져온 데이터로 대체될 것입니다. */}
      {/* 현재는 style 속성으로 background-image를 사용하지만, Image 컴포넌트로 최적화 가능합니다. */}
      <div
        className="h-32 w-32 flex-shrink-0 rounded-lg bg-cover bg-center"
        style={{ backgroundImage: `url("${profileImageUrl}")` }}
      ></div>
      <div className="flex flex-col gap-2">
        {/* [백엔드 연동] TODO: 파트너의 실제 이름을 백엔드 API 응답에서 받아와 표시해야 합니다. */}
        <h1 className="text-4xl font-bold">{name}</h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-primary">
            {/* [테마 변경] TODO: primary 색상을 ssok-silver로 변경해야 합니다. */}
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
            </svg>
            {/* [백엔드 연동] TODO: 파트너의 실제 평점을 백엔드 API 응답에서 받아와 표시해야 합니다. */}
            <span className="font-bold">{rating}</span>
          </div>
          {/* [백엔드 연동] TODO: 파트너의 실제 리뷰 수를 백엔드 API 응답에서 받아와 표시해야 합니다. */}
          <span className="text-sm text-text-muted-light dark:text-text-muted-dark">({reviews} reviews)</span>
        </div>
        {/* [백엔드 연동] TODO: 파트너의 실제 설명을 백엔드 API 응답에서 받아와 표시해야 합니다. */}
        <p className="max-w-xl text-text-muted-light dark:text-text-muted-dark">
          {description}
        </p>
      </div>
    </div>
  );
}
