// src/app/result/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import ProjectDetails from './components/ProjectDetails';
import FloorPlanPreview from './components/FloorPlanPreview';
import QuoteSubmissionForm from './components/QuoteSubmissionForm';

// [백엔드 연동] TODO: 견적 제출 페이지에 필요한 동적 데이터를 백엔드 API를 호출하여 가져와야 합니다.
// 1. 컴포넌트 마운트 시 (useEffect 사용) 백엔드 API (예: GET /api/projects/{projectId}/details)를 호출하여 프로젝트 상세 정보를 가져옵니다.
// 2. 응답으로 받은 실제 데이터(프로젝트 ID, 이름, 상태, 요청 날짜, 평면도 이미지 URL 등)로
//    현재의 목업 데이터를 대체하고, 컴포넌트의 상태를 업데이트해야 합니다.
// 3. 견적 제출 시 (handleSubmit), 입력된 견적 금액과 노트 정보를 백엔드 API (예: POST /api/projects/{projectId}/quote)에 전송합니다.
// 4. 인증이 필요한 API라면, JWT 토큰을 HTTP 헤더에 포함하여 전송해야 합니다.
const mockProjectData = {
  projectId: '#12345',
  projectName: 'Apartment Move',
  projectStatus: 'Awaiting Quotes',
  requestedDate: 'July 20, 2024',
  floorPlanImageUrl: '/images/journey/go.png',
};

export default function ResultPage() {
  const [projectData, setProjectData] = useState(mockProjectData);

  useEffect(() => {
    // [백엔드 연동] TODO: 실제 백엔드 API를 호출하여 프로젝트 상세 데이터를 가져와야 합니다.
    // 예: fetch('/api/projects/12345/details', { headers: { Authorization: `Bearer ${token}` } })
    // .then(res => res.json())
    // .then(data => setProjectData(data));

    // 현재는 목업 데이터를 사용합니다.
    console.log("Fetching project details for project:", projectData.projectId);
  }, []);

  const handleSubmitQuote = (amount: string, notes: string) => {
    // [백엔드 연동] TODO: 견적 금액과 노트를 백엔드 API에 전송해야 합니다.
    // 1. 입력된 amount와 notes를 백엔드 API (예: POST /api/projects/{projectId}/quote)에 전송합니다.
    // 2. 성공적으로 전송되면 사용자에게 알림을 표시하고, 견적 목록 페이지 등으로 이동합니다.
    // 3. 인증이 필요한 API라면, JWT 토큰을 HTTP 헤더에 포함하여 전송해야 합니다.
    console.log('Quote Submitted:', { amount, notes });
    alert('견적이 제출되었습니다!');
    // router.push('/resultList'); // 견적 목록 페이지로 이동하는 로직 (추후 구현)
  };

  return (
    <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-foreground-light dark:text-foreground-dark">Submit Quote</h2>
          <p className="mt-2 text-muted-light dark:text-muted-dark">Provide your quote for the requested moving project.</p>
        </div>
        <div className="space-y-12">
          <ProjectDetails
            projectId={projectData.projectId}
            projectName={projectData.projectName}
            projectStatus={projectData.projectStatus}
            requestedDate={projectData.requestedDate}
          />
          <FloorPlanPreview floorPlanImageUrl={projectData.floorPlanImageUrl} />
          <QuoteSubmissionForm onSubmitQuote={handleSubmitQuote} />
        </div>
      </div>
    </main>
  );
}