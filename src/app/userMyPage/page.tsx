// 이 페이지는 사용자 데이터에 따라 동적으로 내용이 바뀌므로 클라이언트 컴포넌트로 선언합니다.
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import DesignList from './components/DesignList';
import QuoteList from './components/QuoteList';
import FavoriteList from './components/favoriteList';
import ProfileEdit from './components/profileEdit';
import { getLayouts } from '@/app/api/layoutService';
import { getMyEstimateRequests } from '@/app/api/requestService'; // 견적 요청 목록 API 임포트
import { EstimateRequestResponse } from '@/types/request';
import { LayoutResponse } from '@/types';

// Favorite 타입 정의 (추후 백엔드 연동 시 types/index.ts로 이동)
interface Favorite {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
  addedDate: string;
}

// SectionCard 컴포넌트 타입 정의
interface SectionCardProps {
  icon: string;
  title: string;
  count?: number;
  isActive: boolean;
  onClick: () => void;
}

// SectionCard 컴포넌트
function SectionCard({ icon, title, count, isActive, onClick }: SectionCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const shouldExpand = isActive || isHovered;

  return (
    <button
      onClick={onClick}
      onMouseEnter={(e) => {
        setIsHovered(true);
        if (isActive && e.currentTarget instanceof HTMLElement) {
          e.currentTarget.style.background = 'linear-gradient(90deg, #926CE0, #5F39CA)';
        }
      }}
      onMouseLeave={(e) => {
        setIsHovered(false);
        if (isActive && e.currentTarget instanceof HTMLElement) {
          e.currentTarget.style.background = 'linear-gradient(90deg, #D360F0, #6841E3)';
        }
      }}
      className={`
        text-left rounded-3xl
        shadow-[0px_2px_8px_rgba(0,0,0,0.2)]
        transition-all duration-300 ease-in-out
        overflow-hidden
        ${isActive
          ? 'text-white'
          : 'bg-[#FAFAFA] hover:bg-[rgba(112,0,227,0.05)]'
        }
        ${shouldExpand ? 'w-full p-6' : 'w-20 h-20 p-4'}
      `}
      style={isActive ? {
        background: 'linear-gradient(90deg, #D360F0, #6841E3)'
      } : {}}
    >
      <div className={`flex items-center ${shouldExpand ? 'gap-4' : 'justify-center'}`}>
        {/* 아이콘 */}
        <span className={`transition-all duration-300 ${shouldExpand ? 'text-3xl' : 'text-2xl'}`}>
          {icon}
        </span>

        {/* 제목 및 카운트 - 펼쳐질 때만 표시 */}
        {shouldExpand && (
          <div className="flex-1 overflow-hidden">
            <h3 className={`font-bold text-lg ${isActive ? 'text-white' : 'text-[#212121]'} whitespace-nowrap`}>
              {title}
            </h3>
            {count !== undefined && (
              <p className={`text-sm mt-1 ${isActive ? 'text-white/90' : 'text-[#5D5753]'}`}>
                {count}개
              </p>
            )}
          </div>
        )}

        {/* 화살표 - 활성이고 펼쳐진 경우만 */}
        {isActive && shouldExpand && (
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        )}
      </div>
    </button>
  );
}

// 사용자 마이페이지 (페이지 컴포넌트)
export default function UserMyPage() {
  const { user, isAuthenticated } = useAuth();
  
  // 3D 디자인(레이아웃) 상태
  const [designs, setDesigns] = useState<LayoutResponse[]>([]);
  const [isLoadingDesigns, setIsLoadingDesigns] = useState(true);

  // 견적 요청 목록 상태
  const [quotes, setQuotes] = useState<EstimateRequestResponse[]>([]);
  const [isLoadingQuotes, setIsLoadingQuotes] = useState(true);

  // 찜 목록 상태 (여전히 Mock 데이터 사용)
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // 활성화된 섹션 상태 (2단 레이아웃용)
  const [activeSection, setActiveSection] = useState<'designs' | 'favorites' | 'quotes'>('designs');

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

  // 견적 요청 목록 데이터 불러오기 함수
  const fetchQuotes = useCallback(async () => {
    try {
      setIsLoadingQuotes(true);
      const quoteData = await getMyEstimateRequests();
      setQuotes(quoteData);
    } catch (error) {
      console.error('내 견적 요청 목록 불러오기 실패:', error);
      setQuotes([]);
    } finally {
      setIsLoadingQuotes(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      // 데이터 병렬로 불러오기
      fetchDesigns();
      fetchQuotes();

      // 찜 목록은 여전히 Mock 데이터 사용 (TODO: 추후 백엔드 연동)
      const mockFavorites = [
        { id: 1, title: 'Modern Sofa Set', category: 'Furniture', imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=2340&auto=format&fit=crop', addedDate: '2024-10-20' },
        { id: 2, title: 'Scandinavian Dining Table', category: 'Furniture', imageUrl: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?q=80&w=2532&auto=format&fit=crop', addedDate: '2024-10-18' },
      ];
      setFavorites(mockFavorites);
    }
  }, [isAuthenticated, fetchDesigns, fetchQuotes]);

  // 찜 목록에서 아이템 제거 핸들러
  const handleRemoveFavorite = (id: number) => {
    // [백엔드 연동] TODO: 찜 목록 삭제 API 호출 (DELETE /api/users/me/favorites/:id)
    setFavorites(favorites.filter(fav => fav.id !== id));
  };

  // 로그인 보호 로직
  if (!isAuthenticated || !user) {
    return (
      <div className="text-center py-20">
        <p className="text-lg">로그인이 필요한 페이지입니다.</p>
        <Link href="/login" className="text-ssok-silver hover:underline mt-4 inline-block">로그인 페이지로 이동</Link>
      </div>
    );
  }

  // JSX 렌더링
  return (
    <div className="w-full min-h-screen bg-[#F5EBE4] p-8">
      <div className="mb-12 flex items-start justify-between bg-[#FAFAFA] rounded-3xl p-8 shadow-[0px_2px_8px_rgba(0,0,0,0.2)]">
        <div>
          <h1 className="text-4xl font-bold tracking-tighter text-[#212121]">Welcome back, {user.name}</h1>
          <p className="mt-2 text-[#5D5753]">{user.email}</p>
        </div>
        <button
          onClick={() => setIsEditingProfile(true)}
          className="flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-[#7000E3] shadow-[0px_2px_8px_rgba(0,0,0,0.2)] transition-all hover:bg-[rgba(112,0,227,0.05)]"
        >
          회원정보 수정
        </button>
      </div>

      {/* 회원정보 수정 모달 */}
      {isEditingProfile && (
        <ProfileEdit
          user={user}
          onClose={() => setIsEditingProfile(false)}
        />
      )}

      {/* 2단 레이아웃 */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 왼쪽 사이드바 */}
        <aside className="w-full lg:w-80 flex-shrink-0">
          <nav className="lg:sticky lg:top-8 flex flex-col gap-3">
            <SectionCard
              icon="🎨"
              title="3D 디자인"
              count={designs.length}
              isActive={activeSection === 'designs'}
              onClick={() => setActiveSection('designs')}
            />
            <SectionCard
              icon="❤️"
              title="찜 목록"
              count={favorites.length}
              isActive={activeSection === 'favorites'}
              onClick={() => setActiveSection('favorites')}
            />
            <SectionCard
              icon="📋"
              title="견적 요청"
              count={quotes.length}
              isActive={activeSection === 'quotes'}
              onClick={() => setActiveSection('quotes')}
            />
            <SectionCard
              icon="👤"
              title="회원정보"
              isActive={false}
              onClick={() => setIsEditingProfile(true)}
            />
          </nav>
        </aside>

        {/* 오른쪽 메인 컨텐츠 */}
        <main className="flex-1 min-w-0">
          {activeSection === 'designs' && (
            <DesignList
              designs={designs}
              isLoading={isLoadingDesigns}
              onRefresh={fetchDesigns}
            />
          )}
          {activeSection === 'favorites' && (
            <FavoriteList
              favorites={favorites}
              onRemove={handleRemoveFavorite}
            />
          )}
          {activeSection === 'quotes' && (
            <QuoteList
              quotes={quotes}
              isLoading={isLoadingQuotes}
            />
          )}
        </main>
      </div>
    </div>
  );
}