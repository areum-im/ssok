'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Clock } from 'lucide-react';

// API and Type Imports
import { EstimateRequestResponse, QuoteResponse } from '@/types/request';
import { getQuotesForRequest } from '@/app/api/requestService';
import { api } from '@/app/api/authConfig';

// Component Imports
import PageHeader from '../components/quotes/PageHeader';
import RequestInfoSection from '../components/quotes/RequestInfoSection';
import QuoteStatsCards from '../components/quotes/QuoteStatsCards';
import QuoteList from '../components/quotes/QuoteList';
import QuoteDetailPanel from '../components/quotes/QuoteDetailPanel';
import DepositPaidView from '../components/status/DepositPaidView';
import MoveCompletedView from '../components/status/MoveCompletedView';
import BalancePaidView from '../components/status/BalancePaidView';

export default function ResultPage() {
  const params = useParams();
  const requestId = params?.id as string;

  // Data states
  const [requestData, setRequestData] = useState<EstimateRequestResponse | null>(null);
  const [quotes, setQuotes] = useState<QuoteResponse[]>([]);
  const [selectedQuote, setSelectedQuote] = useState<QuoteResponse | null>(null);

  // UI states
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Data fetching effect
  useEffect(() => {
    if (!requestId) return;

    const fetchAllData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // 견적 요청 정보 가져오기
        const estimateResponse = await api.get<EstimateRequestResponse>(
          `/estimates/${requestId}`
        );
        console.log('📦 견적 요청 응답 데이터:', estimateResponse.data);
        console.log('📦 totalVolume:', estimateResponse.data.totalVolume);
        console.log('📦 volumeInfo:', estimateResponse.data.volumeInfo);
        console.log('📦 classifiedTags:', estimateResponse.data.classifiedTags);
        setRequestData(estimateResponse.data);

        // 견적 목록 가져오기
        const quotesData = await getQuotesForRequest(requestId);
        console.log('📋 견적 목록:', quotesData);
        setQuotes(quotesData);
      } catch (err) {
        console.error('데이터를 가져오는 데 실패했습니다.', err);
        setError('데이터를 불러오는 데 실패했습니다.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();
  }, [requestId]);

  // Handle quote selection
  const handleQuoteSelect = (quote: QuoteResponse) => {
    setSelectedQuote(quote);
  };

  // Handle panel close
  const handlePanelClose = () => {
    setSelectedQuote(null);
  };

  // Handle vendor selection (업체 선택 완료 후 호출)
  const handleVendorSelected = async () => {
    // 데이터 다시 불러오기
    try {
      const estimateResponse = await api.get<EstimateRequestResponse>(
        `/estimates/${requestId}`
      );
      setRequestData(estimateResponse.data);

      const quotesData = await getQuotesForRequest(requestId);
      setQuotes(quotesData);
    } catch (err) {
      console.error('데이터 갱신 실패:', err);
    }
  };

  // Main Render Logic
  if (isLoading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <p className="text-[#64748B]">로딩 중...</p>
      </div>
    );
  }

  if (error || !requestData) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <p className="text-red-500">{error || '데이터를 찾을 수 없습니다.'}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <PageHeader status={requestData.status} quoteCount={quotes.length} />

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* 요청 정보 섹션 */}
        <RequestInfoSection requestData={requestData} />

        {/* 상태별 UI 분기 */}
        {requestData.status === 'DEPOSIT_PAID' || requestData.status === 'SELECTED' ? (
          // 선입금 완료 - 이사 대기 중
          <DepositPaidView requestData={requestData} />
        ) : requestData.status === 'MOVE_COMPLETED' ? (
          // 이사 완료 - 잔금 결제
          <MoveCompletedView requestData={requestData} />
        ) : requestData.status === 'BALANCE_PAID' ? (
          // 거래 완료 - 리뷰 작성
          <BalancePaidView requestData={requestData} />
        ) : (
          // 견적 요청 중 또는 견적 확인
          <>
            {/* 견적 대기 상태 */}
            {quotes.length === 0 && (
              <div className="text-center py-20">
                <div className="w-20 h-20 rounded-xl bg-[#7000E3]/10 flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-10 h-10 text-[#7000E3] animate-pulse" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  업체의 답변을 기다리는 중입니다
                </h3>
                <p className="text-gray-500">곧 견적이 도착할 예정입니다. 조금만 기다려주세요!</p>
              </div>
            )}

            {/* 견적 완료 상태 */}
            {quotes.length > 0 && (
              <>
                {/* 견적 현황 */}
                <QuoteStatsCards quotes={quotes} />

                {/* 견적 목록 */}
                <QuoteList
                  quotes={quotes}
                  selectedQuoteId={selectedQuote?.id || null}
                  onQuoteSelect={handleQuoteSelect}
                />

                {/* 안내 메시지 */}
                <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <div>
                    <p className="mb-2 text-sm font-medium text-blue-900">💡 견적 선택 전 확인하세요</p>
                    <ul className="space-y-1 text-blue-700 text-sm">
                      <li>• 견적 금액 외 추가 비용이 발생할 수 있으니 업체에 문의하세요</li>
                      <li>• 업체의 평점과 리뷰를 꼼꼼히 확인하세요</li>
                      <li>• 계약 전 보험 가입 여부를 반드시 확인하세요</li>
                    </ul>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </main>

      {/* 우측 상세 패널 */}
      <QuoteDetailPanel
        quote={selectedQuote}
        onClose={handlePanelClose}
        estimateId={requestId}
        requestStatus={requestData.status}
        onVendorSelected={handleVendorSelected}
      />
    </div>
  );
}
