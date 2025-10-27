'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import PartnerDashboardStats from './components/PartnerDashboardStats';
import QuoteManagement from './components/QuoteManagement';
import ProjectList from './components/ProjectList';
import ReviewList from './components/ReviewList';
import PortfolioManagement from './components/PortfolioManagement';
import PartnerProfileEdit from './components/PartnerProfileEdit';

// 데이터 타입 정의
interface Quote {
  id: string;
  userName: string;
  userEmail: string;
  address: string;
  moveDate: string;
  status: 'pending' | 'sent' | 'accepted' | 'rejected';
  requestDate: string;
  imageUrl: string;
}

interface Project {
  id: string;
  clientName: string;
  address: string;
  startDate: string;
  endDate?: string;
  status: 'in-progress' | 'completed';
  imageUrl: string;
  budget: number;
}

interface Review {
  id: string;
  clientName: string;
  rating: number;
  comment: string;
  date: string;
  projectId: string;
}

interface Portfolio {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  completedDate: string;
}

// 임시 목업 데이터
const mockDashboardData = {
  totalQuotesSent: 45,
  averageRating: 4.8,
  totalReviews: 32,
  conversionRate: 34,
  quotes: [
    { 
      id: 'Q001', 
      userName: 'Sarah Miller', 
      userEmail: 'sarah@email.com',
      address: '123 Elm Street, Seoul', 
      moveDate: '2024-11-15',
      status: 'pending' as const,
      requestDate: '2024-10-20',
      imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=2340&auto=format&fit=crop'
    },
    { 
      id: 'Q002', 
      userName: 'David Lee', 
      userEmail: 'david@email.com',
      address: '456 Oak Avenue, Busan', 
      moveDate: '2024-11-20',
      status: 'sent' as const,
      requestDate: '2024-10-18',
      imageUrl: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=2348&auto=format&fit=crop'
    },
    { 
      id: 'Q003', 
      userName: 'Emily Chen', 
      userEmail: 'emily@email.com',
      address: '789 Pine Lane, Incheon', 
      moveDate: '2024-11-10',
      status: 'accepted' as const,
      requestDate: '2024-10-15',
      imageUrl: 'https://images.unsplash.com/photo-1556912173-46c336c7fd55?q=80&w=2340&auto=format&fit=crop'
    },
  ],
  ongoingProjects: [
    {
      id: 'P001',
      clientName: 'Emily Chen',
      address: '789 Pine Lane, Incheon',
      startDate: '2024-10-25',
      status: 'in-progress' as const,
      imageUrl: 'https://images.unsplash.com/photo-1556912173-46c336c7fd55?q=80&w=2340&auto=format&fit=crop',
      budget: 5000000
    },
    {
      id: 'P002',
      clientName: 'Michael Park',
      address: '321 Maple Drive, Seoul',
      startDate: '2024-10-20',
      status: 'in-progress' as const,
      imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=2340&auto=format&fit=crop',
      budget: 3500000
    }
  ],
  completedProjects: [
    {
      id: 'P003',
      clientName: 'Jessica Kim',
      address: '555 Cherry Blvd, Daegu',
      startDate: '2024-09-01',
      endDate: '2024-09-28',
      status: 'completed' as const,
      imageUrl: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=2348&auto=format&fit=crop',
      budget: 4200000
    },
    {
      id: 'P004',
      clientName: 'Robert Johnson',
      address: '888 Willow Court, Gwangju',
      startDate: '2024-08-15',
      endDate: '2024-09-10',
      status: 'completed' as const,
      imageUrl: 'https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?q=80&w=2340&auto=format&fit=crop',
      budget: 6000000
    }
  ],
  reviews: [
    {
      id: 'R001',
      clientName: 'Jessica Kim',
      rating: 5,
      comment: '매우 전문적이고 빠른 서비스였습니다. 이사 과정이 정말 순조로웠어요!',
      date: '2024-09-30',
      projectId: 'P003'
    },
    {
      id: 'R002',
      clientName: 'Robert Johnson',
      rating: 4.5,
      comment: '친절하고 꼼꼼한 작업이 인상적이었습니다. 추천합니다.',
      date: '2024-09-12',
      projectId: 'P004'
    },
    {
      id: 'R003',
      clientName: 'Lisa Anderson',
      rating: 5,
      comment: '가격도 합리적이고 직원분들이 정말 친절하셨어요. 다음에도 이용하겠습니다!',
      date: '2024-08-20',
      projectId: 'P005'
    }
  ],
  portfolios: [
    {
      id: 'PF001',
      title: '강남 아파트 이사',
      description: '50평대 아파트 전체 이사 및 가구 배치',
      imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=2340&auto=format&fit=crop',
      category: '가정 이사',
      completedDate: '2024-09-28'
    },
    {
      id: 'PF002',
      title: '오피스텔 원룸 이사',
      description: '원룸 전체 이사 및 소형 가전 설치',
      imageUrl: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=2348&auto=format&fit=crop',
      category: '소형 이사',
      completedDate: '2024-09-10'
    },
    {
      id: 'PF003',
      title: '사무실 이전',
      description: '중소기업 사무실 전체 이전 및 세팅',
      imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2301&auto=format&fit=crop',
      category: '사무실 이사',
      completedDate: '2024-08-15'
    }
  ]
};

export default function PartnerMyPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [dashboardData, setDashboardData] = useState(mockDashboardData);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showQuoteList, setShowQuoteList] = useState(false);

  useEffect(() => {
    // [백엔드 연동] TODO: 실제 API 호출 로직
    // ------------------------------------------------------------------
    // GET /api/partners/me/dashboard - 대시보드 통계
    // GET /api/partners/me/quotes - 견적 목록
    // GET /api/partners/me/projects - 프로젝트 목록
    // GET /api/partners/me/reviews - 후기 목록
    // GET /api/partners/me/portfolios - 포트폴리오 목록
    // ------------------------------------------------------------------
    if (isAuthenticated && user) {
      console.log("Fetching partner dashboard data for user:", user?.name);
    }
  }, [isAuthenticated, user]);

  // 1순위: 로딩 중
  if (isLoading) {
    return (
      <div className="text-center py-20 min-h-screen flex flex-col justify-center items-center text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ssok-silver mb-4"></div>
        <p className="text-lg">인증 정보를 확인 중입니다...</p>
      </div>
    );
  }

  // 2순위: 인증 확인
  if (!isAuthenticated || !user) {
    return (
      <div className="text-center py-20 min-h-screen flex flex-col justify-center items-center text-white">
        <p className="text-lg">로그인이 필요한 페이지입니다.</p>
        <Link href="/login" className="text-ssok-silver hover:underline mt-4 inline-block">로그인 페이지로 이동</Link>
      </div>
    );
  }

  // 3. 대시보드 표시
  return (
    <main className="flex-1 px-4 py-8 md:px-10 lg:px-20 xl:px-40">
      <div className="mx-auto max-w-7xl">
        {/* 헤더 섹션 */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h2 className="text-4xl font-bold tracking-tighter text-white">Partner Dashboard</h2>
            <p className="text-white/60 mt-2">업체 관리 및 현황 확인</p>
          </div>
          <button 
            onClick={() => setIsEditingProfile(true)}
            className="flex items-center gap-2 rounded border border-ssok-silver/50 bg-ssok-silver/10 px-4 py-2 text-sm font-bold text-ssok-silver transition-colors hover:bg-ssok-silver/20"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            업체 정보 수정
          </button>
        </div>

        {/* 회원정보 수정 모달 */}
        {isEditingProfile && (
          <PartnerProfileEdit 
            user={user} 
            onClose={() => setIsEditingProfile(false)} 
          />
        )}

        {/* 통계 대시보드 */}
        <PartnerDashboardStats
          totalQuotesSent={dashboardData.totalQuotesSent}
          averageRating={dashboardData.averageRating}
          totalReviews={dashboardData.totalReviews}
          conversionRate={dashboardData.conversionRate}
          onQuoteClick={() => setShowQuoteList(!showQuoteList)}
        />

        {/* 견적 관리 (클릭시 토글) */}
        {showQuoteList && (
          <QuoteManagement quotes={dashboardData.quotes} />
        )}

        {/* 프로젝트 목록 */}
        <ProjectList 
          ongoingProjects={dashboardData.ongoingProjects}
          completedProjects={dashboardData.completedProjects}
        />

        {/* 후기 목록 */}
        <ReviewList reviews={dashboardData.reviews} />

        {/* 포트폴리오 관리 */}
        <PortfolioManagement portfolios={dashboardData.portfolios} />
      </div>
    </main>
  );
}
