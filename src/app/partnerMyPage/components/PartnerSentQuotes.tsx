'use client';

import React, { useState } from 'react';
import { Calendar, Home, Clock, Send, X, Box, MapPin, Package } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SentQuoteResponse } from '@/types';
import dynamic from 'next/dynamic';

// 3D 레이아웃 뷰어 동적 임포트
const PartnerLayout3DViewer = dynamic(() => import('./PartnerLayout3DViewer'), {
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center bg-slate-100 text-muted">3D 뷰어 로딩중...</div>
});

interface PartnerSentQuotesProps {
  quotes: SentQuoteResponse[];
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
  const [selectedQuote, setSelectedQuote] = useState<SentQuoteResponse | null>(null);
  const [is3DModalOpen, setIs3DModalOpen] = useState(false);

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
          <SSoKCard key={quote.quoteId} className="p-5 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="text-base mb-1">{quote.layoutName}</h3>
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
                  onClick={() => setSelectedQuote(quote)}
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

      {/* 상세보기 모달 */}
      {selectedQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-background w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            {/* 헤더 */}
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">{selectedQuote.layoutName}</h2>
                <p className="text-sm text-muted mt-1">{selectedQuote.customerName}</p>
              </div>
              <button
                onClick={() => setSelectedQuote(null)}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 내용 */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* 견적 정보 */}
              <SSoKCard className="p-6">
                <h3 className="text-lg font-semibold mb-4">견적 정보</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted mb-1">견적 금액</p>
                    <p className="text-2xl text-primary font-bold">
                      {selectedQuote.quotePrice?.toLocaleString() || '0'}원
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">상태</p>
                    <div className="mt-1">{getStatusBadge(selectedQuote.status)}</div>
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">제출일</p>
                    <p>{selectedQuote.quotedAtFormatted || selectedQuote.quotedAt?.substring(0, 10) || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">이사일</p>
                    <p>{selectedQuote.moveDate || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">소요시간</p>
                    <p>{selectedQuote.estimatedDuration || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">가능 시간</p>
                    <p>{selectedQuote.availableTime || '-'}</p>
                  </div>
                </div>
                {selectedQuote.vendorMessage && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <p className="text-sm text-muted mb-2">코멘트</p>
                    <p className="text-sm">{selectedQuote.vendorMessage}</p>
                  </div>
                )}
              </SSoKCard>

              {/* 이사 정보 */}
              <SSoKCard className="p-6">
                <h3 className="text-lg font-semibold mb-4">이사 정보</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-primary mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm text-muted mb-1">출발지</p>
                      <p>{selectedQuote.fromAddress || '-'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-primary mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm text-muted mb-1">도착지</p>
                      <p>{selectedQuote.toAddress || '-'}</p>
                    </div>
                  </div>
                  {selectedQuote.additionalRequests && (
                    <div className="flex items-start gap-3">
                      <Package className="w-5 h-5 text-primary mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm text-muted mb-1">추가 요청사항</p>
                        <p>{selectedQuote.additionalRequests}</p>
                      </div>
                    </div>
                  )}
                </div>
              </SSoKCard>

              {/* 3D 도면 */}
              {selectedQuote.layoutId && (
                <SSoKCard className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">도면</h3>
                    <SSoKButton
                      variant="outline"
                      size="sm"
                      onClick={() => setIs3DModalOpen(true)}
                    >
                      <Box className="w-4 h-4 mr-2" />
                      3D 도면 보기
                    </SSoKButton>
                  </div>
                </SSoKCard>
              )}
            </div>

            {/* 하단 액션 버튼 */}
            {selectedQuote.status === 'accepted' && (
              <div className="p-6 border-t border-border">
                <SSoKButton
                  variant="primary"
                  className="w-full"
                  onClick={() => {
                    // TODO: 이사 완료 API 호출
                    alert('이사 완료 처리 기능이 곧 추가됩니다.');
                  }}
                >
                  이사 완료
                </SSoKButton>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3D 도면 모달 */}
      {is3DModalOpen && selectedQuote?.layoutId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-background w-full max-w-6xl h-[80vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Box className="w-5 h-5 text-primary" />
                3D 도면 뷰어
              </h3>
              <button
                onClick={() => setIs3DModalOpen(false)}
                className="p-2 hover:bg-accent rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 relative">
              <PartnerLayout3DViewer layoutId={selectedQuote.layoutId} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
