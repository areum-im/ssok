import React, { useState } from 'react';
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
  CheckCircle,
  Clock,
  Car
} from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';
import { SentQuoteResponse } from '@/types';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { completeMove } from '@/app/api/requestService';

// 3D 레이아웃 뷰어 동적 임포트
const PartnerLayout3DViewer = dynamic(() => import('./PartnerLayout3DViewer'), {
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center bg-slate-100 text-muted">3D 뷰어 로딩중...</div>
});

interface SentQuoteDetailViewProps {
  quote: SentQuoteResponse;
  onClose: () => void;
  getStatusBadge: (status: string) => React.ReactNode;
  onMoveCompleted?: () => void;
}

export default function SentQuoteDetailView({
  quote,
  onClose,
  getStatusBadge,
  onMoveCompleted
}: SentQuoteDetailViewProps) {
  const [is3DModalOpen, setIs3DModalOpen] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  // BuildingInfo 편의 변수
  const fromInfo: any = quote.fromBuildingInfo || {};
  const toInfo: any = quote.toBuildingInfo || {};

  // 이사 완료 핸들러
  const handleCompleteMove = async () => {
    if (!confirm('이사가 완료되었습니까? 완료 처리하시겠습니까?')) {
      return;
    }

    setIsCompleting(true);
    try {
      await completeMove(quote.estimateRequestId);
      alert('이사 완료 처리되었습니다. 고객에게 리뷰 작성 알림이 전송됩니다.');

      // 부모 컴포넌트에 완료 사실 알림 (데이터 새로고침)
      if (onMoveCompleted) {
        onMoveCompleted();
      }

      onClose();
    } catch (error: any) {
      console.error('이사 완료 처리 실패:', error);
      const errorMessage = error?.response?.data?.message || '이사 완료 처리에 실패했습니다.';
      alert(errorMessage);
    } finally {
      setIsCompleting(false);
    }
  };

  // details 객체를 가상으로 구성
  const details = {
    fromElevator: fromInfo.isElevatorAvailable,
    toElevator: toInfo.isElevatorAvailable,
    hasLargeFurniture: false, // 정보 없음
    needsPacking: quote.moveType !== '용달', // 추정
    boxCount: 0 // 정보 없음
  };

  return (
    <SSoKCard className="h-full flex flex-col overflow-hidden border-0 shadow-none sm:border sm:shadow-sm">
      {/* 헤더 */}
      <div className="p-6 border-b border-border/30 sticky top-0 bg-card z-10">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl mb-2 font-bold">{quote.layoutName || '견적 상세'}</h3>
            <div className="flex items-center gap-2">
              <SSoKBadge variant="primary">{quote.moveType}</SSoKBadge>
              {getStatusBadge(quote.status)}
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

        {/* 내가 보낸 견적 정보 (가장 중요) */}
        <div className="p-5 rounded-xl bg-primary/5 border border-primary/20">
          <h4 className="text-lg mb-4 font-bold flex items-center gap-2 text-primary">
            <CheckCircle className="w-5 h-5" />
            보낸 견적 내용
          </h4>
          <div className="space-y-4">
            <div className="flex justify-between items-end border-b border-primary/10 pb-3">
              <span className="text-muted">견적 금액</span>
              <span className="text-2xl font-bold text-foreground">
                {quote.quotePrice?.toLocaleString()}원
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-muted block mb-1">예상 소요 시간</span>
                <span className="font-medium">{quote.estimatedDuration || '-'}</span>
              </div>
              <div>
                <span className="text-xs text-muted block mb-1">견적 제출일</span>
                <span className="font-medium">{quote.quotedAtFormatted}</span>
              </div>
            </div>

            <div>
              <span className="text-xs text-muted block mb-1">전달 메시지</span>
              <p className="text-sm bg-white p-3 rounded-lg border border-primary/10 text-foreground/80 leading-relaxed">
                {quote.vendorMessage}
              </p>
            </div>
          </div>
        </div>

        {/* 고객 정보 */}
        <div>
          <h4 className="text-lg mb-4 font-semibold flex items-center gap-2">
            <User className="w-5 h-5 text-muted" />
            고객 정보
          </h4>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-white border border-border/50 shadow-sm">
              <User className="w-5 h-5 text-muted flex-shrink-0" />
              <span className="text-base font-medium">{quote.customerName}</span>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl bg-white border border-border/50 shadow-sm">
              <Calendar className="w-5 h-5 text-muted flex-shrink-0" />
              <div>
                <p className="text-sm text-muted">요청일</p>
                <p className="text-base font-medium">{quote.requestDate}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 이사 정보 */}
        <div>
          <h4 className="text-lg mb-4 font-semibold flex items-center gap-2">
            <Package className="w-5 h-5 text-muted" />
            이사 정보
          </h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-border/50 shadow-sm">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-primary" />
                <span className="text-muted">이사 날짜</span>
              </div>
              <span className="text-base font-bold text-primary">{quote.moveDate}</span>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-border/50 shadow-sm">
              <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-muted mb-1">출발지</p>
                <p className="text-base font-medium">{quote.fromAddress}</p>
                <div className="mt-2 text-xs text-muted bg-slate-50 p-2 rounded">
                  {fromInfo.floor ? `${fromInfo.floor}층` : ''}
                  {fromInfo.isElevatorAvailable ? ' · 엘리베이터 있음' : ' · 엘리베이터 없음'}
                  {fromInfo.buildingType ? ` · ${fromInfo.buildingType}` : ''}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl bg-white border border-border/50 shadow-sm">
              <Home className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-muted mb-1">도착지</p>
                <p className="text-base font-medium">{quote.toAddress}</p>
                <div className="mt-2 text-xs text-muted bg-slate-50 p-2 rounded">
                  {toInfo.floor ? `${toInfo.floor}층` : ''}
                  {toInfo.isElevatorAvailable ? ' · 엘리베이터 있음' : ' · 엘리베이터 없음'}
                  {toInfo.buildingType ? ` · ${toInfo.buildingType}` : ''}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 추가 요청 및 부피 */}
        {(quote.volumeInfo || quote.additionalRequests) && (
          <div>
            <h4 className="text-lg mb-4 font-semibold">추가 정보</h4>
            <div className="space-y-3">
              {quote.volumeInfo && (
                <div className="p-4 rounded-xl bg-accent/20">
                  <p className="text-sm text-muted mb-1">견적 부피 / 트럭</p>
                  <p className="text-base font-medium">{quote.volumeInfo.replace(/[\{\}\"]/g, '').replace(/,/g, ', ')}</p>
                </div>
              )}
              {quote.additionalRequests && (
                <div className="p-4 rounded-xl bg-white border border-border">
                  <p className="text-sm text-muted mb-1">고객 요청사항</p>
                  <p className="text-sm">{quote.additionalRequests}</p>
                </div>
              )}
            </div>
          </div>
        )}


        {/* 도면 */}
        {(quote.pdfUrl || quote.imageUrl || quote.layoutId) && (
          <div>
            <h4 className="text-lg mb-4 font-semibold">도면 및 배치도</h4>
            <div className="p-4 rounded-xl bg-white border border-border/50 shadow-sm space-y-3">
              <div className="flex flex-wrap gap-2">
                {quote.layoutId && (
                  <button
                    onClick={() => setIs3DModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  >
                    <Box className="w-4 h-4" />
                    3D 도면 보기
                  </button>
                )}
                {quote.pdfUrl && (
                  <a
                    href={quote.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/90 transition-colors"
                  >
                    <Receipt className="w-4 h-4" />
                    PDF 도면 보기
                  </a>
                )}
              </div>
              {quote.imageUrl && (
                <div className="border border-border rounded-lg overflow-hidden mt-3">
                  <img
                    src={quote.imageUrl}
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
                {quote.layoutId ? (
                  <PartnerLayout3DViewer layoutId={quote.layoutId} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    레이아웃 데이터가 없습니다
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 하단 액션 버튼 */}
      <div className="p-4 border-t border-border/30 bg-card sticky bottom-0 z-10 safe-area-bottom">
        <div className="flex gap-3">
          {/* 수락됨(SELECTED/accepted) 상태일 때만 이사 완료 버튼 표시 */}
          {(quote.status === 'SELECTED' || quote.status === 'accepted') && (
            <SSoKButton
              variant="primary"
              className="flex-1 py-3 text-base"
              onClick={handleCompleteMove}
              disabled={isCompleting}
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              {isCompleting ? '처리 중...' : '이사 완료 처리'}
            </SSoKButton>
          )}

          {/* 완료됨(COMPLETED) 상태일 때는 완료 메시지 표시 */}
          {quote.status === 'COMPLETED' && (
            <div className="flex-1 py-3 px-4 text-base rounded-lg bg-success/10 border border-success/20 text-success flex items-center justify-center gap-2">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">이사 완료됨</span>
            </div>
          )}

          {/* 대기중(pending/REQUESTED) 상태 */}
          {(quote.status === 'pending' || quote.status === 'REQUESTED') && (
            <div className="flex-1 py-3 px-4 text-base rounded-lg bg-warning/10 border border-warning/20 text-warning flex items-center justify-center gap-2">
              <Clock className="w-5 h-5" />
              <span className="font-medium">고객 선택 대기중</span>
            </div>
          )}

          {/* 거절됨(rejected/CANCELED) 상태 */}
          {(quote.status === 'rejected' || quote.status === 'CANCELED') && (
            <div className="flex-1 py-3 px-4 text-base rounded-lg bg-error/10 border border-error/20 text-error flex items-center justify-center gap-2">
              <X className="w-5 h-5" />
              <span className="font-medium">견적 거절됨</span>
            </div>
          )}

          <SSoKButton
            variant="outline"
            className={`${
              quote.status === 'SELECTED' ||
              quote.status === 'accepted' ||
              quote.status === 'COMPLETED' ||
              quote.status === 'pending' ||
              quote.status === 'REQUESTED' ||
              quote.status === 'rejected' ||
              quote.status === 'CANCELED'
                ? 'flex-1'
                : 'w-full'
            } py-3 text-base`}
            onClick={onClose}
            disabled={isCompleting}
          >
            닫기
          </SSoKButton>
        </div>
      </div>
    </SSoKCard>
  );
}
