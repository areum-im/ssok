// src/app/partner/components/PartnerPortfolio.tsx
'use client';

import React from 'react';
import Image from 'next/image';

interface PartnerPortfolioProps {
  portfolioImages: string[];
}

export default function PartnerPortfolio({ portfolioImages }: PartnerPortfolioProps) {
  return (
    <section>
      {/* [테마 변경] TODO: border-primary/50 색상을 ssok-silver/50으로 변경해야 합니다. */}
      <h2 className="mb-4 border-b-2 border-primary/50 pb-2 text-2xl font-bold">Portfolio</h2>
      {/* [커스텀 CSS] TODO: clippath-panel 클래스는 globals.css 또는 Tailwind config에 정의되어야 합니다. */}
      {/* [테마 변경] TODO: bg-surface-light/dark 색상을 프로젝트 테마에 맞게 조정해야 합니다. */}
      <div className="clippath-panel bg-surface-light dark:bg-surface-dark p-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* [백엔드 연동] TODO: 포트폴리오 이미지 목록을 백엔드 API 응답에서 받아와 렌더링해야 합니다. */}
          {/* 현재는 partnerData 객체의 portfolioImages 배열을 사용하고 있으며, 이는 백엔드에서 가져온 데이터로 대체될 것입니다. */}
          {portfolioImages.map((imageUrl, index) => (
            <div key={index} className="group relative overflow-hidden rounded-lg">
              {/* 현재는 style 속성으로 background-image를 사용하지만, Image 컴포넌트로 최적화 가능합니다. */}
              <div
                className="h-full w-full bg-cover bg-center aspect-video"
                style={{ backgroundImage: `url("${imageUrl}")` }}
              ></div>
              <div className="absolute inset-0 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100"></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
