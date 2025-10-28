// app/partner_detail/[id]/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation"; // useRouter import
import HeroSection from "../components/HeroSection";
import MetricsPanel from "../components/MetricsPanel";
import NavigationTabs from "../components/NavigationTabs";
import OverviewPanel from "../components/OverviewPanel";
import PortfolioPanel from "../components/PortfolioPanel";
import ReviewsPanel from "../components/ReviewsPanel";
import StickyCTA from "../components/StickyCTA";
import MobileFixedCTA from "../components/MobileFixedCTA";
import LoadingOverlay from "../components/LoadingOverlay"; // LoadingOverlay import

// 데이터 헬퍼 함수와 타입을 가져옵니다.
import { getPartnerById } from "@/app/lib/partnerData";
import { Partner } from "@/types/partner";

// Next.js 동적 라우팅을 위한 Params 정의
interface PartnerDetailPageProps {
  params: {
    id: string; // URL 경로의 [id]에 해당
  };
}

export default function PartnerDetailPage({ params }: PartnerDetailPageProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoading, setIsLoading] = useState(false); // 로딩 상태 추가

  // URL에서 ID를 추출하고 데이터를 찾습니다.
  const partnerId = params.id;
  const partnerData: Partner | undefined = getPartnerById(partnerId);

  // 라우터 이벤트 리스너 추가 (로딩 애니메이션 제어)
  useEffect(() => {
    const handleStart = () => setIsLoading(true);
    const handleComplete = () => setIsLoading(false);

    // Next.js 13+ app directory에서는 useRouter의 push/replace/refresh가
    // 자동으로 suspense boundary를 트리거하여 로딩 상태를 관리합니다.
    // 하지만, 클라이언트 사이드 전환 시점에 커스텀 로딩 오버레이를 보여주려면
    // 'next/router' (pages directory)의 events를 사용하거나,
    // 데이터를 fetch하는 동안 직접 로딩 상태를 관리해야 합니다.
    // 여기서는 간단한 페이지 진입 시 로딩 상태를 직접 관리하는 방식으로 구현합니다.

    // 페이지 진입 시점에 로딩 시작 (예: 데이터 페칭 시작 전)
    // 실제 데이터 페칭 로직이 비동기로 발생한다면 해당 시점에 setIsLoading(true)를,
    // 데이터 로드 완료 시점에 setIsLoading(false)를 호출해야 합니다.
    // 현재 목업 데이터는 동기적으로 로드되므로, 강제로 로딩 지연을 추가해 시연합니다.
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500); // 0.5초 로딩 애니메이션 강제 적용

    return () => clearTimeout(timer); // 컴포넌트 언마운트 시 타이머 정리
  }, [partnerId]); // partnerId가 변경될 때마다 로딩 상태 초기화

  // ID에 해당하는 데이터가 없을 경우 처리
  if (!partnerData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white p-8">
        {isLoading && <LoadingOverlay />} {/* 로딩 중일 때 오버레이 보여주기 */}
        {!isLoading && ( // 로딩 완료 후에만 내용 표시
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-primary">
              404 - 파트너를 찾을 수 없습니다.
            </h1>
            <p className="text-gray-400">
              요청하신 ID ({partnerId})에 해당하는 파트너 정보가 없습니다.
            </p>
            <button
              onClick={() => router.back()} // useRouter 사용
              className="mt-4 flex items-center mx-auto gap-2 text-sm uppercase tracking-wider text-gray-400 hover:text-primary transition-colors group"
            >
              <ArrowLeft
                size={20}
                className="transition-transform group-hover:-translate-x-1"
              />
              <span>목록으로 돌아가기</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  const handleGoBack = () => {
    router.back(); // useRouter 사용
  };

  return (
    <main className="min-h-screen bg-black pb-24 lg:pb-8">
      {isLoading && <LoadingOverlay />} {/* 로딩 중일 때 오버레이 보여주기 */}
      <div
        className={`container mx-auto px-4 py-8 max-w-7xl ${
          isLoading ? "hidden" : ""
        }`}
      >
        {" "}
        {/* 로딩 중에는 콘텐츠 숨기기 */}
        {/* 뒤로가기 버튼 */}
        <button
          onClick={handleGoBack}
          className="mb-6 flex items-center gap-2 text-gray-400 hover:text-primary transition-colors text-sm uppercase tracking-wider group"
        >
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
