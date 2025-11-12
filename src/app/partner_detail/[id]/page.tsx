// app/partner_detail/[id]/page.tsx
"use client";

import React, { useState, useEffect, use } from "react";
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
import { getPartnerDetail, PartnerDetailResponse } from "@/app/api/partnerService";
import { Partner } from "@/types/partner";

// Next.js 동적 라우팅을 위한 Params 정의
interface PartnerDetailPageProps {
  params: Promise<{
    id: string; // URL 경로의 [id]에 해당
  }>;
}

export default function PartnerDetailPage({ params }: PartnerDetailPageProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoading, setIsLoading] = useState(false); // 로딩 상태 추가
  const [partnerData, setPartnerData] = useState<Partner | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // URL에서 ID를 추출하고 데이터를 찾습니다.
  const { id: partnerId } = use(params);

  // 백엔드에서 파트너 데이터 가져오기
  useEffect(() => {
    const fetchPartner = async () => {
      try {
        setIsLoading(true);
        setFetchError(null);
        const data = await getPartnerDetail(partnerId);

        // Map backend response to Partner type
        const mappedData: Partner = {
          id: data.id,
          name: data.name,
          category: data.category,
          rating: data.averageRating,
          reviewCount: data.reviewCount,
          completedProjects: 0, // Not provided by backend
          responseTime: "확인 필요",
          services: data.services,
          description: data.description,
          longDescription: data.description,
          profileImageUrl: data.profileImageUrl || '/images/default-partner.png',
          metrics: [], // Not provided by backend
          details: {
            workingHours: "문의 필요",
            serviceArea: data.region || "전국",
            experience: "확인 필요",
            teamSize: "확인 필요",
            insurance: "확인 필요",
            certifications: [],
          },
          portfolio: data.portfolios.map(p => ({
            url: p.imageUrl,
            title: p.title,
            category: p.category,
          })),
          reviews: data.recentReviews.map(r => ({
            id: Number(r.id), // 'id'를 Number 타입으로 변환
            author: r.reviewerName, // 'reviewer'를 'author'로 변경
            rating: r.rating,
            date: r.createdAt,
            comment: r.comment,
            verified: true, // 'verified' 속성 추가 (기본값)
            project: '프로젝트 정보 비공개', // 'project' 속성 추가 (기본값)
          })),
        };

        setPartnerData(mappedData);
      } catch (err) {
        console.error('파트너 정보 불러오기 실패:', err);
        setFetchError('파트너 정보를 불러올 수 없습니다.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPartner();
  }, [partnerId]); // partnerId가 변경될 때마다 데이터 다시 불러오기

  // 로딩 중이거나 에러가 있거나 데이터가 없을 경우 처리
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <LoadingOverlay />
      </div>
    );
  }

  if (fetchError || !partnerData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white p-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-primary">
            404 - 파트너를 찾을 수 없습니다.
          </h1>
          <p className="text-gray-400">
            {fetchError || `요청하신 ID (${partnerId})에 해당하는 파트너 정보가 없습니다.`}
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
      </div>
    );
  }

  const handleGoBack = () => {
    router.back(); // useRouter 사용
  };

  return (
    <main className="min-h-screen bg-black pb-24 lg:pb-8">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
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
