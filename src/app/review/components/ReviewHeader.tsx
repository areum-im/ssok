// src/app/review/components/ReviewHeader.tsx
'use client';

import React from 'react';

export default function ReviewHeader() {
  return (
    <div className="mb-8 text-center">
      <h2 className="text-3xl font-bold tracking-tighter text-text-light dark:text-text-dark sm:text-4xl md:text-5xl">Customer Reviews</h2>
      <p className="mt-3 text-lg text-subtle-light dark:text-subtle-dark">See what others are saying about our services.</p>
    </div>
  );
}
