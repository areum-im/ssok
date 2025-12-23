"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { getMySentQuotes } from "@/app/api/vendorService";
import { SentQuoteResponse } from "@/types";
import PartnerQuotes from "./PartnerQuotes";
import Link from "next/link";
export default function QuotesPage() {
    const { user, isAuthenticated } = useAuth();

    // 데이터 상태
    const [sentQuotes, setSentQuotes] = useState<SentQuoteResponse[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // 데이터 가져오기
    const fetchQuotes = useCallback(async () => {
        if (!isAuthenticated || !user || user.role !== 'VENDOR') return;
        try {
            setIsLoading(true);
            const quotes = await getMySentQuotes();
            setSentQuotes(quotes);
        } catch (error) {
            console.error('견적서 로드 실패:', error);
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, user]);
    useEffect(() => {
        fetchQuotes();
    }, [fetchQuotes]);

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
    // 로딩 중일 때도 빈 데이터로 컴포넌트 렌더링 (로딩 UI 제거)
    // if (isLoading) return <div>로딩 중...</div>;

    // 상태 라벨 변환 함수
    function getStatusLabel(status: string): string {
        const labels: Record<string, string> = {
            'PENDING': '대기중',
            'REQUESTED': '대기중',
            'ACCEPTED': '수락됨',
            'SELECTED': '수락됨',
            'REJECTED': '거절됨',
            'CANCELED': '거절됨',
            'COMPLETED': '완료됨',
            'MOVE_COMPLETED': '이사 완료',
            'BALANCE_PAID': '정산 완료'
        };
        return labels[status] || status;
    }

    // API 데이터를 UI 형식으로 변환
    const transformedQuotes = sentQuotes.map(quote => ({
        // 실제 API 데이터 매핑
        id: quote.quoteId,
        estimateRequestId: quote.estimateRequestId, // 견적 요청 ID (백엔드 필드명과 일치)
        customer: quote.customerName,
        location: `${quote.fromAddress} → ${quote.toAddress}`,
        moveDate: quote.moveDate,
        amount: `₩${quote.quotePrice.toLocaleString()}`,
        status: quote.status.toLowerCase() as 'pending' | 'accepted' | 'rejected',
        statusLabel: getStatusLabel(quote.status),
        submittedAt: quote.quotedAtFormatted || '최근',
        floorPlanName: quote.layoutName,
        estimatedTime: quote.estimatedDuration || '4-6시간',

        // API에 없는 필드 - UI용 Mock 데이터
        description: quote.additionalRequests || '기본 이사 서비스',
        workers: quote.workersCount || 3, // API 데이터 사용, 없으면 기본값 3

        // 추가 필드 매핑
        requestMethod: quote.requestMethod,
        vendorMessage: quote.vendorMessage,
        additionalRequests: quote.additionalRequests || '',
        totalVolume: quote.totalVolume || 0,
        estimatedTrucks: quote.estimatedTrucks || '',
        distanceKm: quote.distanceKm || 0,
        fromBuildingInfo: quote.fromBuildingInfo || null,
        toBuildingInfo: quote.toBuildingInfo || null,
    }));

    return <PartnerQuotes quotes={transformedQuotes} onQuotesRefresh={fetchQuotes} />;
}