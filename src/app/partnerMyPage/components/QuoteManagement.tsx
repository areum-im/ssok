'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface Quote {
  id: string;
  userName: string;
  userEmail: string;
  address: string;
  moveDate: string;
  status: 'pending' | 'sent' | 'accepted' | 'rejected';
  requestDate: string;
  imageUrl: string;
}

interface QuoteManagementProps {
  quotes: Quote[];
}

export default function QuoteManagement({ quotes }: QuoteManagementProps) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'sent' | 'accepted' | 'rejected'>('all');

  // 상태별 필터링
  const filteredQuotes = filter === 'all' 
    ? quotes 
    : quotes.filter(q => q.status === filter);

  // 상태별 스타일
  const getStatusBadge = (status: Quote['status']) => {
    const styles = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      sent: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      accepted: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30'
    };
    const labels = {
      pending: '대기중',
      sent: '발송완료',
      accepted: '수락됨',
      rejected: '거절됨'
    };
    return { style: styles[status], label: labels[status] };
  };

  // 상태별 개수 계산
  const statusCounts = {
    all: quotes.length,
    pending: quotes.filter(q => q.status === 'pending').length,
    sent: quotes.filter(q => q.status === 'sent').length,
    accepted: quotes.filter(q => q.status === 'accepted').length,
    rejected: quotes.filter(q => q.status === 'rejected').length
  };

  return (
    <section className="mb-12 animate-fadeIn">
      <div className="rounded-lg bg-black/20 backdrop-blur-sm border border-white/10 overflow-hidden">
        {/* 헤더 */}
        <div className="p-6 border-b border-white/10">
          <h3 className="text-2xl font-bold text-white mb-4">견적 관리</h3>
          
          {/* 필터 탭 */}
          <div className="flex flex-wrap gap-2">
            {(['all', 'pending', 'sent', 'accepted', 'rejected'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === status
                    ? 'bg-ssok-silver text-black'
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                {status === 'all' ? '전체' : getStatusBadge(status).label}
                <span className="ml-2 text-xs opacity-70">
                  ({statusCounts[status]})
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 견적 목록 */}
        <div className="divide-y divide-white/10">
          {filteredQuotes.length === 0 ? (
            <div className="p-12 text-center text-white/40">
              해당하는 견적이 없습니다.
            </div>
          ) : (
            filteredQuotes.map((quote) => {
              const statusInfo = getStatusBadge(quote.status);
              return (
                <div 
                  key={quote.id} 
                  className="p-6 hover:bg-white/5 transition-colors"
                >
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* 이미지 */}
                    <div className="relative w-full md:w-48 h-48 md:h-32 rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={quote.imageUrl}
                        alt={quote.address}
                        fill
                        className="object-cover"
                      />
                    </div>

                    {/* 정보 */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="text-lg font-bold text-white">{quote.userName}</h4>
                            <p className="text-sm text-white/60">{quote.userEmail}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusInfo.style}`}>
                            {statusInfo.label}
                          </span>
                        </div>
                        
                        <div className="space-y-1 text-sm text-white/70">
                          <p className="flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {quote.address}
                          </p>
                          <p className="flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            이사 예정일: {quote.moveDate}
                          </p>
                          <p className="flex items-center gap-2 text-white/50">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            요청일: {quote.requestDate}
                          </p>
                        </div>
                      </div>

                      {/* 액션 버튼 */}
                      <div className="flex gap-3 mt-4">
                        <button className="flex-1 px-4 py-2 rounded bg-ssok-silver text-black text-sm font-bold hover:opacity-90 transition-opacity">
                          상세보기
                        </button>
                        {quote.status === 'pending' && (
                          <button className="flex-1 px-4 py-2 rounded border border-ssok-silver/50 bg-ssok-silver/10 text-ssok-silver text-sm font-bold hover:bg-ssok-silver/20 transition-colors">
                            견적 보내기
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
