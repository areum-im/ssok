// src/app/review/components/ReviewCard.tsx
'use client';

import React from 'react';

interface Review {
  id: string;
  author: string;
  date: string;
  rating: number;
  content: string;
  profileImageUrl: string;
}

interface ReviewCardProps {
  review: Review;
  renderStars: (rating: number) => JSX.Element[];
}

export default function ReviewCard({ review, renderStars }: ReviewCardProps) {
  return (
    <div className="rounded-lg bg-surface-light p-6 shadow-sm dark:bg-surface-dark">
      <div className="mb-4 flex items-center gap-4">
        <div className="h-12 w-12 rounded-full bg-cover bg-center"
          style={{ backgroundImage: `url("${review.profileImageUrl}")` }}></div>
        <div>
          <p className="font-bold text-text-light dark:text-text-dark">{review.author}</p>
          <p className="text-sm text-subtle-light dark:text-subtle-dark">{review.date}</p>
        </div>
      </div>
      <div className="mb-3 flex items-center">
        {/* [테마 변경] TODO: text-primary 색상을 ssok-silver로 변경해야 합니다. */}
        <div className="flex text-primary">
          {renderStars(review.rating)}
        </div>
      </div>
      <p className="leading-relaxed text-text-light dark:text-text-dark">{review.content}</p>
    </div>
  );
}
