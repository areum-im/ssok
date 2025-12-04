import React, { useState, useEffect } from 'react';
import MainPage from './pages/MainPage';
import FloorPlan from './pages/FloorPlan';
import QuoteRequest from './pages/QuoteRequest';
import MyPage from './pages/MyPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<'main' | 'floor-plan' | 'quote-request' | 'mypage'>('main');

  useEffect(() => {
    // Custom event listener for navigation
    const handleNavigation = (e: any) => {
      setCurrentPage(e.detail?.page || 'main');
    };

    // URL 기반 초기 페이지 설정
    const path = window.location.pathname;
    if (path === '/mypage') {
      setCurrentPage('mypage');
    } else if (path === '/floor-plan') {
      setCurrentPage('floor-plan');
    } else if (path === '/quote-request') {
      setCurrentPage('quote-request');
    }

    window.addEventListener('navigate', handleNavigation);
    return () => window.removeEventListener('navigate', handleNavigation);
  }, []);

  if (currentPage === 'floor-plan') {
    return <FloorPlan />;
  }

  if (currentPage === 'quote-request') {
    return <QuoteRequest />;
  }

  if (currentPage === 'mypage') {
    return <MyPage />;
  }

  return <MainPage />;
}