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
import { LayoutResponse, EstimateRequestResponse } from '@/types'; // 타입 임포트

// Favorite 타입 정의 (추후 백엔드 연동 시 types/index.ts로 이동)
interface Favorite {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
  addedDate: string;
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
    <div className="w-full">
      <div className="mb-12 flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tighter text-white">Welcome back, {user.name}</h1>
          <p className="mt-2 text-white/60">{user.email}</p>
        </div>
        <button 
          onClick={() => setIsEditingProfile(true)}
          className="flex items-center gap-2 rounded border border-ssok-silver/50 bg-ssok-silver/10 px-4 py-2 text-sm font-bold text-ssok-silver transition-colors hover:bg-ssok-silver/20"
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

      {/* 3D 디자인 목록 */}
      <DesignList
        designs={designs}
        isLoading={isLoadingDesigns}
        onRefresh={fetchDesigns}
      />

      {/* 찜 목록 */}
      <FavoriteList 
        favorites={favorites} 
        onRemove={handleRemoveFavorite}
      />

      {/* 견적 요청 목록 */}
      <QuoteList 
        quotes={quotes} 
        isLoading={isLoadingQuotes}
      />
    </div>
  );
}