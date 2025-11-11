'use client';

import React, { useState, useEffect } from 'react';
import { EstimateRequestResponse } from '@/types/request';
import { LayoutResponse } from '@/types';
import { api } from '@/app/api/authConfig';
import ProjectDetails from './ProjectDetails';
import FloorPlanPreview from './FloorPlanPreview';
import QuoteSubmissionForm from './QuoteSubmissionForm';

interface ResultDetailViewProps {
  requestId: string;
}

export default function ResultDetailView({ requestId }: ResultDetailViewProps) {
  const [projectData, setProjectData] = useState<EstimateRequestResponse | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!requestId) return;

    const fetchAllData = async () => {
      setIsLoading(true);
      setError(null);
      setThumbnailUrl(null); // Reset thumbnail on new request

      try {
        // 1. Fetch estimate request details
        const estimateResponse = await api.get<EstimateRequestResponse>(`/estimates/${requestId}`);
        const estimateData = estimateResponse.data;
        setProjectData(estimateData);

        // 2. Fetch layout details using layoutId from estimate data
        if (estimateData.layoutId) {
          const layoutResponse = await api.get<LayoutResponse>(`/layouts/${estimateData.layoutId}`);
          setThumbnailUrl(layoutResponse.data.thumbnailImage || null);
        }
      } catch (err) {
        console.error("상세 정보를 가져오는 데 실패했습니다.", err);
        setError("상세 정보를 불러오는 데 실패했습니다.");
        setProjectData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();
  }, [requestId]);

  const handleSubmitQuote = (amount: number, notes: string) => {
    console.log("Quote Submitted:", { amount, notes });
    alert("견적이 제출되었습니다!");
  };

  if (isLoading) {
    return <div className="flex h-full items-center justify-center p-8"><p className="text-lg font-semibold text-[#5D5753]">로딩 중...</p></div>;
  }

  if (error) {
    return <div className="flex h-full items-center justify-center p-8"><p className="text-lg font-semibold text-red-500">{error}</p></div>;
  }

  if (!projectData) {
    return <div className="flex h-full items-center justify-center p-8"><p className="text-lg font-semibold text-[#5D5753]">견적 정보를 찾을 수 없습니다.</p></div>;
  }

  return (
    <div className="h-full overflow-y-auto p-8 bg-[#FAFAFA] rounded-3xl shadow-[0px_2px_8px_rgba(0,0,0,0.2)]">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-[#212121]">
            견적 상세 보기
          </h2>
          <p className="mt-2 text-[#5D5753]">
            요청하신 이사 견적의 상세 내용입니다.
          </p>
        </div>
        <div className="space-y-12">
          <ProjectDetails
            projectId={projectData.id.toString()}
            projectName={`${projectData.fromAddress} -> ${projectData.toAddress}`}
            projectStatus={projectData.status}
            requestedDate={new Date(projectData.requestedAt).toLocaleDateString()}
            moveDate={new Date(projectData.moveDate).toLocaleDateString()}
          />
          
          {thumbnailUrl && (
            <FloorPlanPreview floorPlanImageUrl={thumbnailUrl} />
          )}

          {/* TODO: 이 폼은 파트너 회원에게만 보여야 합니다. */}
          <QuoteSubmissionForm onSubmitQuote={handleSubmitQuote} />
        </div>
      </div>
    </div>
  );
}
