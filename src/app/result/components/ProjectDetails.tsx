// src/app/result/components/ProjectDetails.tsx
'use client';

import React from 'react';

interface ProjectDetailsProps {
  projectId: string;
  projectName: string;
  projectStatus: string;
  requestedDate: string;
  moveDate: string;
}

export default function ProjectDetails({
  projectId,
  projectName,
  projectStatus,
  requestedDate,
  moveDate,
}: ProjectDetailsProps) {
  return (
    <section className="bg-[#FAFAFA] p-6 rounded-3xl shadow-[0px_2px_8px_rgba(0,0,0,0.2)]">
      <h3 className="text-lg font-semibold leading-6 text-[#212121] mb-4 border-b border-gray-200 pb-4">견적 상세 정보</h3>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-[#5D5753]">견적 ID</dt>
          <dd className="mt-1 text-sm text-[#212121]">{projectId}</dd>
        </div>
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-muted-light dark:text-muted-dark">프로젝트명</dt>
          <dd className="mt-1 text-sm text-foreground-light dark:text-foreground-dark">{projectName}</dd>
        </div>
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-muted-light dark:text-muted-dark">요청일</dt>
          <dd className="mt-1 text-sm text-foreground-light dark:text-foreground-dark">{requestedDate}</dd>
        </div>
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-muted-light dark:text-muted-dark">이사 희망일</dt>
          <dd className="mt-1 text-sm text-foreground-light dark:text-foreground-dark">{moveDate}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-sm font-medium text-muted-light dark:text-muted-dark">진행 상태</dt>
          <dd className="mt-1 text-sm text-foreground-light dark:text-foreground-dark">{projectStatus}</dd>
        </div>
      </dl>
    </section>
  );
}
