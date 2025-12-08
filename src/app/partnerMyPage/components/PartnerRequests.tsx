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

    return regionMatch && moveTypeMatch;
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

      {/* 오른쪽: 요청 상세 */}
      <div className="hidden md:block flex-1 relative">
        {selectedRequest ? (
          <div className="h-full animate-slideIn" key={`request-${selectedRequestId}`}>
            <SSoKCard className="h-full flex flex-col overflow-hidden">
              {/* 헤더 */}
              <div className="p-6 border-b border-border/30">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl mb-2">{selectedRequest.design}</h3>
                    <div className="flex items-center gap-2">
                      <SSoKBadge variant="primary">{selectedRequest.moveType}</SSoKBadge>
                      {getStatusBadge(selectedRequest.status)}
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedRequestId(null)}
                    className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors"
                  >
                    <X className="w-5 h-5 text-muted" />
                  </button>
                </div>
              </div>

              {/* 컨텐츠 스크롤 영역 */}
              <div className="flex-1 overflow-y-auto p-8 space-y-8">
                {/* 역경매 알림 정보 */}
                {requestType === 'reverse' && (
                  <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <Layers className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm mb-1">역경매 요청</h4>
                        <p className="text-xs text-muted leading-relaxed">
                          이 견적 요청은 출발지 <span className="text-primary">'서울시 강남구'</span> 지역의 모든 업체에게 전송되었습니다.
                          고객은 여러 업체의 견적을 비교하여 최적의 업체를 선택합니다.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 고객 정보 */}
                <div>
                  <h4 className="text-lg mb-4">고객 정보</h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                      <User className="w-5 h-5 text-muted flex-shrink-0" />
                      <span className="text-base">{selectedRequest.customerName}</span>
                    </div>
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                      <Calendar className="w-5 h-5 text-muted flex-shrink-0" />
                      <div>
                        <p className="text-sm text-muted">요청일</p>
                        <p className="text-base">{selectedRequest.requestDate}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 이사 정보 */}
                <div>
                  <h4 className="text-lg mb-4">이사 정보</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-accent/20">
                      <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-primary" />
                        <span className="text-muted">이사 날짜</span>
                      </div>
                      <span className="text-base">{selectedRequest.moveDate}</span>
                    </div>
                    <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/20">
                      <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-muted mb-1">출발지</p>
                        <p className="text-base">{selectedRequest.fromAddress}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/20">
                      <Home className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-muted mb-1">도착지</p>
                        <p className="text-base">{selectedRequest.toAddress}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 상세 정보 */}
                <div>
                  <h4 className="text-lg mb-4">상세 정보</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className={`flex items-center gap-3 p-3 rounded-lg border ${selectedRequest.details.fromElevator
                      ? 'bg-success/10 border-success/30'
                      : 'bg-error/10 border-error/30'
                      }`}>
                      <CheckCircle2 className={`w-4 h-4 ${selectedRequest.details.fromElevator ? 'text-success' : 'text-error'
                        }`} />
                      <span className="text-sm">출발지 엘리베이터</span>
                    </div>
                    <div className={`flex items-center gap-3 p-3 rounded-lg border ${selectedRequest.details.toElevator
                      ? 'bg-success/10 border-success/30'
                      : 'bg-error/10 border-error/30'
                      }`}>
                      <CheckCircle2 className={`w-4 h-4 ${selectedRequest.details.toElevator ? 'text-success' : 'text-error'
                        }`} />
                      <span className="text-sm">도착지 엘리베이터</span>
                    </div>
                    <div className={`flex items-center gap-3 p-3 rounded-lg border ${selectedRequest.details.hasLargeFurniture
                      ? 'bg-warning/10 border-warning/30'
                      : 'bg-accent/30 border-border/30'
                      }`}>
                      <Package className="w-4 h-4 text-warning" />
                      <span className="text-sm">대형 가구</span>
                    </div>
                    <div className={`flex items-center gap-3 p-3 rounded-lg border ${selectedRequest.details.needsPacking
                      ? 'bg-warning/10 border-warning/30'
                      : 'bg-accent/30 border-border/30'
                      }`}>
                      <Package className="w-4 h-4 text-warning" />
                      <span className="text-sm">포장 필요</span>
                    </div>
                  </div>
                  <div className="mt-3 p-4 rounded-xl bg-accent/20">
                    <p className="text-sm text-muted mb-1">박스 수량</p>
                    <p className="text-base">{selectedRequest.details.boxCount}개</p>
                  </div>
                </div>

                {/* 도면 */}
                {(selectedRequest.pdfUrl || selectedRequest.imageUrl || selectedRequest.layoutId) && (
                  <div>
                    <h4 className="text-lg mb-4">도면</h4>
                    <div className="p-4 rounded-xl bg-accent/20 space-y-3">
                      <div className="flex gap-2">
                        {selectedRequest.layoutId && (
                          <button
                            onClick={() => setIs3DModalOpen(true)}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                          >
                            <Box className="w-4 h-4" />
                            3D 도면 보기
                          </button>
                        )}
                        {selectedRequest.pdfUrl && (
                          <a
                            href={selectedRequest.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/90 transition-colors"
                          >
                            <Receipt className="w-4 h-4" />
                            PDF 도면 보기
                          </a>
                        )}
                      </div>
                      {selectedRequest.imageUrl && (
                        <div className="border border-border rounded-lg overflow-hidden">
                          <img
                            src={selectedRequest.imageUrl}
                            alt="도면 이미지"
                            className="w-full h-auto"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 3D 도면 모달 */}
                {is3DModalOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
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
                        {selectedRequest.layoutId ? (
                          <PartnerLayout3DViewer layoutId={selectedRequest.layoutId} />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            레이아웃 데이터가 없습니다
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* 견적 제출 폼 */}
                {selectedRequest.status === 'requested' && (
                  <div>
                    <h4 className="text-lg mb-4">견적 제출</h4>
                    {submitSuccess && (
                      <div className="mb-4 p-3 rounded-xl bg-success/10 border border-success/30 text-success text-sm">
                        ✓ 견적이 성공적으로 제출되었습니다!
                      </div>
                    )}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm mb-2">견적 금액 (원) *</label>
                        <input
                          type="number"
                          placeholder="예: 850000"
                          value={quotePrice}
                          onChange={(e) => setQuotePrice(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                        />
                      </div>
                      <SSoKSelect
                        label="예상 소요 시간"
                        value={estimatedDuration}
                        onChange={(e) => setEstimatedDuration(e.target.value)}
                        options={[
                          { value: '', label: '선택하세요' },
                          { value: '1-2시간', label: '1-2시간' },
                          { value: '2-3시간', label: '2-3시간' },
                          { value: '3-4시간', label: '3-4시간' },
                          { value: '4-5시간', label: '4-5시간' },
                          { value: '5-6시간', label: '5-6시간' },
                          { value: '6-8시간', label: '6-8시간' },
                          { value: '8시간 이상', label: '8시간 이상' },
                        ]}
                      />
                      <SSoKSelect
                        label="작업 가능 시간"
                        value={availableTime}
                        onChange={(e) => setAvailableTime(e.target.value)}
                        options={[
                          { value: '', label: '선택하세요' },
                          { value: '오전 8시', label: '오전 8시' },
                          { value: '오전 9시', label: '오전 9시' },
                          { value: '오전 10시', label: '오전 10시' },
                          { value: '오전 11시', label: '오전 11시' },
                          { value: '정오 12시', label: '정오 12시' },
                          { value: '오후 1시', label: '오후 1시' },
                          { value: '오후 2시', label: '오후 2시' },
                          { value: '오후 3시', label: '오후 3시' },
                          { value: '오후 4시', label: '오후 4시' },
                          { value: '오후 5시', label: '오후 5시' },
                          { value: '오후 6시', label: '오후 6시' },
                          { value: '협의 가능', label: '협의 가능' },
                        ]}
                      />
                      <div>
                        <label className="block text-sm mb-2">메시지</label>
                        <textarea
                          placeholder="고객에게 전달할 메시지를 입력하세요"
                          rows={4}
                          value={vendorMessage}
                          onChange={(e) => setVendorMessage(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 하단 액션 버튼 */}
              <div className="px-6 py-4 border-t border-border/30 space-y-2">
                {selectedRequest.status === 'requested' ? (
                  <>
                    <SSoKButton
                      variant="primary"
                      className="w-full py-3"
                      onClick={handleSubmitQuote}
                      disabled={isSubmitting || !quotePrice}
                    >
                      <Send className="w-4 h-4 mr-1.5" />
                      {isSubmitting ? '제출 중...' : '견적 제출하기'}
                    </SSoKButton>
                    <div className="flex gap-2">
                      <SSoKButton variant="ghost" className="flex-1">
                        <MessageCircle className="w-4 h-4 mr-1.5" />
                        고객에게 문의하기
                      </SSoKButton>
                      <SSoKButton
                        variant="outline"
                        className="flex-1 text-error hover:bg-error/10 hover:border-error"
                        onClick={handleRejectQuote}
                      >
                        <X className="w-4 h-4 mr-1.5" />
                        거절하기
                      </SSoKButton>
                    </div>
                  </>
                ) : selectedRequest.status === 'submitted' ? (
                  <div className="text-center p-4 bg-primary/10 rounded-xl">
                    <CheckCircle className="w-8 h-8 text-primary mx-auto mb-2" />
                    <p className="text-sm text-primary">견적을 제출했습니다</p>
                    <p className="text-xs text-muted mt-1">고객의 답변을 기다리고 있습니다</p>
                  </div>
                ) : (
                  <div className="text-center p-4 bg-accent/30 rounded-xl">
                    <Clock className="w-8 h-8 text-muted mx-auto mb-2" />
                    <p className="text-sm text-muted">마감된 요청입니다</p>
                  </div>
                )}
              </div>
            </SSoKCard>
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
    </div>
  );
}
