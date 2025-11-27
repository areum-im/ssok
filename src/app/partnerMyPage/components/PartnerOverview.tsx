'use client';

import React from 'react';
import {
  Users,
  Receipt,
  Clock,
  CheckCircle,
  Star,
  Send,
  DollarSign,
  Settings,
  ChevronRight
} from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';

interface PartnerData {
  companyName: string;
  email: string;
  phone: string;
  address: string;
  businessNumber: string;
  rating: number;
  reviewCount: number;
  joinDate: string;
  avatar: string;
}

interface StatsData {
  totalRequests: number;
  pendingRequests: number;
  sentQuotes: number;
  acceptedQuotes: number;
  totalReviews: number;
  monthlyRevenue: number;
}

interface RequestData {
  id: string;
  customerName: string;
  design: string;
  moveType: string;
  fromAddress: string;
  toAddress: string;
  moveDate: string;
  requestDate: string;
  status: string;
  quotesReceived?: number;
}

interface ReviewData {
  id: string;
  customerName: string;
  rating: number;
  date: string;
  content: string;
  helpful: number;
  projectType: string;
  hasReply: boolean;
}

interface PartnerOverviewProps {
  partner: PartnerData;
  stats: StatsData;
  recentRequests: RequestData[];
  recentReviews: ReviewData[];
  onTabChange: (tab: "overview" | "requests" | "sentQuotes" | "reviews" | "settings") => void;
  getStatusBadge: (status: string) => React.ReactNode;
}

export default function PartnerOverview({
  partner,
  stats,
  recentRequests,
  recentReviews,
  onTabChange,
  getStatusBadge
}: PartnerOverviewProps) {
  return (
    <div className="space-y-6">
      {/* 상단 프로필 카드 */}
      <SSoKCard className="p-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-4xl">
            {partner.avatar}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl mb-1">{partner.companyName}</h2>
            <div className="flex items-center gap-3 mb-1">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-warning fill-yellow-400" />
                <span className="text-sm">{partner.rating}</span>
                <span className="text-sm text-muted">({partner.reviewCount}개 리뷰)</span>
              </div>
              <span className="text-muted">•</span>
              <p className="text-sm text-muted">{partner.email}</p>
            </div>
            <p className="text-xs text-muted">가입일: {partner.joinDate}</p>
          </div>
          <button
            onClick={() => onTabChange('settings')}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            <Settings className="w-4 h-4" />
            정보수정
          </button>
        </div>
      </SSoKCard>

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onTabChange('requests')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Receipt className="w-5 h-5 text-primary" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">받은 요청</p>
          <p className="text-3xl">{stats.totalRequests}</p>
        </SSoKCard>

        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onTabChange('requests')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-warning" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">대기중</p>
          <p className="text-3xl">{stats.pendingRequests}</p>
        </SSoKCard>

        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onTabChange('sentQuotes')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Send className="w-5 h-5 text-primary" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">보낸 견적</p>
          <p className="text-3xl">{stats.sentQuotes}</p>
        </SSoKCard>

        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onTabChange('sentQuotes')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-success" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">성사된 거래</p>
          <p className="text-3xl">{stats.acceptedQuotes}</p>
        </SSoKCard>

        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onTabChange('reviews')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
              <Star className="w-5 h-5 text-warning" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">전체 리뷰</p>
          <p className="text-3xl">{stats.totalReviews}</p>
        </SSoKCard>

        <SSoKCard className="p-5 hover:shadow-lg transition-shadow">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-success" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">월 매출</p>
          <p className="text-xl">{(stats.monthlyRevenue / 10000).toFixed(0)}만원</p>
        </SSoKCard>
      </div>

      {/* 최근 활동 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* 최근 견적 요청 */}
        <SSoKCard className="p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg">최근 견적 요청</h3>
            <button
              onClick={() => onTabChange('requests')}
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              전체보기
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3 flex-1">
            {recentRequests.slice(0, 3).map((request) => (
              <div
                key={request.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-accent/20 hover:bg-accent/40 hover:shadow-md transition-all cursor-pointer border border-border/50 h-[72px]"
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{request.design}</p>
                  <p className="text-xs text-muted">{request.customerName} • {request.requestDate}</p>
                </div>
                {getStatusBadge(request.status)}
              </div>
            ))}
          </div>
        </SSoKCard>

        {/* 최근 리뷰 */}
        <SSoKCard className="p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg">최근 리뷰</h3>
            <button
              onClick={() => onTabChange('reviews')}
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              전체보기
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3 flex-1">
            {recentReviews.slice(0, 3).map((review) => (
              <div
                key={review.id}
                className="p-3 rounded-xl bg-accent/20 hover:bg-accent/40 hover:shadow-md transition-all cursor-pointer border border-border/50 h-[72px] flex flex-col justify-center"
              >
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm">{review.customerName}</p>
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-warning fill-yellow-400" />
                    <span className="text-sm">{review.rating}</span>
                  </div>
                </div>
                <p className="text-xs text-muted truncate">{review.content}</p>
              </div>
            ))}
          </div>
        </SSoKCard>
      </div>
    </div>
  );
}
