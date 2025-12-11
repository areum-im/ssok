'use client';

import React, { useState } from 'react';
import {
  Receipt,
  Calendar,
  Layers,
  UserCheck,
  User,
  MapPin,
  Home,
  Package,
  CheckCircle2,
  Send,
  MessageCircle,
  X,
  CheckCircle,
  Clock,
  Box
} from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';
import { SSoKSelect } from '@/components/design-system/SSoKSelect';
import { submitQuote } from '@/app/api/vendorService';
import { VendorQuoteSubmitRequest } from '@/types';
import dynamic from 'next/dynamic';
import RequestDetailView from './RequestDetailView';
import { motion, AnimatePresence } from 'framer-motion';

// 3D 레이아웃 뷰어 동적 임포트 (SSR 방지)
const PartnerLayout3DViewer = dynamic(() => import('./PartnerLayout3DViewer'), {
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center bg-slate-100 text-muted">3D 뷰어 로딩중...</div>
});

// 필터 옵션 상수
const REGION_OPTIONS = [
  { value: 'all', label: '전체 지역' },
  { value: '서울', label: '서울' },
  { value: '경기', label: '경기' },
  { value: '인천', label: '인천' },
  { value: '부산', label: '부산' },
  { value: '대구', label: '대구' },
  { value: '대전', label: '대전' },
  { value: '광주', label: '광주' },
  { value: '울산', label: '울산' },
];

const MOVE_TYPE_OPTIONS = [
  { value: 'all', label: '전체 유형' },
  { value: '원룸', label: '원룸' },
  { value: '투룸', label: '투룸' },
  { value: '쓰리룸', label: '쓰리룸' },
  { value: '아파트', label: '아파트' },
  { value: '오피스텔', label: '오피스텔' },
  { value: '빌라', label: '빌라' },
];

import { BuildingInfo } from '@/types';

interface RequestDetails {
  fromElevator: boolean;
  toElevator: boolean;
  hasLargeFurniture: boolean;
  needsPacking: boolean;
  boxCount: number;
}

interface RequestData {
  id: string;
  layoutId?: string;
  customerName: string;
  customerPhone?: string; // 💡 고객 전화번호 추가
  design: string;
  pdfUrl?: string;
  imageUrl?: string;
  moveType: string;
  fromAddress: string;
  toAddress: string;
  moveDate: string;
  requestDate: string;
  quotesReceived?: number;
  status: string;
  details: RequestDetails;
  fromBuildingInfo?: BuildingInfo;
  toBuildingInfo?: BuildingInfo;
  volumeInfo?: string;
  totalVolume?: number;
  estimatedTrucks?: string;
  additionalRequests?: string;
  distanceKm?: number;
  estimatedTravelTime?: string;
  classifiedTags?: string[];
  summarizedRequests?: string;
}

interface PartnerRequestsProps {
  requestType: 'reverse' | 'direct';
  setRequestType: (type: 'reverse' | 'direct') => void;
  reverseRequests: RequestData[];
  directRequests: RequestData[];
  selectedRequestId: string | null;
  setSelectedRequestId: (id: string | null) => void;
  getStatusBadge: (status: string) => React.ReactNode;
  onQuoteSubmitted?: () => void;
}

export default function PartnerRequests({
  requestType,
  setRequestType,
  reverseRequests,
  directRequests,
  selectedRequestId,
  setSelectedRequestId,
  getStatusBadge,
  onQuoteSubmitted
}: PartnerRequestsProps) {
  // 필터 상태
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedMoveType, setSelectedMoveType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>(''); // 검색 쿼리 추가
  const [is3DModalOpen, setIs3DModalOpen] = useState(false);

  // 기본 요청 목록
  const baseRequests = requestType === 'reverse' ? reverseRequests : directRequests;

  // 필터링 로직
  const filteredRequests = baseRequests.filter((request) => {
    // 지역 필터
    const regionMatch = selectedRegion === 'all' ||
      request.fromAddress.includes(selectedRegion) ||
      request.toAddress.includes(selectedRegion);

    // 이사 유형 필터
    const moveTypeMatch = selectedMoveType === 'all' ||
      request.moveType === selectedMoveType;

    // 검색 필터 (고객명, 주소, 도면명)
    const searchMatch = searchQuery === '' ||
      request.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.fromAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.toAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.design.toLowerCase().includes(searchQuery.toLowerCase());

    return regionMatch && moveTypeMatch && searchMatch;
  });

  const allRequests = filteredRequests;
  const selectedRequest = selectedRequestId
    ? allRequests.find(r => r.id === selectedRequestId)
    : null;

  // 견적 제출 폼 상태
  const [quotePrice, setQuotePrice] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState('');
  const [availableTime, setAvailableTime] = useState('');
  const [vendorMessage, setVendorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // 견적 제출 핸들러
  const handleSubmitQuote = async () => {
    if (!selectedRequest || !quotePrice) {
      alert('견적 금액을 입력해주세요.');
      return;
    }

    const parsedPrice = parseInt(quotePrice);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      alert('올바른 견적 금액을 입력해주세요.');
      return;
    }

    let quoteRequest: VendorQuoteSubmitRequest | null = null;

    try {
      setIsSubmitting(true);

      quoteRequest = {
        requestId: selectedRequest.id.toString(),
        quotePrice: parsedPrice,
        vendorMessage: vendorMessage || '안전하고 신속하게 이사 작업을 진행하겠습니다.',
        estimatedDuration: estimatedDuration || undefined,
        availableTime: availableTime || undefined,
      };

      await submitQuote(quoteRequest);

      setSubmitSuccess(true);
      alert('견적이 성공적으로 제출되었습니다!');

      // 폼 초기화
      setQuotePrice('');
      setEstimatedDuration('');
      setAvailableTime('');
      setVendorMessage('');

      // 선택 해제
      setSelectedRequestId(null);

      // 데이터 새로고침
      if (onQuoteSubmitted) {
        onQuoteSubmitted();
      }

      // 3초 후 성공 메시지 제거
      setTimeout(() => setSubmitSuccess(false), 3000);

    } catch (error: any) {
      console.error('견적 제출 실패:', error);
      console.error('에러 응답:', error.response?.data);
      console.error('요청 데이터:', quoteRequest);
      alert(`견적 제출에 실패했습니다.\n${error.response?.data?.message || error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 견적 거절 핸들러
  const handleRejectQuote = () => {
    if (!selectedRequest) return;

    if (confirm('이 견적 요청을 거절하시겠습니까?')) {
      alert('견적 요청을 거절했습니다.');
      setSelectedRequestId(null);
      // TODO: 향후 거절 API가 추가되면 여기서 호출
    }
  };

  return (
    <div className="flex gap-4" style={{ height: 'calc(100vh - 200px)' }}>
      {/* 왼쪽: 요청 목록 */}
      <div className="w-full md:w-96 flex-shrink-0 space-y-4 flex flex-col">
        <h2 className="text-2xl">견적 요청</h2>

        {/* 요청 방식 탭 */}
        <div className="flex gap-2 p-1 bg-accent/30 rounded-xl">
          <button
            onClick={() => {
              setRequestType('reverse');
              setSelectedRequestId(null);
            }}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all ${requestType === 'reverse'
              ? 'bg-card shadow-md text-primary'
              : 'hover:bg-card/50 text-muted'
              }`}
          >
            <Layers className="w-4 h-4" />
            <span className="text-sm">역경매</span>
          </button>
          <button
            onClick={() => {
              setRequestType('direct');
              setSelectedRequestId(null);
            }}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all ${requestType === 'direct'
              ? 'bg-card shadow-md text-primary'
              : 'hover:bg-card/50 text-muted'
              }`}
          >
            <UserCheck className="w-4 h-4" />
            <span className="text-sm">직접 선택</span>
          </button>
        </div>

        {/* 필터 섹션 */}
        <SSoKCard className="p-3">
          <div className="space-y-3">
            {/* 검색 필드 */}
            <div>
              <label htmlFor="search-filter" className="block text-xs text-muted mb-1.5">
                검색
              </label>
              <div className="relative">
                <input
                  id="search-filter"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="고객명, 주소, 도면명 검색..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted/50"
                />
                <Package className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted/50" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted/50 hover:text-muted transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* 지역 필터 */}
            <div>
              <label htmlFor="region-filter" className="block text-xs text-muted mb-1.5">
                지역 필터
              </label>
              <select
                id="region-filter"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              >
                {REGION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* 이사 유형 필터 */}
            <div>
              <label htmlFor="movetype-filter" className="block text-xs text-muted mb-1.5">
                이사 유형
              </label>
              <select
                id="movetype-filter"
                value={selectedMoveType}
                onChange={(e) => setSelectedMoveType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              >
                {MOVE_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* 필터 상태 및 초기화 */}
            <div className="flex items-center justify-between pt-1">
              <div className="text-xs text-muted">
                {(selectedRegion !== 'all' || selectedMoveType !== 'all') ? (
                  <span className="text-primary">
                    필터링: {filteredRequests.length}개 / 전체 {baseRequests.length}개
                  </span>
                ) : (
                  <span>전체 {baseRequests.length}개</span>
                )}
              </div>
              {(selectedRegion !== 'all' || selectedMoveType !== 'all') && (
                <button
                  onClick={() => {
                    setSelectedRegion('all');
                    setSelectedMoveType('all');
                  }}
                  className="text-xs px-2 py-1 rounded-md bg-accent/50 hover:bg-accent text-muted hover:text-foreground transition-colors"
                >
                  초기화
                </button>
              )}
            </div>
          </div>
        </SSoKCard>

        {/* 요청 목록 */}
        <div className="space-y-3 flex-1 overflow-y-auto pr-2">
          {allRequests.map((request) => (
            <SSoKCard
              key={request.id}
              className={`p-4 transition-all cursor-pointer ${selectedRequestId === request.id
                ? 'shadow-xl border-2 border-primary bg-primary/5'
                : 'hover:shadow-lg border-2 border-transparent'
                }`}
              onClick={() => setSelectedRequestId(request.id)}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-base">{request.design}</h3>
                  {getStatusBadge(request.status)}
                </div>
                <div>
                  <p className="text-sm text-muted mb-1">고객: {request.customerName}</p>
                  <p className="text-xs text-muted flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    이사일: {request.moveDate}
                  </p>
                </div>
                <div className="pt-2 border-t border-border/30 flex items-center justify-between">
                  <p className="text-xs text-muted">요청일: {request.requestDate}</p>
                  {requestType === 'reverse' && request.quotesReceived !== undefined && (
                    <p className="text-xs text-primary">{request.quotesReceived}개 견적</p>
                  )}
                </div>
              </div>
            </SSoKCard>
          ))}
        </div>
      </div>

      {/* 오른쪽: 요청 상세 (데스크톱) */}
      <div className="hidden md:block flex-1 relative">
        {selectedRequest ? (
          <div className="h-full animate-slideIn" key={`request-${selectedRequestId}`}>
            <RequestDetailView
              selectedRequest={selectedRequest}
              requestType={requestType}
              onClose={() => setSelectedRequestId(null)}
              is3DModalOpen={is3DModalOpen}
              setIs3DModalOpen={setIs3DModalOpen}
              quotePrice={quotePrice}
              setQuotePrice={setQuotePrice}
              estimatedDuration={estimatedDuration}
              setEstimatedDuration={setEstimatedDuration}
              availableTime={availableTime}
              setAvailableTime={setAvailableTime}
              vendorMessage={vendorMessage}
              setVendorMessage={setVendorMessage}
              isSubmitting={isSubmitting}
              submitSuccess={submitSuccess}
              handleSubmitQuote={handleSubmitQuote}
              handleRejectQuote={handleRejectQuote}
              getStatusBadge={getStatusBadge}
            />
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <SSoKCard className="p-12 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Receipt className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl mb-2">요청을 선택해주세요</h3>
              <p className="text-muted text-sm">
                왼쪽 목록에서 요청을 클릭하면
                <br />
                상세 내용을 확인하고 견적을 제출할 수 있습니다
              </p>
            </SSoKCard>
          </div>
        )}
      </div>

      {/* 모바일: 요청 상세 (슬라이딩 드로어) */}
      <AnimatePresence>
        {selectedRequest && (
          <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
            {/* 백드롭 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRequestId(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* 드로어 내용 */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full h-[85vh] bg-background rounded-t-2xl overflow-hidden shadow-2xl flex flex-col"
            >
              <RequestDetailView
                selectedRequest={selectedRequest}
                requestType={requestType}
                onClose={() => setSelectedRequestId(null)}
                is3DModalOpen={is3DModalOpen}
                setIs3DModalOpen={setIs3DModalOpen}
                quotePrice={quotePrice}
                setQuotePrice={setQuotePrice}
                estimatedDuration={estimatedDuration}
                setEstimatedDuration={setEstimatedDuration}
                availableTime={availableTime}
                setAvailableTime={setAvailableTime}
                vendorMessage={vendorMessage}
                setVendorMessage={setVendorMessage}
                isSubmitting={isSubmitting}
                submitSuccess={submitSuccess}
                handleSubmitQuote={handleSubmitQuote}
                handleRejectQuote={handleRejectQuote}
                getStatusBadge={getStatusBadge}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
