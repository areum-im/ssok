// 이 페이지는 사용자 데이터에 따라 동적으로 내용이 바뀌므로 클라이언트 컴포넌트로 선언합니다.
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import DesignList from './components/DesignList';
import QuoteList from './components/QuoteList';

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

// 사용자 마이페이지 (페이지 컴포넌트)
export default function UserMyPage() {
  const { user, isAuthenticated } = useAuth();
  const [designs, setDesigns] = useState<Design[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);

  useEffect(() => {
    // [백엔드 연동] TODO: 마이페이지 데이터 API 호출
    // ------------------------------------------------------------------
    // 1. 사용자가 로그인한 상태인지 확인합니다. (isAuthenticated === true)
    // 2. 로그인 상태라면, 백엔드에 현재 사용자의 데이터를 요청합니다.
    //    (예: GET /api/users/me/designs, GET /api/users/me/quotes)
    //    요청 시, AuthContext에서 관리하던 인증 토큰을 헤더에 담아 보냅니다.
    // 3. 백엔드로부터 받은 디자인 목록과 견적 목록 데이터로
    //    setDesigns, setQuotes 함수를 호출하여 상태를 업데이트합니다.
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
      setDesigns(mockDesigns);
      setQuotes(mockQuotes);
    }
  }, [isAuthenticated]);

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
      <div className="mb-12">
        <h1 className="text-4xl font-bold tracking-tighter text-white">Welcome back, {user.name}</h1>
      </div>

      <DesignList designs={designs} />
      <QuoteList quotes={quotes} />
    </div>
  );
}