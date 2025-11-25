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
import { ExtendedQuote, Item, Layout2DData, Layout3DData } from '@/types/partner.types';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';

// 💡 Vendor API 서비스 import
import { getVendorEstimates, getVendorDashboard, VendorEstimateListResponse } from '@/app/api/vendorService';

// 💡 Mock 데이터 사용 여부 플래그 (true: Mock 사용, false: 실제 API 사용)
// TODO: 백엔드 Vendor API 엔드포인트 구현 완료 후 false로 변경
// 현재 백엔드 상태: GET /vendors/estimates => 403 Forbidden
const USE_MOCK_DATA = false;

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

// ========================================
// Mock 물품 데이터
// ========================================
const mockItems1: Item[] = [
  {
    id: 'item-1',
    name: '퀸 침대',
    category: '가구',
    quantity: 1,
    weight: 50,
    volume: 2.5,
    dimensions: { width: 160, height: 200, depth: 30 },
    imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=100'
  },
  {
    id: 'item-2',
    name: '냉장고',
    category: '가전',
    quantity: 1,
    weight: 80,
    volume: 0.8,
    dimensions: { width: 70, height: 180, depth: 70 },
    imageUrl: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=100'
  },
  {
    id: 'item-3',
    name: '소파',
    category: '가구',
    quantity: 1,
    weight: 60,
    volume: 3.0,
    dimensions: { width: 200, height: 80, depth: 90 }
  },
  {
    id: 'item-4',
    name: '책상',
    category: '가구',
    quantity: 1,
    weight: 30,
    volume: 1.2,
    dimensions: { width: 120, height: 75, depth: 60 }
  },
  {
    id: 'item-5',
    name: '이삿짐 박스 (대)',
    category: '박스',
    quantity: 10,
    weight: 15,
    volume: 0.125
  }
];

const mockItems2: Item[] = [
  {
    id: 'item-6',
    name: '싱글 침대',
    category: '가구',
    quantity: 1,
    weight: 35,
    volume: 1.8,
    dimensions: { width: 100, height: 200, depth: 30 }
  },
  {
    id: 'item-7',
    name: '세탁기',
    category: '가전',
    quantity: 1,
    weight: 45,
    volume: 0.4,
    dimensions: { width: 60, height: 85, depth: 65 }
  },
  {
    id: 'item-8',
    name: '옷장',
    category: '가구',
    quantity: 1,
    weight: 70,
    volume: 2.5,
    dimensions: { width: 150, height: 200, depth: 60 }
  },
  {
    id: 'item-9',
    name: '이삿짐 박스 (중)',
    category: '박스',
    quantity: 15,
    weight: 10,
    volume: 0.08
  }
];

const mockItems3: Item[] = [
  {
    id: 'item-10',
    name: '킹 침대',
    category: '가구',
    quantity: 1,
    weight: 80,
    volume: 3.5,
    dimensions: { width: 200, height: 200, depth: 30 }
  },
  {
    id: 'item-11',
    name: '대형 냉장고',
    category: '가전',
    quantity: 1,
    weight: 120,
    volume: 1.2,
    dimensions: { width: 90, height: 180, depth: 80 }
  },
  {
    id: 'item-12',
    name: '3인용 소파',
    category: '가구',
    quantity: 1,
    weight: 80,
    volume: 4.0,
    dimensions: { width: 220, height: 85, depth: 95 }
  },
  {
    id: 'item-13',
    name: 'TV',
    category: '전자기기',
    quantity: 1,
    weight: 25,
    volume: 0.3,
    dimensions: { width: 140, height: 80, depth: 10 }
  },
  {
    id: 'item-14',
    name: '식탁 세트',
    category: '가구',
    quantity: 1,
    weight: 50,
    volume: 2.0,
    dimensions: { width: 150, height: 75, depth: 90 }
  },
  {
    id: 'item-15',
    name: '이삿짐 박스 (대)',
    category: '박스',
    quantity: 20,
    weight: 15,
    volume: 0.125
  }
];

// ========================================
// Mock 2D 레이아웃 데이터
// ========================================
const mockLayout2D1: Layout2DData = {
  roomWidth: 5.0,
  roomHeight: 4.0,
  roomType: '거실',
  items: [
    { itemId: 'item-1', x: 0.5, y: 0.5, rotation: 0, width: 1.6, height: 2.0 },
    { itemId: 'item-2', x: 3.0, y: 0.5, rotation: 0, width: 0.7, height: 0.7 },
    { itemId: 'item-3', x: 0.5, y: 2.8, rotation: 0, width: 2.0, height: 0.9 }
  ],
  walls: [
    { x1: 0, y1: 0, x2: 5, y2: 0 },
    { x1: 5, y1: 0, x2: 5, y2: 4 },
    { x1: 5, y1: 4, x2: 0, y2: 4 },
    { x1: 0, y1: 4, x2: 0, y2: 0 }
  ],
  doors: [{ x: 2, y: 4, width: 0.9 }]
};

const mockLayout2D2: Layout2DData = {
  roomWidth: 3.5,
  roomHeight: 3.0,
  roomType: '원룸',
  items: [
    { itemId: 'item-6', x: 0.3, y: 0.3, rotation: 0, width: 1.0, height: 2.0 },
    { itemId: 'item-7', x: 2.5, y: 0.3, rotation: 0, width: 0.6, height: 0.65 },
    { itemId: 'item-8', x: 0.3, y: 2.5, rotation: 90, width: 1.5, height: 0.6 }
  ],
  walls: [
    { x1: 0, y1: 0, x2: 3.5, y2: 0 },
    { x1: 3.5, y1: 0, x2: 3.5, y2: 3 },
    { x1: 3.5, y1: 3, x2: 0, y2: 3 },
    { x1: 0, y1: 3, x2: 0, y2: 0 }
  ],
  doors: [{ x: 1.5, y: 3, width: 0.8 }]
};

const mockLayout2D3: Layout2DData = {
  roomWidth: 6.0,
  roomHeight: 5.0,
  roomType: '거실',
  items: [
    { itemId: 'item-10', x: 0.5, y: 0.5, rotation: 0, width: 2.0, height: 2.0 },
    { itemId: 'item-11', x: 4.5, y: 0.5, rotation: 0, width: 0.9, height: 0.8 },
    { itemId: 'item-12', x: 0.5, y: 3.5, rotation: 0, width: 2.2, height: 0.95 },
    { itemId: 'item-13', x: 3.0, y: 3.0, rotation: 0, width: 1.4, height: 0.8 }
  ],
  walls: [
    { x1: 0, y1: 0, x2: 6, y2: 0 },
    { x1: 6, y1: 0, x2: 6, y2: 5 },
    { x1: 6, y1: 5, x2: 0, y2: 5 },
    { x1: 0, y1: 5, x2: 0, y2: 0 }
  ],
  doors: [{ x: 2.5, y: 5, width: 1.0 }]
};

// ========================================
// Mock 3D 레이아웃 데이터
// ========================================
const mockLayout3D1: Layout3DData = {
  roomDimensions: { width: 5.0, height: 2.5, depth: 4.0 },
  roomType: '거실',
  items: [
    {
      itemId: 'item-1',
      position: { x: 0.5, y: 0.3, z: 0.5 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1.6, y: 0.3, z: 2.0 }
    },
    {
      itemId: 'item-2',
      position: { x: 3.0, y: 0, z: 0.5 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 0.7, y: 1.8, z: 0.7 }
    }
  ],
  cameraPosition: { x: 3, y: 3, z: 5 },
  lighting: { ambientIntensity: 0.4, directionalIntensity: 0.8 }
};

const mockLayout3D2: Layout3DData = {
  roomDimensions: { width: 3.5, height: 2.4, depth: 3.0 },
  roomType: '원룸',
  items: [
    {
      itemId: 'item-6',
      position: { x: 0.3, y: 0.3, z: 0.3 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1.0, y: 0.3, z: 2.0 }
    }
  ],
  cameraPosition: { x: 2, y: 2.5, z: 4 },
  lighting: { ambientIntensity: 0.5, directionalIntensity: 0.7 }
};

const mockLayout3D3: Layout3DData = {
  roomDimensions: { width: 6.0, height: 2.6, depth: 5.0 },
  roomType: '거실',
  items: [
    {
      itemId: 'item-10',
      position: { x: 0.5, y: 0.3, z: 0.5 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 2.0, y: 0.3, z: 2.0 }
    },
    {
      itemId: 'item-12',
      position: { x: 0.5, y: 0, z: 3.5 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 2.2, y: 0.85, z: 0.95 }
    }
  ],
  cameraPosition: { x: 4, y: 3, z: 6 },
  lighting: { ambientIntensity: 0.4, directionalIntensity: 0.9 }
};

// ========================================
// 임시 목업 데이터
// ========================================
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
      imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=2340&auto=format&fit=crop',
      requestType: 'auction' as const,
      items: mockItems1,
      layout2D: mockLayout2D1,
      layout3D: mockLayout3D1,
      totalWeight: mockItems1.reduce((sum, item) => sum + (item.weight * item.quantity), 0),
      totalVolume: mockItems1.reduce((sum, item) => sum + (item.volume * item.quantity), 0),
      recommendedTruckSize: '1톤',
      moveType: 'home' as const,
      floors: { from: 3, to: 5 },
      hasElevator: { from: true, to: false },
      specialRequests: '무거운 가구가 있어서 작업자 2명 이상 필요할 것 같습니다. 도착지에 엘리베이터가 없어서 계단 이용 부탁드립니다.'
    },
    {
      id: 'Q002',
      userName: 'David Lee',
      userEmail: 'david@email.com',
      address: '456 Oak Avenue, Busan',
      moveDate: '2024-11-20',
      status: 'sent' as const,
      requestDate: '2024-10-18',
      imageUrl: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=2348&auto=format&fit=crop',
      requestType: 'direct' as const,
      items: mockItems2,
      layout2D: mockLayout2D2,
      layout3D: mockLayout3D2,
      totalWeight: mockItems2.reduce((sum, item) => sum + (item.weight * item.quantity), 0),
      totalVolume: mockItems2.reduce((sum, item) => sum + (item.volume * item.quantity), 0),
      recommendedTruckSize: '다마스 (0.5톤)',
      moveType: 'small' as const,
      floors: { from: 2, to: 1 },
      hasElevator: { from: false, to: false },
      specialRequests: '소형 이사이며, 짐이 많지 않습니다. 빠른 작업 부탁드립니다.'
    },
    {
      id: 'Q003',
      userName: 'Emily Chen',
      userEmail: 'emily@email.com',
      address: '789 Pine Lane, Incheon',
      moveDate: '2024-11-10',
      status: 'accepted' as const,
      requestDate: '2024-10-15',
      imageUrl: 'https://images.unsplash.com/photo-1556912173-46c336c7fd55?q=80&w=2340&auto=format&fit=crop',
      requestType: 'auction' as const,
      items: mockItems3,
      layout2D: mockLayout2D3,
      layout3D: mockLayout3D3,
      totalWeight: mockItems3.reduce((sum, item) => sum + (item.weight * item.quantity), 0),
      totalVolume: mockItems3.reduce((sum, item) => sum + (item.volume * item.quantity), 0),
      recommendedTruckSize: '2.5톤',
      moveType: 'home' as const,
      floors: { from: 10, to: 8 },
      hasElevator: { from: true, to: true },
      specialRequests: '포장 서비스도 함께 요청드립니다. 깨지기 쉬운 물건이 많아서 조심스럽게 다뤄주세요.'
    }
  ] as ExtendedQuote[],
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
  const [selectedQuote, setSelectedQuote] = useState<ExtendedQuote | null>(null);

  // 💡 API 연동을 위한 상태 추가
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [estimateRequests, setEstimateRequests] = useState<VendorEstimateListResponse[]>([]);

  // 💡 API 또는 Mock 데이터를 가져오는 함수
  useEffect(() => {
    if (isAuthenticated && user && user.role === 'VENDOR') {
      console.log("📊 파트너 대시보드 데이터 로딩 시작:", user?.name);

      if (USE_MOCK_DATA) {
        // Mock 데이터 사용
        console.log("✅ Mock 데이터 사용 중");
        setDashboardData(mockDashboardData);
      } else {
        // 실제 API 호출
        console.log("🌐 실제 API 호출 시작");
        fetchVendorData();
      }
    }
  }, [isAuthenticated, user]);

  // 💡 실제 API 호출 함수
  const fetchVendorData = async () => {
    setIsLoadingData(true);
    setApiError(null);

    try {
      // 1. 견적 요청 목록 조회
      console.log("🔄 견적 요청 목록 조회 중...");
      const estimates = await getVendorEstimates();
      setEstimateRequests(estimates);
      console.log("✅ 견적 요청 목록 조회 성공:", estimates.length, "개");

      // 2. 대시보드 통계 조회
      console.log("🔄 대시보드 통계 조회 중...");
      const dashboard = await getVendorDashboard();
      console.log("✅ 대시보드 통계 조회 성공:", dashboard);

      // 3. 데이터 변환 및 설정 (Mock 데이터 형식에 맞게)
      // TODO: 백엔드 응답을 ExtendedQuote 형식으로 변환하는 로직 추가
      setDashboardData({
        ...mockDashboardData,
        totalQuotesSent: dashboard.totalQuotesSent || 0,
        averageRating: dashboard.averageRating || 0,
        totalReviews: dashboard.totalReviews || 0,
        conversionRate: dashboard.acceptedQuotes || 0,
      });

    } catch (error: any) {
      console.error("❌ 데이터 로딩 실패:", error);
      console.error("❌ 에러 상세:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText
      });

      const errorMessage = error.response?.data?.message
        || error.message
        || "데이터를 불러오는데 실패했습니다.";

      setApiError(`[${error.response?.status || 'Network Error'}] ${errorMessage}`);
    } finally {
      setIsLoadingData(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-20 min-h-screen flex flex-col justify-center items-center bg-[#F8FAFC]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6366F1] mb-4"></div>
        <p className="text-lg text-[#1E293B]">인증 정보를 확인 중입니다...</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="text-center py-20 min-h-screen flex flex-col justify-center items-center bg-[#F8FAFC]">
        <p className="text-lg text-[#1E293B]">로그인이 필요한 페이지입니다.</p>
        <Link href="/login" className="text-[#6366F1] hover:underline mt-4 inline-block">로그인 페이지로 이동</Link>
      </div>
    );
  }

  // 💡 데이터 로딩 중일 때
  if (isLoadingData) {
    return (
      <main className="flex-1 px-4 py-8 md:px-10 lg:px-20 xl:px-40 bg-[#F8FAFC] min-h-screen">
        <div className="mx-auto max-w-7xl">
          <div className="text-center py-20 flex flex-col justify-center items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6366F1] mb-4"></div>
            <p className="text-lg text-[#1E293B]">데이터를 불러오는 중입니다...</p>
          </div>
        </div>
      </main>
    );
  }

  // 💡 API 에러 발생 시
  if (apiError) {
    return (
      <main className="flex-1 px-4 py-8 md:px-10 lg:px-20 xl:px-40 bg-[#F8FAFC] min-h-screen">
        <div className="mx-auto max-w-7xl">
          <div className="text-center py-20 flex flex-col justify-center items-center">
            <div className="mb-6 text-red-500">
              <svg className="w-16 h-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-[#1E293B] mb-2">데이터를 불러오는데 실패했습니다</p>
            <p className="text-sm text-[#64748B] mb-6">{apiError}</p>
            <SSoKButton onClick={() => window.location.reload()}>
              다시 시도
            </SSoKButton>
            <SSoKButton
              variant="ghost"
              onClick={() => {
                // Mock 데이터로 전환하는 임시 방법
                window.location.href = '/partnerMyPage?mock=true';
              }}
              className="mt-2"
            >
              Mock 데이터로 보기
            </SSoKButton>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 px-4 py-8 md:px-10 lg:px-20 xl:px-40 bg-[#F8FAFC] min-h-screen">
      <div className="mx-auto max-w-7xl">
        {/* 헤더 섹션 */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h2 className="text-4xl font-bold tracking-tighter text-[#1E293B]">Partner Dashboard</h2>
            <p className="text-[#64748B] mt-2">업체 관리 및 현황 확인</p>
          </div>
          <SSoKButton 
            variant="ghost"
            onClick={() => setIsEditingProfile(true)}
            className="flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            업체 정보 수정
          </SSoKButton>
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

        {/* 견적 목록 */}
        {showQuoteList && (
          <div className="mb-8">
            <SSoKCard>
              <h3 className="text-xl font-bold text-[#1E293B] mb-4">견적 요청 목록</h3>
              <div className="space-y-3">
                {dashboardData.quotes.map((quote) => (
                  <div
                    key={quote.id}
                    className="flex items-center justify-between p-4 border border-[#E5E7EB] rounded-lg hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                    onClick={() => setSelectedQuote(quote)}
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={quote.imageUrl}
                        alt={quote.userName}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-medium text-[#1E293B]">{quote.userName}</p>
                        <p className="text-sm text-[#64748B]">{quote.address}</p>
                        <p className="text-xs text-[#64748B] mt-1">이사일: {quote.moveDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right mr-4">
                        <p className="text-sm font-medium text-[#1E293B]">{quote.items.length}개 물품</p>
                        <p className="text-xs text-[#64748B]">{quote.recommendedTruckSize}</p>
                      </div>
                      <SSoKBadge variant={
                        quote.status === 'pending' ? 'warning' :
                        quote.status === 'sent' ? 'info' :
                        quote.status === 'accepted' ? 'success' : 'default'
                      }>
                        {quote.status === 'pending' && '대기중'}
                        {quote.status === 'sent' && '발송완료'}
                        {quote.status === 'accepted' && '수락됨'}
                        {quote.status === 'rejected' && '거절됨'}
                      </SSoKBadge>
                      <svg className="w-5 h-5 text-[#64748B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                ))}
              </div>
            </SSoKCard>
          </div>
        )}

        {/* 선택된 견적 상세 모달 */}
        {selectedQuote && (
          <QuoteManagement
            quote={selectedQuote}
            onClose={() => setSelectedQuote(null)}
            onSubmitSuccess={() => {
              // 견적 제출 성공 시 데이터 다시 불러오기
              if (!USE_MOCK_DATA) {
                fetchVendorData();
              }
            }}
          />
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