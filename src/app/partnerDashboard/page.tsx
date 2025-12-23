"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

/**
 * 파트너 대시보드 메인 페이지
 * 통계 개요 및 주요 정보를 표시합니다.
 */
export default function PartnerDashboardPage() {
    const { user, isAuthenticated } = useAuth();

    // 인증되지 않은 경우
    if (!isAuthenticated || !user) {
        return (
            <div className="w-full min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <p className="text-lg text-muted-foreground">로그인이 필요한 페이지입니다.</p>
                    <Link href="/login" className="text-primary hover:underline mt-4 inline-block">
                        로그인 페이지로 이동
                    </Link>
                </div>
            </div>
        );
    }

    // VENDOR 권한이 아닌 경우
    if (user.role !== 'VENDOR') {
        return (
            <div className="w-full min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <p className="text-lg text-muted-foreground">업체 회원 전용 페이지입니다.</p>
                    <Link href="/userMyPage" className="text-primary hover:underline mt-4 inline-block">
                        일반 마이페이지로 이동
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="space-y-6">
                {/* 헤더 */}
                <div>
                    <h1 className="text-3xl font-bold text-foreground">대시보드</h1>
                    <p className="text-muted-foreground mt-2">
                        환영합니다, {user.companyName || user.name}님!
                    </p>
                </div>

                {/* 임시 컨텐츠 (데이터 연결 전) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-card p-6 rounded-xl border border-border">
                        <h3 className="text-lg font-semibold mb-2">통계 1</h3>
                        <p className="text-muted-foreground">데이터 연결 예정</p>
                    </div>
                    <div className="bg-card p-6 rounded-xl border border-border">
                        <h3 className="text-lg font-semibold mb-2">통계 2</h3>
                        <p className="text-muted-foreground">데이터 연결 예정</p>
                    </div>
                    <div className="bg-card p-6 rounded-xl border border-border">
                        <h3 className="text-lg font-semibold mb-2">통계 3</h3>
                        <p className="text-muted-foreground">데이터 연결 예정</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
