// 이 페이지는 사용자 데이터에 따라 동적으로 내용이 바뀌므로 클라이언트 컴포넌트로 선언합니다.
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import DesignList from './components/DesignList';
import QuoteList from './components/QuoteList';
import FavoriteList from './components/favoriteList'
import ProfileEdit from './components/profileEdit';

// 데이터 타입 정의
interface Design {
  id: number;
  title: string;
  lastUpdated: string;
  imageUrl: string;
}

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
  const [designs, setDesigns] = useState<Design[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  useEffect(() => {
    // [백엔드 연동] TODO: 마이페이지 데이터 API 호출
    // ------------------------------------------------------------------
    // 1. 사용자가 로그인한 상태인지 확인합니다. (isAuthenticated === true)
    // 2. 로그인 상태라면, 백엔드에 현재 사용자의 데이터를 요청합니다.
    //    (예: GET /api/users/me/designs, GET /api/users/me/quotes, GET /api/users/me/favorites)
    //    요청 시, AuthContext에서 관리하던 인증 토큰을 헤더에 담아 보냅니다.
    // 3. 백엔드로부터 받은 디자인 목록, 견적 목록, 찜 목록 데이터로
    //    setDesigns, setQuotes, setFavorites 함수를 호출하여 상태를 업데이트합니다.
    // ------------------------------------------------------------------

    if (isAuthenticated) {
      // 현재는 가상(Mock) 데이터를 사용하여 상태를 업데이트합니다.
      const mockDesigns = [
        { id: 1, title: 'Living Room Concept', lastUpdated: '2 days ago', imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=2187&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
        { id: 2, title: 'Downtown Apartment', lastUpdated: '1 week ago', imageUrl: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?q=80&w=2340&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
        { id: 3, title: 'Minimalist Bedroom', lastUpdated: '3 weeks ago', imageUrl: 'https://images.unsplash.com/photo-1571508601936-6ca847b47ae4?q=80&w=2187&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
      ];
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
      setDesigns(mockDesigns);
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

      {/* 디자인 목록 */}
      <DesignList designs={designs} />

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