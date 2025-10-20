// src/app/resultList/components/QuoteCard.tsx
'use client';

import React from 'react';

interface Quote {
  id: string;
  companyName: string;
  address: string;
  price: number;
  rating: number;
  reviews: number;
}

interface QuoteCardProps {
  quote: Quote;
  renderStars: (rating: number) => JSX.Element[];
}

export default function QuoteCard({ quote, renderStars }: QuoteCardProps) {
  return (
    <div className="bg-surface-light dark:bg-surface-dark rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold">{quote.companyName}</h3>
            <p className="text-sm text-subtle-light dark:text-subtle-dark">{quote.address}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-text-light dark:text-text-dark">${quote.price.toLocaleString()}</p>
            <p className="text-xs text-subtle-light dark:text-subtle-dark">Est. Price</p>
          </div>
        </div>
        <div className="flex items-center gap-1 mb-6">
          {/* [커스텀 CSS] TODO: .rating-star 클래스는 globals.css 또는 Tailwind config에 정의되어야 합니다. */}
          {/* [테마 변경] TODO: primary 색상을 ssok-silver로 변경해야 합니다. */}
          {renderStars(quote.rating)}
          <span className="text-sm text-subtle-light dark:text-subtle-dark ml-2">({quote.reviews} reviews)</span>
        </div>
        {/* [백엔드 연동] TODO: View Contact 버튼 클릭 시 백엔드 API 호출 및 연락처 정보 표시 로직 구현 */}
        <button className="w-full bg-primary text-white font-bold py-3 rounded-lg hover:bg-opacity-90 transition-colors">View Contact</button>
      </div>
    </div>
  );
}
