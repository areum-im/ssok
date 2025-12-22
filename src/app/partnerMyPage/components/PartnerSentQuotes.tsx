'use client';

import React, { useState } from 'react';
import { Calendar, Home, Clock, Send, X, Box, MapPin, Package } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SentQuoteResponse } from '@/types';
import SentQuoteDetailView from './SentQuoteDetailView';
import { motion, AnimatePresence } from 'framer-motion';

interface PartnerSentQuotesProps {
  quotes: SentQuoteResponse[];
  quoteFilter: 'all' | 'pending' | 'accepted' | 'rejected' | 'completed';
  setQuoteFilter: (filter: 'all' | 'pending' | 'accepted' | 'rejected' | 'completed') => void;
  getStatusBadge: (status: string) => React.ReactNode;
  onQuotesRefresh?: () => void;
}

export default function PartnerSentQuotes({
  quotes,
  quoteFilter,
  setQuoteFilter,
  getStatusBadge,
  onQuotesRefresh
}: PartnerSentQuotesProps) {
  const [is3DModalOpen, setIs3DModalOpen] = useState(false);

  // 필터링 로직 개선 - 백엔드 상태값과 필터 값을 매핑
  const baseFilteredQuotes = quoteFilter === 'all'
    ? quotes
    : quotes.filter(q => {
        const status = q.status?.toUpperCase();
        if (quoteFilter === 'pending') {
          return status === 'PENDING' || status === 'REQUESTED';
        } else if (quoteFilter === 'accepted') {
          return status === 'ACCEPTED' || status === 'SELECTED';
        } else if (quoteFilter === 'rejected') {
          return status === 'REJECTED' || status === 'CANCELED';
        } else if (quoteFilter === 'completed') {
          return status === 'COMPLETED';
        }
        return false;
      });

  // 💡 알림 관련 상태를 최상단에 정렬 (ACCEPTED, COMPLETED 등)
  const filteredQuotes = [...baseFilteredQuotes].sort((a, b) => {
    const aStatus = a.status?.toUpperCase();
    const bStatus = b.status?.toUpperCase();

    // 1단계: ACCEPTED/COMPLETED 상태 우선
    const aPriority = ['ACCEPTED', 'SELECTED', 'COMPLETED'].includes(aStatus || '');
    const bPriority = ['ACCEPTED', 'SELECTED', 'COMPLETED'].includes(bStatus || '');

    if (aPriority && !bPriority) return -1;
    if (!aPriority && bPriority) return 1;

    // 2단계: 같은 우선순위 내에서는 최신순
    const aDate = new Date(a.quotedAt || 0);
    const bDate = new Date(b.quotedAt || 0);
    return bDate.getTime() - aDate.getTime();
  });

  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);

  const selectedQuote = selectedQuoteId
    ? filteredQuotes.find(q => q.quoteId === selectedQuoteId)
    : null;

  return (
    <div className="space-y-4 relative">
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
            variant={quoteFilter === 'rejected' ? 'primary' : 'ghost'}
            onClick={() => setQuoteFilter('rejected')}
            size="sm"
          >
            거절됨
          </SSoKButton>
          <SSoKButton
            variant={quoteFilter === 'accepted' ? 'primary' : 'ghost'}
            onClick={() => setQuoteFilter('accepted')}
            size="sm"
          >
            수락됨
          </SSoKButton>
          <SSoKButton
            variant={quoteFilter === 'completed' ? 'primary' : 'ghost'}
            onClick={() => setQuoteFilter('completed')}
            size="sm"
          >
            완료됨
          </SSoKButton>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredQuotes.map((quote) => (
          <SSoKCard key={quote.quoteId} className="p-5 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="text-base mb-1">{quote.layoutName || '견적 요청'}</h3>
                <p className="text-sm text-muted">{quote.customerName}</p>
              </div>
              {getStatusBadge(quote.status)}
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-muted" />
                <span className="text-muted">제출일:</span>
                <span>{quote.quotedAtFormatted || quote.quotedAt?.substring(0, 10) || '-'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Home className="w-4 h-4 text-muted" />
                <span className="text-muted">이사일:</span>
                <span>{quote.moveDate || '-'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-muted" />
                <span className="text-muted">소요시간:</span>
                <span>{quote.estimatedDuration || '-'}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-border/30">
              <p className="text-sm text-muted mb-1">견적 금액</p>
              <p className="text-2xl text-primary mb-3">
                {quote.quotePrice ? quote.quotePrice.toLocaleString() : '0'}원
              </p>

              <div className="flex gap-2">
                <SSoKButton
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setSelectedQuoteId(quote.quoteId)}
                >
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
            {quoteFilter === 'all'
              ? '보낸 견적이 없습니다'
              : `${
                  quoteFilter === 'pending' ? '대기중인' :
                  quoteFilter === 'accepted' ? '수락된' :
                  quoteFilter === 'completed' ? '완료된' :
                  '거절된'
                } 견적이 없습니다`}
          </h3>
          <p className="text-muted text-sm">
            견적 요청을 확인하고 견적을 제출해보세요
          </p>
        </div>
      )}

      {/* 상수 상세 보기 모달/드로어 */}
      <AnimatePresence>
        {selectedQuote && (
          <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
            {/* 백드롭 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedQuoteId(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* 컨텐츠 컨테이너 */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full md:w-[600px] h-[90vh] md:h-[85vh] bg-background rounded-t-2xl md:rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            >
              <SentQuoteDetailView
                quote={selectedQuote}
                onClose={() => setSelectedQuoteId(null)}
                getStatusBadge={getStatusBadge}
                onMoveCompleted={() => {
                  setSelectedQuoteId(null);
                  if (onQuotesRefresh) {
                    onQuotesRefresh();
                  }
                }}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
