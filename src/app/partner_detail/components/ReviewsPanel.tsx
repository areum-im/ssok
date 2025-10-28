// app/partner_detail/[id]/components/ReviewsPanel.tsx
"use client";

import React, { useState } from "react";
import { User, CheckCircle, Star } from "lucide-react"; // Lucide Icons
// 타입 import
import { Review } from "@/types/partner";

interface ReviewsPanelProps {
  reviews: Review[];
}

export default function ReviewsPanel({ reviews }: ReviewsPanelProps) {
  const [showAll, setShowAll] = useState(false);
  const displayedReviews = showAll ? reviews : reviews.slice(0, 3);
  const primaryColorVar = "currentColor"; // Lucide Star 아이콘을 채우기 위한 설정

  return (
    <div className="space-y-4">
      {displayedReviews.map((review) => (
        <div
          key={review.id}
          className="bg-gray-900 border border-gray-700/50 p-6"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center w-12 h-12 border border-primary/30 bg-primary/10">
                <User className="text-primary w-6 h-6" />{" "}
                {/* Lucide 아이콘 사용 */}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <p className="text-white font-bold">{review.author}</p>
                  {review.verified && (
                    <span className="flex items-center gap-1 px-2 py-0.5 border border-green-400/30 bg-green-400/10">
                      <CheckCircle className="w-3 h-3 text-green-400 fill-green-400/30" />{" "}
                      {/* Lucide 아이콘 사용 */}
                      {/* font-mono 제거됨 */}
                      <span className="text-xs font-semibold text-green-400">
                        VERIFIED
                      </span>
                    </span>
                  )}
                </div>
                {/* font-mono 제거됨 */}
                <p className="text-xs text-gray-500">
                  {review.date} · {review.project}
                </p>
              </div>
            </div>
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  fill={i < review.rating ? primaryColorVar : "none"}
                  strokeWidth={i < review.rating ? 0 : 2}
                  className={`transition-colors ${
                    i < review.rating ? "text-primary" : "text-gray-700"
                  }`}
                />
              ))}
            </div>
          </div>
          <p className="leading-relaxed border-l-2 pl-4 text-gray-300 border-primary/50">
            {review.comment}
          </p>
        </div>
      ))}

      {reviews.length > 3 && (
        <button
          onClick={() => setShowAll(!showAll)}
          // font-mono 제거됨
          className="w-full py-3 text-sm uppercase tracking-wider transition-all bg-gray-900 border text-primary border-gray-700/50 font-semibold hover:border-primary/40 hover:bg-primary/5"
        >
          {showAll ? "접기" : `더 보기 (${reviews.length - 3}개 리뷰)`}
        </button>
      )}
    </div>
  );
}
