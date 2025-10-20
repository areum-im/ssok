// 1. 타입, 폰트, 전역 스타일 및 새로 만든 RootLayout 컴포넌트를 가져옵니다.
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
// 이름 충돌을 피하기 위해 RootLayoutComponent라는 별칭으로 가져옵니다.
import RootLayoutComponent from "@/components/RootLayout";

// 2. 폰트 설정 (이 부분은 Next.js 규칙상 layout.tsx에 남아있어야 합니다)
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 3. 메타데이터 설정 (이 부분도 layout.tsx에 남아있어야 합니다)
export const metadata: Metadata = {
  title: "SSoK",
  description: "3D space design and moving quotes",
};

// 4. Next.js가 인식하는 최상위 RootLayout 함수
// 이제 이 파일은 매우 간단해지며, 실제 구조 렌더링은 RootLayoutComponent에 위임합니다.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  // 폰트 클래스들을 하나의 문자열로 결합합니다.
  const fontClasses = `${geistSans.variable} ${geistMono.variable}`;

  return (
    // 실제 레이아웃을 담당하는 컴포넌트를 렌더링하고,
    // props로 children과 fontClasses를 전달합니다.
    <RootLayoutComponent fontClasses={fontClasses}>
      {children}
    </RootLayoutComponent>
  );
}
