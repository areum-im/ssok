"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  FileText,
  Clock,
  CheckCircle,
  MessageSquare,
  Settings,
  ChevronRight,
  Building,
} from "lucide-react";
import { SSoKCard } from "@/components/SSoKCard";
import { SSoKButton } from "@/components/design-system/SSoKButton";
import { SSoKBadge } from "@/components/design-system/SSoKBadge";
import { useAuth } from "@/context/AuthContext";
import { getLayouts } from "@/app/api/layoutService";
import {
  fetchReverseAuctions,
  fetchDirectQuotes,
} from "@/app/api/quoteService";
import { getMyReviews } from "@/app/api/reviewService";
import {
  LayoutResponse,
  ReverseAuctionResponse,
  DirectQuoteResponse,
  ReviewResponse,
} from "@/types";

type TabType = "overview" | "designs" | "quotes" | "reviews" | "settings";

interface OverviewTabProps {
  setActiveTab: (tab: TabType) => void;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ setActiveTab }) => {
  const { user, isAuthenticated } = useAuth();

  // 상태 관리
  const [designs, setDesigns] = useState<LayoutResponse[]>([]);
  const [reverseAuctions, setReverseAuctions] = useState<
    ReverseAuctionResponse[]
  >([]);
  const [directQuotes, setDirectQuotes] = useState<DirectQuoteResponse[]>([]);
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 데이터 가져오기
  const fetchData = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      setIsLoading(true);
      const [layoutData, reverseAuctionData, directQuoteData, reviewData] =
        await Promise.all([
          getLayouts(),
          fetchReverseAuctions(),
          fetchDirectQuotes(),
          getMyReviews(),
        ]);

      setDesigns(layoutData);
      setReverseAuctions(reverseAuctionData);
      setDirectQuotes(directQuoteData);
      setReviews(reviewData);
    } catch (error) {
      console.error("데이터를 불러오는 데 실패했습니다:", error);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Combined and sorted quotes for display
  const combinedQuotes = React.useMemo(() => {
    const allQuotes: any[] = [];

    // Add direct quotes
    directQuotes.forEach((quote) => {
      allQuotes.push({
        type: "direct",
        id: quote.id,
        createdAt: quote.quotedAt, // Assuming quotedAt is the creation date for DirectQuote
        companyName: quote.companyName,
        amount: quote.quotePrice,
        status: quote.status,
        designName: null, // Direct quotes don't have a designName in this context
      });
    });

    // Add individual quotes from reverse auctions, if available
    reverseAuctions.forEach((auction) => {
      if (auction.quotes && auction.quotes.length > 0) {
        auction.quotes.forEach((quote) => {
          allQuotes.push({
            type: "reverse_auction_quote", // Indicate it's an actual quote from a reverse auction
            id: quote.id,
            createdAt: quote.createdAt, // Assuming createdAt is the creation date for ReverseAuction quote
            companyName: quote.companyName,
            amount: quote.amount,
            status: quote.status,
            designName: auction.designName, // Add design name for context
          });
        });
      } else {
        // If no quotes yet for a reverse auction, display the auction request itself
        allQuotes.push({
          type: "reverse_auction_request",
          id: auction.id,
          createdAt: auction.createdAt,
          companyName: "역경매 요청: " + auction.designName,
          amount: null, // No specific amount yet
          status: auction.status,
          designName: auction.designName,
        });
      }
    });

    // Sort by createdAt/quotedAt descending (most recent first)
    allQuotes.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return allQuotes;
  }, [directQuotes, reverseAuctions]);

  // 통계 계산
  const stats = {
    totalDesigns: designs.length,
    pendingQuotes: [...reverseAuctions, ...directQuotes].filter(
      (q) =>
        q.status === "WAITING" ||
        q.status === "ACTIVE" ||
        q.status === "PENDING"
    ).length,
    completedQuotes: [...reverseAuctions, ...directQuotes].filter(
      (q) => q.status === "COMPLETED" || q.status === "ACCEPTED"
    ).length,
    totalReviews: reviews.length,
  };

  // 날짜 포맷팅 (ISO Date -> YYYY.MM.DD)
  const formatDate = (isoDate: string) => {
    const date = new Date(isoDate);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}.${month}.${day}`;
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<
      string,
      {
        label: string;
        variant:
          | "default"
          | "primary"
          | "success"
          | "warning"
          | "error"
          | "info";
      }
    > = {
      WAITING: { label: "견적 확인중", variant: "info" }, // ReverseAuction 초기 상태
      PENDING: { label: "견적 확인중", variant: "info" }, // DirectQuote 초기 상태, 역경매 내부 견적 대기
      ACTIVE: { label: "대기중", variant: "warning" }, // ReverseAuction 진행 중, 파트너 견적 제출 대기
      IN_PROGRESS: { label: "진행중", variant: "primary" }, // ReverseAuction 진행 중
      ACCEPTED: { label: "진행중", variant: "primary" }, // 직접/역경매 견적 수락됨
      COMPLETED: { label: "완료", variant: "success" }, // ReverseAuction 완료
      REJECTED: { label: "거절", variant: "error" }, // 견적 거절됨
      default: { label: status, variant: "default" }, // 매핑되지 않은 기타 상태
    };
    const config = statusConfig[status] || statusConfig["default"];
    return <SSoKBadge variant={config.variant}>{config.label}</SSoKBadge>;
  };

  if (isLoading) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        데이터를 불러오는 중...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 상단 프로필 카드 */}
      <SSoKCard className="p-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-4xl">
            {user?.profileImageUrl ? (
              <img
                src={user.profileImageUrl}
                alt="프로필"
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              "👤"
            )}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl mb-1">{user?.name || "사용자"}</h2>
            <p className="text-muted-foreground text-sm">{user?.email || ""}</p>
            <p className="text-muted-foreground text-xs mt-1">
              가입일: {user?.createdAt ? formatDate(user.createdAt) : "-"}
            </p>
          </div>
          <button
            onClick={() => setActiveTab("settings")}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            <Settings className="w-4 h-4" />
            정보수정
          </button>
        </div>
      </SSoKCard>

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SSoKCard
          className="p-5 hover:shadow-lg transition-shadow cursor-pointer"
          onClick={() => setActiveTab("designs")}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary" />
            </div>
          </div>
          <p className="text-muted-foreground text-sm mb-1">3D 도면</p>
          <p className="text-3xl">{stats.totalDesigns}</p>
        </SSoKCard>

        <SSoKCard
          className="p-5 hover:shadow-lg transition-shadow cursor-pointer"
          onClick={() => setActiveTab("quotes")}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-warning" />
            </div>
          </div>
          <p className="text-muted-foreground text-sm mb-1">대기중 견적</p>
          <p className="text-3xl">{stats.pendingQuotes}</p>
        </SSoKCard>

        <SSoKCard
          className="p-5 hover:shadow-lg transition-shadow cursor-pointer"
          onClick={() => setActiveTab("quotes")}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-success" />
            </div>
          </div>
          <p className="text-muted-foreground text-sm mb-1">완료된 견적</p>
          <p className="text-3xl">{stats.completedQuotes}</p>
        </SSoKCard>

        <SSoKCard
          className="p-5 hover:shadow-lg transition-shadow cursor-pointer"
          onClick={() => setActiveTab("reviews")}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-primary" />
            </div>
          </div>
          <p className="text-muted-foreground text-sm mb-1">작성한 리뷰</p>
          <p className="text-3xl">{stats.totalReviews}</p>
        </SSoKCard>
      </div>

      {/* 최근 활동 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* 최근 도면 */}
        <SSoKCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg">최근 도면</h3>
            <button
              onClick={() => setActiveTab("designs")}
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              전체보기
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {designs.length > 0 ? (
              designs.slice(0, 3).map((design) => (
                <div
                  key={design.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-accent/20 hover:bg-accent/40 hover:shadow-md transition-all cursor-pointer border border-border/50"
                >
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center text-2xl">
                    🏠
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{design.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(design.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-6">
                도면이 없습니다
              </p>
            )}
          </div>
        </SSoKCard>

        {/* 최근 견적 */}
        <SSoKCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg">최근 견적</h3>
            <button
              onClick={() => setActiveTab("quotes")}
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              전체보기
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {combinedQuotes.length > 0 ? (
              combinedQuotes.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-accent/20 hover:bg-accent/40 hover:shadow-md transition-all cursor-pointer border border-border/50"
                >
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                    <Building className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">
                      {item.type === "reverse_auction_request"
                        ? item.companyName
                        : item.companyName +
                          (item.designName ? ` (${item.designName})` : "")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.amount
                        ? item.amount.toLocaleString() + "원"
                        : "응답 대기중"}
                    </p>
                  </div>
                  {getStatusBadge(item.status)}
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-6">
                견적이 없습니다
              </p>
            )}
          </div>
        </SSoKCard>
      </div>
    </div>
  );
};

export default OverviewTab;
