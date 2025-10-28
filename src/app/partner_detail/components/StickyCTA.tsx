// app/partner_detail/[id]/components/StickyCTA.tsx
"use client";

import React, { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react"; // Lucide Icons
// 타입 import
import { Partner } from "@/types/partner";

interface StickyCTAProps {
  partner: Partner;
}

export default function StickyCTA({ partner }: StickyCTAProps) {
  const [isSticky, setIsSticky] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleRequestQuote = () => {
    // TODO: 견적 요청 로직 구현
    alert("견적 요청 기능이 곧 제공됩니다!");
  };

  return (
    <div
      className={`hidden lg:block fixed top-24 right-8 w-80 z-40 transition-all duration-300 ${
        isSticky ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      <div className="bg-gray-900 border-2 border-primary/30 p-6">
        <div className="mb-4">
          <h3 className="text-white font-bold text-lg mb-2">{partner.name}</h3>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-primary font-black">{partner.rating}</span>
            <span className="text-gray-400">
              ({partner.reviewCount.toLocaleString()})
            </span>
          </div>
        </div>

        <button
          onClick={handleRequestQuote}
          className="w-full bg-primary hover:bg-orange-600 text-white font-bold py-4 uppercase tracking-wider text-sm transition-colors flex items-center justify-center gap-2 group"
        >
          <span>견적 요청하기</span>
          <ArrowRight
            size={20}
            className="transition-transform group-hover:translate-x-1"
          />{" "}
          {/* Lucide 아이콘 사용 */}
        </button>

        <div className="mt-4 pt-4 border-t border-gray-700 space-y-2">
          <div className="flex items-center justify-between text-xs">
            {/* font-mono 제거됨 */}
            <span className="text-gray-400">평균 응답시간</span>
            <span className="text-primary font-bold">
              {partner.responseTime}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            {/* font-mono 제거됨 */}
            <span className="text-gray-400">완료 프로젝트</span>
            <span className="text-primary font-bold">
              {partner.completedProjects.toLocaleString()}건
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
