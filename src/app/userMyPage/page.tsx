// 이 페이지는 사용자 데이터에 따라 동적으로 내용이 바뀌므로 클라이언트 컴포넌트로 선언합니다.
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import DesignList from './components/DesignList';
import QuoteList from './components/QuoteList';
import FavoriteList from './components/favoriteList'
import ProfileEdit from './components/profileEdit';
import { getLayouts } from '@/app/api/layoutService'; // HW가 추가
import { LayoutResponse } from '@/types'; // HW가 추가

// 데이터 타입 정의 (Design 타입은 LayoutResponse로 대체됨 - HW가 수정)

interface Quote {
  id: string;
  date: string;
  status: string;
}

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
  const [designs, setDesigns] = useState<LayoutResponse[]>([]); // HW가 수정 - Design[] → LayoutResponse[]
  const [isLoadingDesigns, setIsLoadingDesigns] = useState(true); // HW가 추가
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // HW가 추가 - 레이아웃 데이터 불러오기 함수 (재사용 가능)
  const fetchDesigns = async () => {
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
  };

  useEffect(() => {
    // HW가 수정 - 실제 백엔드 API 호출로 변경
    if (isAuthenticated) {
      // 레이아웃 데이터 불러오기 (HW가 추가)
      fetchDesigns();

      // 견적 및 찜 목록은 여전히 Mock 데이터 사용 (TODO: 추후 백엔드 연동)
      const mockQuotes = [
        { id: '#12345', date: '2024-01-15', status: 'In Progress' },
        { id: '#67890', date: '2024-02-20', status: 'Confirmed' },
        { id: '#11223', date: '2024-03-25', status: 'Completed' },
      ];
      const mockFavorites = [
        { id: 1, title: 'Modern Sofa Set', category: 'Furniture', imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=2340&auto=format&fit=crop', addedDate: '2024-10-20' },
        { id: 2, title: 'Scandinavian Dining Table', category: 'Furniture', imageUrl: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?q=80&w=2532&auto=format&fit=crop', addedDate: '2024-10-18' },
        { id: 3, title: 'Industrial Pendant Light', category: 'Lighting', imageUrl: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?q=80&w=2340&auto=format&fit=crop', addedDate: '2024-10-15' },
        { id: 4, title: 'Velvet Accent Chair', category: 'Furniture', imageUrl: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?q=80&w=2574&auto=format&fit=crop', addedDate: '2024-10-10' },
      ];
      setQuotes(mockQuotes);
      setFavorites(mockFavorites);
    }
  }, [isAuthenticated]);

  // 찜 목록에서 아이템 제거 핸들러
  const handleRemoveFavorite = (id: number) => {
    // [백엔드 연동] TODO: 찜 목록 삭제 API 호출
    // DELETE /api/users/me/favorites/:id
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

      {/* 디자인 목록 - HW가 수정 */}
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

      {/* 견적 목록 */}
      <QuoteList quotes={quotes} />
    </div>
  );
}