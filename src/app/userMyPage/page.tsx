'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { 
  User, 
  FileText, 
  Receipt, 
  MessageSquare, 
  Settings,
} from 'lucide-react';
import { SSoKCard } from '@/components/SSoKCard';
import OverviewTab from './components/OverviewTab';
import DesignsTab from './components/DesignsTab';
import QuotesTab from './components/QuotesTab';
import ReviewsTab from './components/ReviewsTab';
import SettingsTab from './components/SettingsTab';
import { getLayouts } from '@/app/api/layoutService';
import { fetchReverseAuctions, fetchDirectQuotes } from '@/app/api/quoteService';
import { LayoutResponse, ReverseAuctionResponse, DirectQuoteResponse } from '@/types';

type TabType = 'overview' | 'designs' | 'quotes' | 'reviews' | 'settings';

export default function UserMyPage() {
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isMobile, setIsMobile] = useState(false);

  // 3D 디자인(레이아웃) 상태
  const [designs, setDesigns] = useState<LayoutResponse[]>([]);
  const [isLoadingDesigns, setIsLoadingDesigns] = useState(true);

  // 견적(Quotes) 상태
  const [reverseAuctions, setReverseAuctions] = useState<ReverseAuctionResponse[]>([]);
  const [directQuotes, setDirectQuotes] = useState<DirectQuoteResponse[]>([]);
  const [isLoadingQuotes, setIsLoadingQuotes] = useState(true);

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 레이아웃 데이터 불러오기 함수
  const fetchDesigns = useCallback(async () => {
    try {
      setIsLoadingDesigns(true);
      const layoutData = await getLayouts();
      setDesigns(layoutData);
    } catch (error) {
      console.error('레이아웃 불러오기 실패:', error);
      setDesigns([]);
    } finally {
      setIsLoadingDesigns(false);
    }
  }, []);

  // 견적 데이터 불러오기 함수
  const fetchQuotes = useCallback(async () => {
    try {
      setIsLoadingQuotes(true);
      const [reverseAuctionData, directQuoteData] = await Promise.all([
        fetchReverseAuctions(),
        fetchDirectQuotes(),
      ]);

      console.log('### 디버깅: fetchReverseAuctions() 결과:', JSON.stringify(reverseAuctionData, null, 2));

      // 백엔드에서 가져온 각 역경매 요청의 quotes 배열이 비어있을 경우 목업 데이터로 대체
      // [백엔드 연동] TODO: 파트너 업체 쪽에서 견적을 보내는 기능이 구현되면, 이 목업 데이터를 제거하고 실제 데이터를 사용해야 합니다.
      const processedReverseAuctions = reverseAuctionData.map(auction => {
        if (!auction.quotes || auction.quotes.length === 0) {
          console.log(`### 디버깅: 역경매 요청 ID ${auction.id}의 quotes가 비어있어 목업 데이터로 대체합니다.`);
          return {
            ...auction,
            quotes: mockReverseAuctionWithQuotes.quotes, // 목업 견적 목록으로 대체
            quotesReceived: mockReverseAuctionWithQuotes.quotes.length, // 받은 견적 수 업데이트
            status: 'ACTIVE' as const, // 상태도 ACTIVE로 변경하여 견적이 도착했음을 표시
          };
        }
        return auction;
      });
      
      setReverseAuctions(processedReverseAuctions);
      setDirectQuotes(directQuoteData);
    } catch (error) {
      console.error('견적 목록을 불러오는 데 실패했습니다:', error);
      setReverseAuctions([]);
      setDirectQuotes([]);
    } finally {
      setIsLoadingQuotes(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchDesigns();
      fetchQuotes();
    }
  }, [isAuthenticated, fetchDesigns, fetchQuotes]);

  // 목업 ReverseAuctionResponse (견적 포함)
  const mockReverseAuctionWithQuotes: ReverseAuctionResponse = {
    id: 'RA001',
    designName: '우리집 거실 이사',
    createdAt: '2025-11-10T10:00:00Z',
    quotesReceived: 3,
    status: 'ACTIVE',
    quotes: [
      {
        id: 'QRA001',
        companyName: '든든 이사',
        amount: 500000,
        createdAt: '2025-11-12T11:00:00Z',
        status: 'PENDING',
        rating: 4.8,
        reviewCount: 120,
        estimatedDuration: '3시간',
        availableTime: '오전',
        includedServices: ['포장', '운반', '정리'],
        additionalServices: ['에어컨 설치', '벽걸이 TV 설치'],
        comment: '고객님의 소중한 짐, 안전하게 옮겨드리겠습니다.',
        certifications: ['친환경 포장', '전문 운반'],
        companyInfo: {
          phone: '010-1234-5678',
          address: '서울시 강남구',
          businessNumber: '123-45-67890',
        },
      },
      {
        id: 'QRA002',
        companyName: '스마트 무빙',
        amount: 520000,
        createdAt: '2025-11-12T12:00:00Z',
        status: 'PENDING',
        rating: 4.7,
        reviewCount: 90,
        estimatedDuration: '3.5시간',
        availableTime: '오후',
        includedServices: ['포장', '운반'],
        additionalServices: ['가구 분해/조립'],
        comment: '합리적인 가격으로 최고의 서비스를 제공합니다.',
        certifications: ['신속 정확'],
        companyInfo: {
          phone: '010-9876-5432',
          address: '서울시 서초구',
          businessNumber: '098-76-54321',
        },
      },
      {
        id: 'QRA003',
        companyName: '행복 이사',
        amount: 550000,
        createdAt: '2025-11-12T13:00:00Z',
        status: 'PENDING',
        rating: 4.9,
        reviewCount: 150,
        estimatedDuration: '4시간',
        availableTime: '오전',
        includedServices: ['포장', '운반', '정리', '청소'],
        additionalServices: [],
        comment: '고객 만족 100%를 목표로 합니다.',
        certifications: ['고객 만족'],
        companyInfo: {
          phone: '010-5678-1234',
          address: '서울시 송파구',
          businessNumber: '456-78-90123',
        },
      },
    ],
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="w-full min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">로그인이 필요한 페이지입니다.</p>
          <Link href="/login" className="text-primary hover:underline mt-4 inline-block">
            로그인 페이지로 이동
          </Link>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview' as TabType, label: '개요', icon: User },
    { id: 'designs' as TabType, label: '내 3D 도면', icon: FileText },
    { id: 'quotes' as TabType, label: '견적 현황', icon: Receipt },
    { id: 'reviews' as TabType, label: '내 리뷰', icon: MessageSquare },
    { id: 'settings' as TabType, label: '회원정보', icon: Settings }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab setActiveTab={setActiveTab} />;
      case 'designs':
        return <DesignsTab designs={designs} isLoading={isLoadingDesigns} onRefresh={fetchDesigns} />;
      case 'quotes':
        return <QuotesTab 
          reverseAuctions={reverseAuctions} 
          directQuotes={directQuotes} 
          isLoading={isLoadingQuotes} 
          onRefresh={fetchQuotes} 
        />;
      case 'reviews':
        return <ReviewsTab />;
      case 'settings':
        return <SettingsTab />;
      default:
        return <OverviewTab setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* 사이드바 (데스크톱) */}
          {!isMobile && (
            <aside className="w-64 flex-shrink-0">
              <div className="sticky top-24">
                <SSoKCard className="p-4">
                  <nav className="space-y-1">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                            activeTab === tab.id
                              ? 'bg-primary text-white shadow-lg'
                              : 'hover:bg-accent/50 text-foreground'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </SSoKCard>
              </div>
            </aside>
          )}

          {/* 메인 콘텐츠 */}
          <main className="flex-1 min-w-0">
            {/* 모바일 탭 */}
            {isMobile && (
              <div className="mb-6 overflow-x-auto">
                <div className="flex gap-2 pb-2">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                          activeTab === tab.id
                            ? 'bg-primary text-white shadow-lg'
                            : 'bg-card hover:bg-accent/50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-sm">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 콘텐츠 영역 */}
            <div className="animate-fadeIn">
              {renderContent()}
            </div>
          </main>
        </div>
      </div>

      {/* CSS 애니메이션 */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}