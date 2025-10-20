// src/app/partnerMyPage/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import PartnerDashboardStats from './components/PartnerDashboardStats';
import RecentRequestsList from './components/RecentRequestsList';

// [백엔드 연동] TODO: 파트너 마이페이지에 필요한 동적 데이터를 백엔드 API를 호출하여 가져와야 합니다.
// 1. 컴포넌트 마운트 시 (useEffect 사용) 백엔드 API (예: GET /api/partner/dashboard)를 호출합니다.
// 2. 응답으로 받은 실제 데이터(새 요청 수, 대기 중인 견적 수, 전환율, 최근 요청 목록 등)로
//    현재의 목업 데이터를 대체하고, 컴포넌트의 상태를 업데이트해야 합니다.
// 3. 인증이 필요한 API라면, JWT 토큰을 HTTP 헤더에 포함하여 전송해야 합니다.
const mockDashboardData = {
  newRequests: 12,
  quotesPending: 8,
  conversionRate: 34,
  recentRequests: [
    {
      id: 'req1',
      userName: 'Sarah Miller',
      address: '123 Elm Street, Anytown, CA 91234',
      imageUrl: '/images/journey/go.png',
    },
    {
      id: 'req2',
      userName: 'David Lee',
      address: '456 Oak Avenue, Anytown, CA 91234',
      imageUrl: '/images/journey/go.png',
    },
    {
      id: 'req3',
      userName: 'Emily Chen',
      address: '789 Pine Lane, Anytown, CA 91234',
      imageUrl: '/images/journey/go.png',
    }
  ],
};

export default function PartnerMyPage() {
  const { user, isAuthenticated } = useAuth();
  const [dashboardData, setDashboardData] = useState(mockDashboardData);

  useEffect(() => {
    // [백엔드 연동] TODO: 실제 백엔드 API를 호출하여 대시보드 데이터를 가져와야 합니다.
    // 예: fetch('/api/partner/dashboard', { headers: { Authorization: `Bearer ${token}` } })
    // .then(res => res.json())
    // .then(data => setDashboardData(data));

    // 현재는 목업 데이터를 사용합니다.
    if (isAuthenticated && user) {
      // 실제 API 호출 로직이 여기에 들어갑니다.
      console.log("Fetching partner dashboard data for user:", user.name);
    }
  }, [isAuthenticated, user]);

  if (!isAuthenticated || !user) {
    return (
      <div className="text-center py-20">
        <p className="text-lg">로그인이 필요한 페이지입니다.</p>
        <Link href="/login" className="text-ssok-silver hover:underline mt-4 inline-block">로그인 페이지로 이동</Link>
      </div>
    );
  }

  return (
    <main className="flex-1 px-4 py-8 md:px-10 lg:px-20 xl:px-40">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h2 className="text-4xl font-bold tracking-tighter text-white">Command Center</h2>
          <p className="text-white/60">Manage your quote requests</p>
        </div>
        <PartnerDashboardStats
          newRequests={dashboardData.newRequests}
          quotesPending={dashboardData.quotesPending}
          conversionRate={dashboardData.conversionRate}
        />
        <RecentRequestsList requests={dashboardData.recentRequests} />
      </div>
    </main>
  );
}