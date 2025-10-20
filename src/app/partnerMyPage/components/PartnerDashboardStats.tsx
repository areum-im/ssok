// src/app/partnerMyPage/components/PartnerDashboardStats.tsx
'use client';

import React from 'react';

interface PartnerDashboardStatsProps {
  newRequests: number;
  quotesPending: number;
  conversionRate: number;
}

export default function PartnerDashboardStats({
  newRequests,
  quotesPending,
  conversionRate,
}: PartnerDashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 mb-12">
      {/* [백엔드 연동] TODO: 새 요청 수, 대기 중인 견적 수, 전환율 데이터를 백엔드에서 받아와야 합니다. */}
      <div className="flex flex-col gap-2 rounded-lg bg-black/20 p-6 backdrop-blur-sm border border-white/10">
        <p className="text-sm font-medium text-white/60">New Requests</p>
        <p className="text-5xl font-bold text-primary">{newRequests}</p>
      </div>
      <div className="flex flex-col gap-2 rounded-lg bg-black/20 p-6 backdrop-blur-sm border border-white/10">
        <p className="text-sm font-medium text-white/60">Quotes Pending</p>
        <p className="text-5xl font-bold text-primary">{quotesPending}</p>
      </div>
      <div className="flex flex-col gap-2 rounded-lg bg-black/20 p-6 backdrop-blur-sm border border-white/10">
        <p className="text-sm font-medium text-white/60">Conversion Rate</p>
        <p className="text-5xl font-bold text-primary">{conversionRate}%</p>
      </div>
    </div>
  );
}
