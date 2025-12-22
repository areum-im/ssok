'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSearchParams } from 'next/navigation';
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
import { fetchReverseAuctions, fetchDirectQuotes, selectEstimateQuote } from '@/app/api/quoteService';
import { LayoutResponse, ReverseAuctionResponse, DirectQuoteResponse } from '@/types';

type TabType = 'overview' | 'designs' | 'quotes' | 'reviews' | 'settings';

export default function UserMyPage() {
  const { user, isAuthenticated } = useAuth();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isMobile, setIsMobile] = useState(false);

  // URL 쿼리 파라미터에서 탭 읽기
  useEffect(() => {
    const tab = searchParams.get('tab') as TabType;
    console.log('🔍 URL 쿼리 파라미터 - tab:', tab);
    console.log('🔍 현재 activeTab:', activeTab);
    if (tab && ['overview', 'designs', 'quotes', 'reviews', 'settings'].includes(tab)) {
      console.log('✅ 탭 변경:', tab);
      setActiveTab(tab);
    } else {
      console.log('❌ 유효하지 않은 탭:', tab);
    }
  }, [searchParams]);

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

      // console.log('### 디버깅: fetchReverseAuctions() 결과:', JSON.stringify(reverseAuctionData, null, 2));

      const processedReverseAuctions = reverseAuctionData; // 목업 데이터 대체 로직 제거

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

  // 견적 선택 핸들러
  const handleSelectQuote = useCallback(async (quoteId: string, auctionId: string) => {
    try {
      await selectEstimateQuote(auctionId, quoteId); // 수정: estimateId가 먼저, quoteId가 두 번째
      // 성공 시 견적 목록 새로고침
      await fetchQuotes();
      // 여기에 성공 토스트 메시지 등을 추가할 수 있습니다. (QuotesTab에서 처리되므로 여기서는 생략)
    } catch (error) {
      console.error('견적 선택 실패:', error);
      throw error; // QuotesTab에서 에러를 처리할 수 있도록 다시 던집니다.
      // 여기에 실패 토스트 메시지 등을 추가할 수 있습니다. (QuotesTab에서 처리되므로 여기서는 생략)
    }
  }, [fetchQuotes]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchDesigns();
      fetchQuotes();
    }
  }, [isAuthenticated, fetchDesigns, fetchQuotes]);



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
          onSelectQuote={handleSelectQuote}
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
            <aside className="w-64 flex-shrink-0 border-r border-border/30 pr-6">
              <div className="sticky top-24">
                <SSoKCard className="p-4">
                  <nav className="space-y-1">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === tab.id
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
          <main className="flex-1 min-w-0 pl-2">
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
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${activeTab === tab.id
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