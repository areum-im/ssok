'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
// ⭐ 수정: useAuth 훅이 isLoading을 반환하도록 반영
import { useAuth } from '@/context/AuthContext'; 
import PartnerDashboardStats from './components/PartnerDashboardStats';
import RecentRequestsList from './components/RecentRequestsList';

// 임시 목업 데이터
const mockDashboardData = {
  newRequests: 12,
  quotesPending: 8,
  conversionRate: 34,
  recentRequests: [
    { id: 'req1', userName: 'Sarah Miller', address: '123 Elm Street', imageUrl: '/images/journey/go.png' },
    { id: 'req2', userName: 'David Lee', address: '456 Oak Avenue', imageUrl: '/images/journey/go.png' },
    { id: 'req3', userName: 'Emily Chen', address: '789 Pine Lane', imageUrl: '/images/journey/go.png' }
  ],
};

export default function PartnerMyPage() {
  // ⭐ 수정: isLoading을 useAuth에서 가져옴
  const { user, isAuthenticated, isLoading } = useAuth();
  const [dashboardData, setDashboardData] = useState(mockDashboardData);

  useEffect(() => {
    // [백엔드 연동] TODO: 실제 API 호출 로직 (인증 후 데이터 패칭)
    if (isAuthenticated && user) {
      console.log("Fetching partner dashboard data for user:", user?.name);
    }
  }, [isAuthenticated, user]);

  // ⭐ 핵심 추가: 1순위 검사. 로딩 중일 때 로딩 UI 표시
  if (isLoading) {
    return (
        <div className="text-center py-20 min-h-screen flex flex-col justify-center items-center text-white">
          <p className="text-lg">인증 정보를 확인 중입니다...</p>
        </div>
    );
  }

  // ⭐ 수정: 2순위 검사. 로딩 완료 후, 인증되지 않았다면 로그인 요청 표시
  if (!isAuthenticated || !user) {
    return (
      <div className="text-center py-20 min-h-screen flex flex-col justify-center items-center text-white">
        <p className="text-lg">로그인이 필요한 페이지입니다.</p>
        <Link href="/login" className="text-primary hover:underline mt-4 inline-block">로그인 페이지로 이동</Link>
      </div>
    );
  }

  // 3. 인증이 확인되면 대시보드 표시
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