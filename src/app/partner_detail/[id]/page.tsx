// app/partner_detail/[id]/page.tsx
"use client";

import React, { useState } from "react";
// Lucide Icons import 추가
import { ArrowLeft } from "lucide-react";
import HeroSection from "../components/HeroSection";
import MetricsPanel from "../components/MetricsPanel";
import NavigationTabs from "../components/NavigationTabs";
import OverviewPanel from "../components/OverviewPanel";
import PortfolioPanel from "../components/PortfolioPanel";
import ReviewsPanel from "../components/ReviewsPanel";
import StickyCTA from "../components/StickyCTA";
import MobileFixedCTA from "../components/MobileFixedCTA";

// 새롭게 분리한 목업 데이터와 타입을 가져옵니다.
import { mockPartnerData } from "@/app/lib/partnerData";
import { Partner } from "@/types/partner";

// TODO: 백엔드 API에서 파트너 데이터를 가져와야 합니다.
const partnerData: Partner = mockPartnerData;

export default function PartnerDetailPage() {
  const [activeTab, setActiveTab] = useState("overview");

  const handleGoBack = () => {
    window.history.back();
  };

  return (
    <main className="min-h-screen bg-black pb-24 lg:pb-8">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* 뒤로가기 버튼 */}
        <button
          onClick={handleGoBack}
          // font-mono 및 material-symbols-outlined 제거, 폰트 및 아이콘 통일
          className="mb-6 flex items-center gap-2 text-gray-400 hover:text-primary transition-colors text-sm uppercase tracking-wider group"
        >
          {/* Lucide ArrowLeft 아이콘 사용 */}
          <ArrowLeft
            size={20}
            className="transition-transform group-hover:-translate-x-1"
          />
          <span>목록으로</span>
        </button>

        <div className="space-y-6">
          {/* Hero 섹션 */}
          <HeroSection partner={partnerData} />

          {/* 핵심 지표 패널 */}
          <MetricsPanel metrics={partnerData.metrics} />

          {/* 탐색 탭 */}
          <NavigationTabs activeTab={activeTab} setActiveTab={setActiveTab} />

          {/* 콘텐츠 영역 */}
          <div className="min-h-[600px]">
            {activeTab === "overview" && (
              <OverviewPanel details={partnerData.details} />
            )}
            {activeTab === "portfolio" && (
              <PortfolioPanel portfolio={partnerData.portfolio} />
            )}
            {activeTab === "reviews" && (
              <ReviewsPanel reviews={partnerData.reviews} />
            )}
          </div>
        </div>
      </div>

      {/* Sticky CTA (데스크톱) */}
      <StickyCTA partner={partnerData} />

      {/* Fixed CTA (모바일) */}
      <MobileFixedCTA />
    </main>
  );
}
