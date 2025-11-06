'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Building, Scan, Info, Menu } from 'lucide-react';

// API and Type Imports
import { EstimateRequestResponse } from '@/types/request';
import { LayoutResponse } from '@/types';
import { api } from '@/app/api/authConfig';

// Component Imports
import SummaryCard from '../components/SummaryCard';
import ProjectDetails from '../components/ProjectDetails';
import AdditionalDetails from '../components/AdditionalDetails';
import FloorPlanPreview from '../components/FloorPlanPreview';
import EstimateListDrawer from '../components/EstimateListDrawer'; // Drawer 컴포넌트 임포트

type SelectedCardType = 'basic' | 'details' | 'floorplan' | null;

export default function ResultPage() {
  const params = useParams();
  const requestId = params.id as string;

  // Data states
  const [projectData, setProjectData] = useState<EstimateRequestResponse | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  
  // UI states
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCard, setSelectedCard] = useState<SelectedCardType>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false); // Drawer 상태 추가

  // Data fetching effect
  useEffect(() => {
    if (!requestId) return;

    const fetchAllData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const estimateResponse = await api.get<EstimateRequestResponse>(`/estimates/${requestId}`);
        setProjectData(estimateResponse.data);

        if (estimateResponse.data.layoutId) {
          const layoutResponse = await api.get<LayoutResponse>(`/layouts/${estimateResponse.data.layoutId}`);
          setThumbnailUrl(layoutResponse.data.thumbnailImage || null);
        }
      } catch (err) {
        console.error("데이터를 가져오는 데 실패했습니다.", err);
        setError("데이터를 불러오는 데 실패했습니다.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();
  }, [requestId]);

  const renderDetailView = () => {
    if (!projectData) return null;

    switch (selectedCard) {
      case 'basic':
        return <ProjectDetails 
          projectId={projectData.id}
          projectName={`${projectData.fromAddress} -> ${projectData.toAddress}`}
          projectStatus={projectData.status}
          requestedDate={new Date(projectData.requestedAt).toLocaleDateString()}
          moveDate={new Date(projectData.moveDate).toLocaleDateString()}
        />;
      case 'details':
        return <AdditionalDetails projectData={projectData} />;
      case 'floorplan':
        return thumbnailUrl ? <FloorPlanPreview floorPlanImageUrl={thumbnailUrl} /> : <div className="flex h-full items-center justify-center p-8"><p>도면 이미지가 없습니다.</p></div>;
      default:
        return null;
    }
  };

  const summaryCards = projectData ? (
    <div className="space-y-4">
      <SummaryCard 
        title="기본 정보" 
        subtitle={`요청일: ${new Date(projectData.requestedAt).toLocaleDateString()}`}
        icon={<Info size={24} className="text-[#7000E3]"/>}
        isSelected={selectedCard === 'basic'}
        onClick={() => setSelectedCard('basic')} 
      />
      <SummaryCard 
        title="상세 정보" 
        subtitle="출발지, 도착지, 짐량 정보 등"
        icon={<Building size={24} className="text-[#7000E3]"/>}
        isSelected={selectedCard === 'details'}
        onClick={() => setSelectedCard('details')} 
      />
      <SummaryCard 
        title="도면 보기" 
        subtitle={thumbnailUrl ? "저장된 도면 확인" : "도면 정보 없음"}
        icon={<Scan size={24} className="text-[#7000E3]"/>}
        isSelected={selectedCard === 'floorplan'}
        onClick={() => setSelectedCard('floorplan')} 
      />
    </div>
  ) : null;

  // Main Render Logic
  if (isLoading) {
    return <div className="w-full h-[calc(100vh-var(--header-height)-var(--footer-height))] flex items-center justify-center bg-[#F5EBE4]"><p>로딩 중...</p></div>;
  }

  if (error) {
    return <div className="w-full h-[calc(100vh-var(--header-height)-var(--footer-height))] flex items-center justify-center bg-[#F5EBE4]"><p className="text-red-500">{error}</p></div>;
  }

  return (
    <main className="w-full h-[calc(100vh-var(--header-height)-var(--footer-height))] bg-[#F5EBE4] p-4 sm:p-6 md:p-8 relative">
      <EstimateListDrawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
        currentRequestId={requestId}
      />

      <button 
        onClick={() => setIsDrawerOpen(true)}
        className="absolute top-6 left-6 z-20 p-2 rounded-full bg-white/50 backdrop-blur-sm hover:bg-white/80 transition-colors shadow-md"
        title="전체 견적 목록 보기"
      >
        <Menu size={24} className="text-[#212121]" />
      </button>

      <div className={`transition-all duration-500 ease-in-out flex gap-8 h-full`}>
        {/* Left Pane */}
        <div className={selectedCard ? "w-full md:w-1/2" : "w-full"}>
          <h2 className="text-3xl font-bold text-[#212121] mb-6 pl-14">견적 요청서</h2>
          {summaryCards}
        </div>

        {/* Right Pane (conditionally rendered) */}
        <div className={`transition-all duration-500 ease-in-out w-full md:w-1/2 h-full ${selectedCard ? 'block' : 'hidden'}`}>
            {renderDetailView()}
        </div>
      </div>
    </main>
  );
}
