"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function PartnerMyPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    // 파트너 대시보드로 리다이렉트
    if (isAuthenticated && user?.role === 'VENDOR') {
      router.replace('/partnerDashboard');
    } else if (!isAuthenticated) {
      router.replace('/login');
    } else {
      router.replace('/userMyPage');
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="w-full min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <p className="text-lg text-muted-foreground">페이지를 이동하는 중...</p>
      </div>
    </div>
  );
}
