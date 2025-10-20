// 1. React 및 컴포넌트 가져오기
import React from 'react';
import Header from '@/components/Header'; // 헤더 컴포넌트
import Footer from '@/components/Footer'; // 푸터 컴포넌트
import { AuthProvider } from '@/context/AuthContext'; // 방금 만든 AuthProvider를 가져옵니다.

// 2. RootLayout 컴포넌트의 props 타입을 정의합니다.
interface RootLayoutProps {
  children: React.ReactNode;
  fontClasses: string;
}

// 3. RootLayout 컴포넌트 정의
export default function RootLayout({ children, fontClasses }: RootLayoutProps) {
  return (
    // AuthProvider가 가장 바깥에서 모든 컴포넌트를 감싸도록 합니다.
    <AuthProvider>
      <html lang="ko">
        <head>
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          />
        </head>
        <body
          className={`${fontClasses} antialiased bg-background-dark text-text-dark font-display`}
        >
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow container mx-auto px-6 py-8">
              {children}
            </main>
            <Footer />
          </div>
        </body>
      </html>
    </AuthProvider>
  );
}