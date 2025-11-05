"use client";

import { EstimateRequestResponse } from '@/types/request';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/app/api/authConfig';
import ProjectDetails from '../components/ProjectDetails';
import FloorPlanPreview from '../components/FloorPlanPreview';
import QuoteSubmissionForm from '../components/QuoteSubmissionForm';
import { LayoutResponse } from '@/types';

export default function ResultPage() {
  const params = useParams();
  const id = params.id as string;

  const [projectData, setProjectData] = useState<EstimateRequestResponse | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 1. 견적 요청 정보 불러오기
  useEffect(() => {
    if (!id) return;

    const fetchRequestData = async () => {
      setIsLoading(true);
      try {
        const response = await api.get<EstimateRequestResponse>(`/estimates/${id}`);
        setProjectData(response.data);
      } catch (error) {
        console.error("견적 상세 정보를 가져오는 데 실패했습니다.", error);
        setProjectData(null);
      } finally {
        // 썸네일 로딩도 있으므로 여기서 로딩을 끝내지 않음
      }
    };

    fetchRequestData();
  }, [id]);

  // 2. 견적 정보 로딩 후, 도면 정보(썸네일) 불러오기
  useEffect(() => {
    if (!projectData?.layoutId) {
      // layoutId가 없으면 로딩 종료
      if (!isLoading) setIsLoading(false);
      return;
    }

    const fetchLayoutData = async () => {
      try {
        const response = await api.get<LayoutResponse>(`/layouts/${projectData.layoutId}`);
        setThumbnailUrl(response.data.thumbnailImage || null);
      } catch (error) {
        console.error("도면 정보를 가져오는 데 실패했습니다.", error);
        setThumbnailUrl(null);
      } finally {
        setIsLoading(false); // 모든 로딩 종료
      }
    };

    fetchLayoutData();
  }, [projectData]);

  const handleSubmitQuote = (amount: number, notes: string) => {
    console.log("Quote Submitted:", { amount, notes });
    alert("견적이 제출되었습니다!");
  };

  if (isLoading) {
    return <div className="text-center py-20">로딩 중...</div>;
  }

  if (!projectData) {
    return <div className="text-center py-20">견적 정보를 찾을 수 없습니다.</div>;
  }

  return (
    <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-foreground-light dark:text-foreground-dark">
            견적 상세 보기
          </h2>
          <p className="mt-2 text-muted-light dark:text-muted-dark">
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

          <QuoteSubmissionForm onSubmitQuote={handleSubmitQuote} />
        </div>
      </div>
    </main>
  );
}
