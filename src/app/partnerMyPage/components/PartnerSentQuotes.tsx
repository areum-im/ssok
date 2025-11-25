'use client';

import React from 'react';
import { Calendar, Home, Clock, Send } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';

interface QuoteData {
  id: number;
  customerName: string;
  design: string;
  amount: number;
  submitDate: string;
  status: string;
  moveDate: string;
  estimatedDuration: string;
  requestType: string;
}

interface PartnerSentQuotesProps {
  quotes: QuoteData[];
  quoteFilter: 'all' | 'pending' | 'accepted' | 'rejected';
  setQuoteFilter: (filter: 'all' | 'pending' | 'accepted' | 'rejected') => void;
  getStatusBadge: (status: string) => React.ReactNode;
}

export default function PartnerSentQuotes({
  quotes,
  quoteFilter,
  setQuoteFilter,
  getStatusBadge
}: PartnerSentQuotesProps) {
  const filteredQuotes = quoteFilter === 'all'
    ? quotes
    : quotes.filter(q => q.status === quoteFilter);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl">보낸 견적</h2>

        {/* 필터 버튼 */}
        <div className="flex gap-2">
          <SSoKButton
            variant={quoteFilter === 'all' ? 'primary' : 'ghost'}
            onClick={() => setQuoteFilter('all')}
            size="sm"
          >
            전체
          </SSoKButton>
          <SSoKButton
            variant={quoteFilter === 'pending' ? 'primary' : 'ghost'}
            onClick={() => setQuoteFilter('pending')}
            size="sm"
          >
            대기중
          </SSoKButton>
          <SSoKButton
            variant={quoteFilter === 'accepted' ? 'primary' : 'ghost'}
            onClick={() => setQuoteFilter('accepted')}
            size="sm"
          >
            수락됨
          </SSoKButton>
          <SSoKButton
            variant={quoteFilter === 'rejected' ? 'primary' : 'ghost'}
            onClick={() => setQuoteFilter('rejected')}
            size="sm"
          >
            거절됨
          </SSoKButton>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredQuotes.map((quote) => (
          <SSoKCard key={quote.id} className="p-5 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="text-base mb-1">{quote.design}</h3>
                <p className="text-sm text-muted">{quote.customerName}</p>
              </div>
              {getStatusBadge(quote.status)}
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-muted" />
                <span className="text-muted">제출일:</span>
                <span>{quote.submitDate}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Home className="w-4 h-4 text-muted" />
                <span className="text-muted">이사일:</span>
                <span>{quote.moveDate}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-muted" />
                <span className="text-muted">소요시간:</span>
                <span>{quote.estimatedDuration}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-border/30">
              <p className="text-sm text-muted mb-1">견적 금액</p>
              <p className="text-2xl text-primary mb-3">{quote.amount.toLocaleString()}원</p>

              <div className="flex gap-2">
                <SSoKButton variant="outline" size="sm" className="flex-1">
                  상세보기
                </SSoKButton>
                {quote.status === 'accepted' && (
                  <SSoKButton variant="primary" size="sm" className="flex-1">
                    고객 연락
                  </SSoKButton>
                )}
              </div>
            </div>
          </SSoKCard>
        ))}
      </div>

      {filteredQuotes.length === 0 && (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-xl bg-accent/30 flex items-center justify-center mx-auto mb-4">
            <Send className="w-10 h-10 text-muted" />
          </div>
          <h3 className="mb-2">
            {quoteFilter === 'all' ? '보낸 견적이 없습니다' : `${
              quoteFilter === 'pending' ? '대기중인' :
              quoteFilter === 'accepted' ? '수락된' : '거절된'
            } 견적이 없습니다`}
          </h3>
          <p className="text-muted text-sm">
            견적 요청을 확인하고 견적을 제출해보세요
          </p>
        </div>
      )}
    </div>
  );
}
