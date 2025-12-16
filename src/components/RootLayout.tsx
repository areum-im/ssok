"use client"; // usePathname을 사용하기 위해 클라이언트 컴포넌트로 선언

import Header from "./Header";
import Footer from "./Footer";
import { usePathname } from "next/navigation"; // usePathname 훅을 가져옵니다.
import ErrorBoundary from "./ErrorBoundary";
import PartnerHeader from "./PartnerHeader";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // 에디터 페이지에서는 Footer를 숨깁니다.
  // 웹뷰 페이지에서는 Header와 Footer를 모두 숨깁니다.
  const isWebView = pathname?.startsWith("/webview");
  const showFooter = pathname !== "/editor" && !isWebView;
  const showHeader = !isWebView;

  // 파트너 페이지 여부 확인 추가
  const isPartnerPage = pathname?.startsWith("/partnerMyPage") || pathname?.startsWith("/partnerDashboard");
  const showHeader = !isPartnerPage;
  // main 태그의 패딩을 조건부로 적용
  return (
    <ErrorBoundary>
      <div className="flex flex-col min-h-screen">
        {showHeader && <Header />}
        {!showHeader && <PartnerHeader />}
        <main className={`flex-1 ${isPartnerPage ? "pt-4" : "pt-20"}`}>{children}</main>
        {/* Footer를 DOM에서 제거하는 대신 hidden 클래스로 제어합니다. */}
        <div className={showFooter ? "" : "hidden"}>
          <Footer />
        </div>
      </div>
    </ErrorBoundary>
  );
}