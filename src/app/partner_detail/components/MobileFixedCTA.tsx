// app/partner_detail/[id]/components/MobileFixedCTA.tsx
"use client";

import React from "react";
import { ArrowRight } from "lucide-react"; // Lucide Icons

export default function MobileFixedCTA() {
  const handleRequestQuote = () => {
    // TODO: 견적 요청 로직 구현
    alert("견적 요청 기능이 곧 제공됩니다!");
  };

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-xl border-t border-gray-700 p-4">
      <button
        onClick={handleRequestQuote}
        className="w-full bg-primary hover:bg-orange-600 text-white font-bold py-4 uppercase tracking-wider text-sm transition-colors flex items-center justify-center gap-2"
      >
        <span>견적 요청하기</span>
        <ArrowRight size={20} /> {/* Lucide 아이콘 사용 */}
      </button>
    </div>
  );
}
