// app/partner_detail/[id]/components/HeroSection.tsx
"use client";

import React, { useState } from "react";
import { Zap, Star, Heart } from "lucide-react"; // Lucide Icons
import { addFavorite } from "@/app/api/favoriteService";
// 타입 import
import { Partner } from "@/types/partner";

interface HeroSectionProps {
  partner: Partner;
}

export default function HeroSection({ partner }: HeroSectionProps) {
  const [isAdding, setIsAdding] = useState(false);

  const handleAddFavorite = async () => {
    try {
      setIsAdding(true);
      await addFavorite(partner.id);
      alert('찜 목록에 추가되었습니다!');
    } catch (error) {
      console.error('찜 추가 실패:', error);
      alert('찜 추가에 실패했습니다.');
    } finally {
      setIsAdding(false);
    }
  };
  // Lucide Star 아이콘을 채우기 위한 Tailwind 커스텀 색상 변수 접근 (tailwind.config.js 설정 필요)
  const primaryColorVar = "currentColor"; // 기본값으로 'text-primary' 색상을 사용하도록 설정

  return (
    <div className="relative overflow-hidden bg-gray-900 border border-gray-700/50">
      {/* 배경 그리드 패턴 */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(#FF5722 1px, transparent 1px), linear-gradient(90deg, #FF5722 1px, transparent 1px)`,
            backgroundSize: "50px 50px",
          }}
        ></div>
      </div>

      <div className="relative px-8 py-10">
        <div className="flex flex-col items-start gap-8 lg:flex-row">
          {/* 프로필 이미지 */}
          <div className="flex-shrink-0">
            <div className="relative">
              <div className="relative w-40 h-40 overflow-hidden border-2 border-primary/30">
                <img
                  src={partner.profileImageUrl}
                  alt={partner.name}
                  className="object-cover w-full h-full"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 px-3 py-1 text-xs font-bold tracking-wider uppercase text-white bg-primary">
                {partner.category}
              </div>
            </div>
          </div>

          {/* 정보 */}
          <div className="flex-grow space-y-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-black tracking-tight text-white">
                  {partner.name}
                </h1>
                <div className="flex items-center gap-1 px-3 py-1 border border-primary/30 bg-primary/10">
                  <Zap size={16} className="text-primary" />{" "}
                  {/* Verified 아이콘 대체 */}
                  <span className="text-xs font-bold text-primary">
                    VERIFIED
                  </span>
                </div>
                {/* 찜하기 버튼 */}
                <button
                  onClick={handleAddFavorite}
                  disabled={isAdding}
                  className="flex items-center gap-2 px-4 py-2 border border-primary/30 bg-primary/10 hover:bg-primary/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="찜하기"
                >
                  <Heart size={16} className="text-primary" />
                  <span className="text-xs font-bold text-primary">
                    {isAdding ? '추가 중...' : '찜하기'}
                  </span>
                </button>
              </div>

              {/* 평점 바 */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-black text-primary">
                    {/* 💡 averageRating이 있으면 사용, 없으면 rating 사용 */}
                    {partner.averageRating !== undefined ? partner.averageRating.toFixed(1) : partner.rating}
                  </span>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => {
                      const displayRating = partner.averageRating !== undefined ? partner.averageRating : partner.rating;
                      return (
                        <Star
                          key={i}
                          size={18}
                          fill={
                            i < Math.floor(displayRating)
                              ? primaryColorVar
                              : "none"
                          }
                          strokeWidth={i < Math.floor(displayRating) ? 0 : 2}
                          className={`transition-colors ${
                            i < Math.floor(displayRating)
                              ? "text-primary"
                              : "text-gray-700"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
                <div className="w-px h-6 bg-gray-700"></div>
                <span className="text-sm text-gray-400">
                  {partner.reviewCount.toLocaleString()} 리뷰
                </span>
                <div className="w-px h-6 bg-gray-700"></div>
                <span className="text-sm text-gray-400">
                  {partner.completedProjects.toLocaleString()} 완료
                </span>
              </div>
            </div>

            <p className="max-w-3xl leading-relaxed border-l-2 pl-4 text-base text-gray-300 border-primary/50">
              {partner.longDescription}
            </p>

            {/* 서비스 태그 - font-mono 제거됨 */}
            <div className="flex flex-wrap gap-2">
              {partner.services.map((service, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 text-xs tracking-wider uppercase border text-primary border-primary/30 bg-primary/10"
                >
                  {service}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
