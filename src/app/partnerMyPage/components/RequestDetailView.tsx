import React from 'react';
import {
  Calendar,
  Layers,
  User,
  MapPin,
  Home,
  Package,
  CheckCircle2,
  X,
  Receipt,
  Box,
  Send,
  MessageCircle,
  CheckCircle,
  Clock,
  Truck,
  Brain,
  Phone
} from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';
import { SSoKSelect } from '@/components/design-system/SSoKSelect';
import dynamic from 'next/dynamic';

// 3D 레이아웃 뷰어 동적 임포트
const PartnerLayout3DViewer = dynamic(() => import('./PartnerLayout3DViewer'), {
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center bg-slate-100 text-muted">3D 뷰어 로딩중...</div>
});

interface DetailViewProps {
  selectedRequest: any;
  requestType: 'reverse' | 'direct';
  onClose: () => void;
  is3DModalOpen: boolean;
  setIs3DModalOpen: (open: boolean) => void;
  // Form props
  quotePrice: string;
  setQuotePrice: (val: string) => void;
  estimatedDuration: string;
  setEstimatedDuration: (val: string) => void;
  availableTime: string;
  setAvailableTime: (val: string) => void;
  vendorMessage: string;
  setVendorMessage: (val: string) => void;
  isSubmitting: boolean;
  submitSuccess: boolean;
  handleSubmitQuote: () => void;
  handleRejectQuote: () => void;
  getStatusBadge: (status: string) => React.ReactNode;
}

export default function RequestDetailView({
  selectedRequest,
  requestType,
  onClose,
  is3DModalOpen,
  setIs3DModalOpen,
  quotePrice,
  setQuotePrice,
  estimatedDuration,
  setEstimatedDuration,
  availableTime,
  setAvailableTime,
  vendorMessage,
  setVendorMessage,
  isSubmitting,
  submitSuccess,
  handleSubmitQuote,
  handleRejectQuote,
  getStatusBadge
}: DetailViewProps) {
  if (!selectedRequest) return null;

  return (
    <SSoKCard className="h-full flex flex-col overflow-hidden border-0 shadow-none sm:border sm:shadow-sm">
      {/* 헤더 */}
      <div className="p-6 border-b border-border/30 sticky top-0 bg-card z-10">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl mb-2 font-bold">{selectedRequest.design}</h3>
            <div className="flex items-center gap-2">
              <SSoKBadge variant="primary">{selectedRequest.moveType}</SSoKBadge>
              {getStatusBadge(selectedRequest.status)}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-muted" />
          </button>
        </div>
      </div>

      {/* 컨텐츠 스크롤 영역 */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-background/50">
        {/* 역경매 알림 정보 */}
        {requestType === 'reverse' && (
          <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Layers className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm mb-1 font-semibold">역경매 요청</h4>
                <p className="text-xs text-muted leading-relaxed">
                  이 견적 요청은 해당 지역의 모든 업체에게 전송되었습니다.
                  고객은 여러 업체의 견적을 비교하여 최적의 업체를 선택합니다.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 고객 정보 */}
        <div>
          <h4 className="text-lg mb-4 font-semibold flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            고객 정보
          </h4>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-white border border-border/50 shadow-sm">
              <User className="w-5 h-5 text-muted flex-shrink-0" />
              <span className="text-base font-medium">{selectedRequest.customerName}</span>
            </div>
            {selectedRequest.customerPhone && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-white border border-border/50 shadow-sm">
                <Phone className="w-5 h-5 text-muted flex-shrink-0" />
                <span className="text-base font-medium">{selectedRequest.customerPhone}</span>
              </div>
            )}
            <div className="flex items-center gap-3 p-4 rounded-xl bg-white border border-border/50 shadow-sm">
              <Calendar className="w-5 h-5 text-muted flex-shrink-0" />
              <div>
                <p className="text-sm text-muted">요청일</p>
                <p className="text-base font-medium">{selectedRequest.requestDate}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 이사 정보 */}
        <div>
          <h4 className="text-lg mb-4 font-semibold flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            이사 정보
          </h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-border/50 shadow-sm">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-primary" />
                <span className="text-muted">이사 날짜</span>
              </div>
              <span className="text-base font-bold text-primary">{selectedRequest.moveDate}</span>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-border/50 shadow-sm">
              <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-muted mb-1">출발지</p>
                <p className="text-base font-medium">{selectedRequest.fromAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-border/50 shadow-sm">
              <Home className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-muted mb-1">도착지</p>
                <p className="text-base font-medium">{selectedRequest.toAddress}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 상세 정보 */}
        {/* 입지 및 물량 정보 */}
        <div>
          <h4 className="text-lg mb-4 font-semibold">입지 및 물량 정보</h4>

          {/* 건물 정보 Grid */}
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            {/* 출발지 정보 */}
            <div className="p-4 rounded-xl bg-white border border-border/50 shadow-sm space-y-3">
              <h5 className="font-medium flex items-center gap-2 text-primary">
                <MapPin className="w-4 h-4" /> 출발지 상세
              </h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">층수</span>
                  <span className="font-medium">{selectedRequest.fromBuildingInfo?.floor ? `${selectedRequest.fromBuildingInfo.floor}층` : '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">엘리베이터</span>
                  <span className={selectedRequest.fromBuildingInfo?.isElevatorAvailable ? "text-success" : "text-error"}>
                    {selectedRequest.fromBuildingInfo?.isElevatorAvailable ? "있음" : "없음"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">주차 가능</span>
                  <span className={selectedRequest.fromBuildingInfo?.isParkingAvailable ? "text-success" : "text-muted"}>
                    {selectedRequest.fromBuildingInfo?.isParkingAvailable ? "가능" : "불가"}
                  </span>
                </div>
                {selectedRequest.fromBuildingInfo?.requiredStairsWork && (
                  <div className="flex justify-between">
                    <span className="text-muted">계단 작업</span>
                    <span className="text-warning">필요</span>
                  </div>
                )}
              </div>
            </div>

            {/* 도착지 정보 */}
            <div className="p-4 rounded-xl bg-white border border-border/50 shadow-sm space-y-3">
              <h5 className="font-medium flex items-center gap-2 text-primary">
                <Home className="w-4 h-4" /> 도착지 상세
              </h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">층수</span>
                  <span className="font-medium">{selectedRequest.toBuildingInfo?.floor ? `${selectedRequest.toBuildingInfo.floor}층` : '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">엘리베이터</span>
                  <span className={selectedRequest.toBuildingInfo?.isElevatorAvailable ? "text-success" : "text-error"}>
                    {selectedRequest.toBuildingInfo?.isElevatorAvailable ? "있음" : "없음"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">주차 가능</span>
                  <span className={selectedRequest.toBuildingInfo?.isParkingAvailable ? "text-success" : "text-muted"}>
                    {selectedRequest.toBuildingInfo?.isParkingAvailable ? "가능" : "불가"}
                  </span>
                </div>
                {selectedRequest.toBuildingInfo?.requiredStairsWork && (
                  <div className="flex justify-between">
                    <span className="text-muted">계단 작업</span>
                    <span className="text-warning">필요</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* AI 분석 리포트 (작업 난이도 & 요약) */}
          {(selectedRequest.classifiedTags?.length > 0 || selectedRequest.summarizedRequests) && (
            <div className="mb-4 p-4 rounded-xl bg-violet-50 border border-violet-100 shadow-sm">
              <h5 className="font-bold text-violet-700 flex items-center gap-2 mb-3">
                <Brain className="w-5 h-5" /> AI 작업 난이도 분석 및 요약
              </h5>

              {selectedRequest.classifiedTags?.length > 0 && (
                <div className="mb-3">
                  <span className="text-xs font-semibold text-violet-600 mb-1.5 block">난이도 / 특이사항 태그</span>
                  <div className="flex flex-wrap gap-2">
                    {selectedRequest.classifiedTags.map((tag: string, index: number) => (
                      <span key={index} className="px-3 py-1.5 rounded-lg bg-white text-violet-700 text-xs font-bold border border-violet-200 shadow-sm">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedRequest.summarizedRequests && (
                <div className="bg-white/60 p-3 rounded-lg border border-violet-200/50">
                  <span className="text-xs font-semibold text-violet-600 mb-1 block">요청사항 요약</span>
                  <p className="text-sm text-foreground leading-relaxed">
                    {selectedRequest.summarizedRequests}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="col-span-2 p-4 rounded-xl bg-accent/20 space-y-3 mb-4">
            <div className="flex flex-wrap gap-4 border-b border-border/20 pb-4 mb-2">
              <div className="flex-1 min-w-[140px]">
                <p className="text-sm text-muted mb-1">주거 형태</p>
                <div className="flex items-baseline gap-1">
                  <Home className="w-5 h-5 text-primary self-center mr-1" />
                  <span className="text-xl font-bold text-primary">{selectedRequest.moveType}</span>
                </div>
              </div>
              <div className="flex-1 min-w-[140px]">
                <p className="text-sm text-muted mb-1">총 물량</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-bold text-primary">{selectedRequest.totalVolume ? `${selectedRequest.totalVolume}톤` : '정보 없음'}</span>
                </div>
              </div>
              <div className="flex-1 min-w-[140px]">
                <p className="text-sm text-muted mb-1">예상 트럭 수</p>
                <div className="flex items-baseline gap-1">
                  <Truck className="w-5 h-5 text-primary self-center mr-1" />
                  <span className="text-xl font-bold text-primary">{selectedRequest.estimatedTrucks || '정보 없음'}</span>
                </div>
              </div>
              <div className="flex-1 min-w-[140px]">
                <p className="text-sm text-muted mb-1">이동 거리 / 시간</p>
                <div className="flex items-baseline gap-1">
                  <Clock className="w-5 h-5 text-primary self-center mr-1" />
                  <span className="text-base font-bold text-foreground">
                    {selectedRequest.distanceKm ? `${selectedRequest.distanceKm}km` : ''}
                    {selectedRequest.distanceKm && selectedRequest.estimatedTravelTime ? ' / ' : ''}
                    {selectedRequest.estimatedTravelTime || ''}
                    {!selectedRequest.distanceKm && !selectedRequest.estimatedTravelTime && '정보 없음'}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm text-muted mb-2">상세 품목/물량 정보</p>
              <div className="bg-white/50 p-3 rounded-lg border border-border/10">
                <p className="text-base whitespace-pre-wrap leading-relaxed">{selectedRequest.volumeInfo || "입력된 상세 물량 정보가 없습니다."}</p>
              </div>
            </div>
          </div>

          {selectedRequest.additionalRequests && (
            <div className="p-4 rounded-xl bg-white border border-border/50 shadow-sm">
              <h5 className="font-medium mb-2 flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-primary" />
                추가 요청사항
              </h5>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {selectedRequest.additionalRequests}
              </p>
            </div>
          )}
        </div>

        {/* 도면 */}
        {(selectedRequest.pdfUrl || selectedRequest.imageUrl || selectedRequest.layoutId) && (
          <div>
            <h4 className="text-lg mb-4 font-semibold">도면 및 배치도</h4>
            <div className="p-4 rounded-xl bg-white border border-border/50 shadow-sm space-y-3">
              <div className="flex flex-wrap gap-2">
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
                <div className="border border-border rounded-lg overflow-hidden mt-3">
                  <img
                    src={selectedRequest.imageUrl}
                    alt="도면 이미지"
                    className="w-full h-auto object-cover max-h-[300px]"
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
          <div className="pb-10">
            <h4 className="text-lg mb-4 font-semibold">견적 제출</h4>
            {submitSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-success/10 border border-success/30 text-success text-sm font-medium animate-pulse">
                ✓ 견적이 성공적으로 제출되었습니다!
              </div>
            )}
            <div className="space-y-4 p-5 bg-white rounded-xl border border-border/50 shadow-sm">
              <div>
                <label className="block text-sm font-medium mb-2">견적 금액 (원) <span className="text-error">*</span></label>
                <input
                  type="number"
                  placeholder="예: 850000"
                  value={quotePrice}
                  onChange={(e) => setQuotePrice(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-bold text-lg"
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
                <label className="block text-sm font-medium mb-2">메시지</label>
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
      <div className="p-4 border-t border-border/30 bg-card sticky bottom-0 space-y-2 z-10 safe-area-bottom">
        {selectedRequest.status === 'requested' ? (
          <>
            <SSoKButton
              variant="primary"
              className="w-full py-3.5 text-base font-bold shadow-lg shadow-primary/20"
              onClick={handleSubmitQuote}
              disabled={isSubmitting || !quotePrice}
            >
              <Send className="w-5 h-5 mr-2" />
              {isSubmitting ? '제출 중...' : '견적 제출하기'}
            </SSoKButton>
            <div className="flex gap-2">
              <SSoKButton variant="ghost" className="flex-1">
                <MessageCircle className="w-4 h-4 mr-1.5" />
                문의하기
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
            <p className="text-sm font-bold text-primary">견적을 제출했습니다</p>
            <p className="text-xs text-muted mt-1">고객의 답변을 기다리고 있습니다</p>
          </div>
        ) : (
          <div className="text-center p-4 bg-accent/30 rounded-xl">
            <Clock className="w-8 h-8 text-muted mx-auto mb-2" />
            <p className="text-sm font-bold text-muted">마감된 요청입니다</p>
          </div>
        )}
      </div>
    </SSoKCard>
  );
}
