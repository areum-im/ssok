"use client";

import React from "react";
import { Star, MessageSquare } from "lucide-react";
import { useRouter } from "next/navigation"; // Next.js 라우터 import
import { Partner } from "@/types";

interface PartnerCardProps {
  partner: Partner;
  // onSelect prop이 제거되고, 라우팅을 내부에서 처리합니다.
}

export const PartnerCard: React.FC<PartnerCardProps> = ({ partner }) => {
  const router = useRouter();

  const handleClick = () => {
    // 파트너 ID를 사용하여 상세 페이지로 이동
    router.push(`/partner_detail/${partner.id}`);
  };

  return (
    <div
      onClick={handleClick} // 클릭 이벤트에 라우팅 함수 연결
      className="bg-gray-800/70 p-6 rounded-2xl border border-gray-700/50 shadow-lg transition-all duration-300 cursor-pointer
                 hover:bg-gray-700/70 hover:shadow-orange-500/20 hover:scale-[1.01] flex flex-col space-y-4"
    >
      <div className="flex items-center gap-4">
        <img
          src={
            partner.profileImageUrl ||
            `https://placehold.co/64x64/4b5563/ffffff?text=${partner.name[0]}`
          }
          alt={partner.name}
          className="w-16 h-16 object-cover rounded-full border-2 border-orange-500/50 flex-shrink-0"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = `https://placehold.co/64x64/4b5563/ffffff?text=${partner.name[0]}`;
          }}
        />
        <div>
          <h2 className="text-xl font-bold text-white leading-snug">
            {partner.name}
          </h2>
          <span className="text-sm font-medium text-gray-400 bg-gray-700 px-2 py-0.5 rounded-full mt-0.5 inline-block">
            {partner.category}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-gray-700 pt-3">
        <div className="flex items-center text-sm text-gray-400">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 mr-1" />
          <span className="text-lg font-bold text-orange-400 mr-1">
            {partner.rating.toFixed(1)}
          </span>
          점
        </div>
        <div className="flex items-center text-sm text-gray-400">
          <MessageSquare className="w-4 h-4 mr-1" />
          리뷰 {partner.reviewCount.toLocaleString()}개
        </div>
      </div>

      <p className="text-gray-400 text-sm line-clamp-2">
        {partner.description}
      </p>

      <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-700/50">
        {partner.services.slice(0, 3).map((service, index) => (
          <span
            key={index}
            className="text-xs bg-gray-700/50 text-orange-300 px-3 py-1 rounded-full border border-orange-500/30"
          >
            {service}
          </span>
        ))}
      </div>
    </div>
  );
};
