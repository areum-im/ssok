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
    <section className="bg-panel-light dark:bg-panel-dark p-6 rounded-lg border border-border-light dark:border-border-dark">
      <h3 className="text-lg font-semibold leading-6 text-foreground-light dark:text-foreground-dark mb-4 border-b border-border-light dark:border-border-dark pb-4">견적 상세 정보</h3>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
        <div className="sm:col-span-1">
          <dt className="text-sm font-medium text-muted-light dark:text-muted-dark">견적 ID</dt>
          <dd className="mt-1 text-sm text-foreground-light dark:text-foreground-dark">{projectId}</dd>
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
