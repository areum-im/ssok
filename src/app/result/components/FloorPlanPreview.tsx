// src/app/result/components/FloorPlanPreview.tsx
'use client';

import React from 'react';

interface FloorPlanPreviewProps {
  floorPlanImageUrl: string;
}

export default function FloorPlanPreview({ floorPlanImageUrl }: FloorPlanPreviewProps) {
  return (
    <section className="bg-[#FAFAFA] p-6 rounded-3xl shadow-[0px_2px_8px_rgba(0,0,0,0.2)]">
      <h3 className="text-lg font-semibold leading-6 text-[#212121] mb-4">도면 미리보기</h3>
      <div className="w-full aspect-[4/3] rounded-lg bg-gray-100 overflow-hidden border border-gray-200">
        <div className="w-full h-full bg-center bg-contain bg-no-repeat"
          style={{ backgroundImage: `url("${floorPlanImageUrl}")` }}></div>
      </div>
      <div className="mt-4 flex justify-end">
        {/* [백엔드 연동] TODO: 2D PDF 다운로드 기능을 백엔드 API와 연동해야 합니다. */}
        {/* 예: 특정 프로젝트 ID에 대한 PDF 다운로드 API 호출 */}
        <button className="inline-flex items-center justify-center rounded bg-primary px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background-light dark:focus:ring-offset-background-dark transition-colors">
          Download 2D PDF
        </button>
      </div>
    </section>
  );
}
