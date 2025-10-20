// src/app/partner/page.tsx
'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import PartnerProfile from './components/PartnerProfile';
import PartnerPortfolio from './components/PartnerPortfolio';

// [백엔드 연동] TODO: 이 파트너 상세 정보는 백엔드 API를 호출하여 가져와야 합니다.
// 1. 컴포넌트 마운트 시 (useEffect 사용) 백엔드 API (예: GET /api/partners/{partnerId})를 호출합니다.
// 2. 응답으로 받은 실제 파트너 데이터(이름, 평점, 리뷰 수, 설명, 프로필 이미지 URL, 포트폴리오 이미지 URL 목록 등)로
//    현재의 목업 데이터를 대체하고, 컴포넌트의 상태를 업데이트해야 합니다.
// 3. 인증이 필요한 API라면, JWT 토큰을 HTTP 헤더에 포함하여 전송해야 합니다.
const partnerData = {
  name: "Swift Movers",
  rating: 4.8,
  reviews: 120,
  description: "Swift Movers is a full-service moving company that provides local and long-distance moving services. We are committed to providing our customers with a stress-free moving experience.",
  profileImageUrl: "/images/journey/go.png",
  portfolioImages: [
    "/images/journey/go.png",
    "/images/journey/go.png",
    "/images/journey/go.png",
  ],
};

export default function PartnerPage() {
  return (
    <main className="container mx-auto flex-grow px-6 py-12">
      <div className="mx-auto max-w-4xl">
        <PartnerProfile
          name={partnerData.name}
          rating={partnerData.rating}
          reviews={partnerData.reviews}
          description={partnerData.description}
          profileImageUrl={partnerData.profileImageUrl}
        />
        
        <div className="space-y-10">
          <PartnerPortfolio portfolioImages={partnerData.portfolioImages} />
          <div className="flex justify-center pt-6">
            {/* [커스텀 CSS] TODO: clippath-panel 클래스는 globals.css 또는 Tailwind config에 정의되어야 합니다. */}
            {/* [테마 변경] TODO: bg-primary 색상을 ssok-silver로 변경해야 합니다. */}
            <button className="clippath-panel w-full max-w-xs bg-primary px-8 py-3 text-lg font-bold text-white transition-transform hover:scale-105">
              Decide on This Partner
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}