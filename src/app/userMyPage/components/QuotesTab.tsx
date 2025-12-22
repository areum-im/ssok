"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Receipt,
  MessageSquare,
  Settings,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  ChevronRight,
  Edit,
  Trash2,
  Star,
  Calendar,
  Building,
  MoreVertical,
  Layers,
  UserCheck,
  ArrowLeft,
  MapPin,
  Home,
  Phone,
  MessageCircle,
  X,
  CheckCircle2,
} from "lucide-react";
import { SSoKCard } from "@/components/SSoKCard";
import { SSoKButton } from "@/components/design-system/SSoKButton";
import { SSoKBadge } from "@/components/design-system/SSoKBadge";
import { ReverseAuctionResponse, DirectQuoteResponse, ReviewSaveRequest } from "@/types"; // 타입 정의 필요
import { selectEstimateQuote } from "@/app/api/requestService"; // selectEstimateQuote 임포트
import DepositPaymentModal from "@/app/result/components/quotes/DepositPaymentModal"; // 선입금 모달로 변경
import { ReviewFormModal } from "@/app/review/components/ReviewFormModal"; // 리뷰 모달 추가
import { createReview } from "@/app/api/reviewService"; // 리뷰 API 추가

interface QuotesTabProps {
  reverseAuctions: ReverseAuctionResponse[];
  directQuotes: DirectQuoteResponse[];
  isLoading: boolean;
  onRefresh: () => void; // 견적 목록 새로고침 함수
  onSelectQuote: (quoteId: string, auctionId: string) => Promise<void>;
}

const QuotesTab: React.FC<QuotesTabProps> = ({
  reverseAuctions,
  directQuotes,
  isLoading,
  onRefresh,
  onSelectQuote,
}) => {
  const router = useRouter();
  const [quoteType, setQuoteType] = useState<"reverse" | "direct">("reverse");
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null); // string으로 변경
  const [selectedAuctionId, setSelectedAuctionId] = useState<string | null>(
    null
  ); // string으로 변경
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(
    null
  ); // string으로 변경
  const [isAuctionDetailView, setIsAuctionDetailView] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    message: string;
    type: "success" | "error" | "";
  } | null>(null);

  // 결제 모달 관련 상태
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingQuoteSelection, setPendingQuoteSelection] = useState<{
    quoteId: string;
    auctionId: string;
    companyName: string;
    amount: number;
  } | null>(null);

  // 리뷰 모달 관련 상태
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<{
    estimateRequestId: string;
    partnerId: string;
    partnerName: string;
    region?: string; // 도착지 지역
  } | null>(null);

  // 업체 선택 버튼 클릭 시 결제 모달 열기
  const handleSelectQuoteClick = (quoteId: string, auctionId: string, companyName: string, amount: number) => {
    setPendingQuoteSelection({ quoteId, auctionId, companyName, amount });
    setShowPaymentModal(true);
  };

  // 결제 모달에서 완료 버튼 클릭 시
  const handlePaymentConfirm = async () => {
    if (!pendingQuoteSelection) return;

    try {
      await onSelectQuote(pendingQuoteSelection.quoteId, pendingQuoteSelection.auctionId);
      setToastMessage({
        message: "업체가 성공적으로 선택되었습니다!",
        type: "success",
      });
      setShowPaymentModal(false);
      setPendingQuoteSelection(null);
      onRefresh(); // 목록 새로고침
      setIsAuctionDetailView(false); // 상세 화면 닫기
      setSelectedAuctionId(null);
      setSelectedCompanyId(null);
    } catch (error) {
      console.error("Failed to select quote:", error);
      setToastMessage({
        message: "업체 선택에 실패했습니다. 다시 시도해주세요.",
        type: "error",
      });
      setShowPaymentModal(false);
      setPendingQuoteSelection(null);
    } finally {
      // 메시지 띄운 후 3초 뒤 사라지게 처리
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  // 리뷰 작성 버튼 클릭 시
  const handleReviewClick = (
    estimateRequestId: string,
    partnerId: string,
    partnerName: string,
    region?: string
  ) => {
    setReviewTarget({ estimateRequestId, partnerId, partnerName, region });
    setShowReviewModal(true);
  };

  // 리뷰 제출 핸들러
  const handleReviewSubmit = async (reviewData: ReviewSaveRequest) => {
    if (!reviewTarget) return;

    try {
      // estimateRequestId를 리뷰 데이터에 추가
      const fullReviewData = {
        ...reviewData,
        partnerId: reviewTarget.partnerId,
        estimateRequestId: reviewTarget.estimateRequestId,
      };

      await createReview(fullReviewData);

      setToastMessage({
        message: "리뷰가 성공적으로 작성되었습니다!",
        type: "success",
      });
      setShowReviewModal(false);
      setReviewTarget(null);
      onRefresh(); // 목록 새로고침
    } catch (error: any) {
      console.error("리뷰 작성 실패:", error);
      setToastMessage({
        message: error.message || "리뷰 작성에 실패했습니다. 다시 시도해주세요.",
        type: "error",
      });
    } finally {
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<
      string,
      {
        label: string;
        variant:
        | "default"
        | "primary"
        | "success"
        | "warning"
        | "error"
        | "info";
      }
    > = {
      WAITING: { label: "견적 확인중", variant: "info" }, // ReverseAuction 초기 상태
      PENDING: { label: "대기중", variant: "info" }, // DirectQuote 초기 상태, 역경매 내부 견적 대기
      ACTIVE: { label: "대기중", variant: "warning" }, // ReverseAuction 진행 중, 파트너 견적 제출 대기
      IN_PROGRESS: { label: "진행중", variant: "primary" }, // ReverseAuction 진행 중
      ACCEPTED: { label: "수락됨", variant: "primary" }, // 직접/역경매 견적 수락됨
      COMPLETED: { label: "완료", variant: "success" }, // ReverseAuction 완료
      REJECTED: { label: "거절", variant: "error" }, // 견적 거절됨
      default: { label: status, variant: "default" }, // 매핑되지 않은 기타 상태
    };
    const config = statusConfig[status] || statusConfig["default"];
    return <SSoKBadge variant={config.variant}>{config.label}</SSoKBadge>;
  };

  if (isLoading) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        견적 정보를 불러오는 중...
      </div>
    );
  }

  // 역경매 상세 화면
  if (isAuctionDetailView && selectedAuctionId) {
    const auction = reverseAuctions.find((a) => a.id === selectedAuctionId);
    if (!auction) return null;

    return (
      <div className="space-y-6 animate-fadeIn">
        {toastMessage && (
          <div
            className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg text-white ${toastMessage.type === "success" ? "bg-green-500" : "bg-red-500"
              }`}
          >
            {toastMessage.message}
          </div>
        )}

        {/* 뒤로가기 버튼 */}
        <SSoKButton
          variant="outline"
          onClick={() => {
            setIsAuctionDetailView(false);
            setSelectedCompanyId(null);
          }}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          견적 목록으로
        </SSoKButton>

        {/* Organism1: 배치도 상세 정보 */}
        <SSoKCard className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h2 className="text-xl mb-2">{auction.designName}</h2>{" "}
              {/* design -> designName */}
              <div className="grid md:grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">요청일:</span>
                  <span>
                    {new Date(auction.createdAt).toLocaleDateString()}
                  </span>{" "}
                  {/* date -> createdAt */}
                </div>
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">받은 견적:</span>
                  <span className="text-primary">
                    {auction.quotesReceived}개
                  </span>
                </div>
                {/* TODO: 출발지/도착지 정보 추가 (백엔드 DTO에 필요) */}
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">출발지:</span>
                  <span>{auction.fromAddress}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Home className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">도착지:</span>
                  <span>{auction.toAddress}</span>
                </div>
              </div>
            </div>
            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center text-3xl flex-shrink-0">
              {/* TODO: 실제 썸네일 이미지로 교체 */}
              🏠
            </div>
          </div>
        </SSoKCard>

        {/* Organism3: 견적 보낸 업체 리스트 (2단 분할) */}
        <div className="flex gap-6">
          {/* 왼쪽: 업체 목록 */}
          <div className="w-80 flex-shrink-0 space-y-3">
            <h3 className="text-lg">받은 견적 ({auction.quotesReceived})</h3>
            <div className="space-y-3 max-h-[calc(100vh-400px)] overflow-y-auto pr-2">
              {auction.quotes
                .sort((a, b) => a.amount - b.amount)
                .map((quote, index) => (
                  <SSoKCard
                    key={quote.id}
                    className={`p-3 transition-all cursor-pointer ${selectedCompanyId === quote.id
                      ? "shadow-xl border-2 border-primary bg-primary/5"
                      : "hover:shadow-lg border-2 border-transparent"
                      } ${index === 0 ? "border-success/50" : ""}`}
                    onClick={() => setSelectedCompanyId(quote.id)}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm">{quote.companyName}</h4>{" "}
                        {/* company -> companyName */}
                        {index === 0 && (
                          <SSoKBadge variant="success" className="text-xs">
                            최저가
                          </SSoKBadge>
                        )}
                        {quote.status === "COMPLETED" && (
                          <SSoKBadge variant="success" className="text-xs">
                            완료됨
                          </SSoKBadge>
                        )}
                        {quote.status === "ACCEPTED" && ( // ACCEPTED로 변경
                          <SSoKBadge variant="primary" className="text-xs">
                            선택됨
                          </SSoKBadge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(quote.createdAt).toLocaleDateString()}{" "}
                        {/* date -> createdAt */}
                      </p>
                      <div className="pt-2 border-t border-border/30">
                        <p className="text-xl text-primary">
                          {quote.amount.toLocaleString()}원
                        </p>
                      </div>
                    </div>
                  </SSoKCard>
                ))}
            </div>
          </div>

          {/* 오른쪽: 업체 상세 */}
          <div className="hidden md:block flex-1 relative h-[calc(100vh-240px)]">
            {selectedCompanyId ? (
              (() => {
                const selectedQuote = auction.quotes.find(
                  (q) => q.id === selectedCompanyId
                );
                if (!selectedQuote) return null;

                // 💡 Debug Logs
                console.log("QuotesTab selectedQuote:", selectedQuote);
                console.log("QuotesTab companyInfo:", selectedQuote.companyInfo);

                return (
                  <div
                    className="absolute inset-0 animate-slideIn"
                    key={`company-${selectedCompanyId}`}
                  >
                    <SSoKCard className="h-full flex flex-col">
                      {/* 헤더 */}
                      <div className="p-6 border-b border-border/30">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-xl mb-1">
                              {selectedQuote.companyName}
                            </h3>{" "}
                            {/* company -> companyName */}
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-warning fill-yellow-400" />
                                <span className="text-sm">
                                  {selectedQuote.rating}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  ({selectedQuote.reviewCount}개 리뷰)
                                </span>
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => setSelectedCompanyId(null)}
                            className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors"
                          >
                            <X className="w-5 h-5 text-muted-foreground" />
                          </button>
                        </div>

                        {selectedQuote.certifications &&
                          selectedQuote.certifications.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {selectedQuote.certifications.map((cert) => (
                                <SSoKBadge
                                  key={cert}
                                  variant="success"
                                  className="text-xs"
                                >
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  {cert}
                                </SSoKBadge>
                              ))}
                            </div>
                          )}
                      </div>

                      {/* 컨텐츠 스크롤 영역 */}
                      <div className="flex-1 overflow-y-auto p-8 space-y-8">
                        {/* 견적 금액 */}
                        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-8 border-2 border-primary/30">
                          <div className="text-center">
                            <p className="text-muted-foreground mb-3">
                              총 견적 금액
                            </p>
                            <div className="flex items-baseline justify-center gap-2 mb-2">
                              <span className="text-5xl text-primary">
                                {selectedQuote.amount.toLocaleString()}
                              </span>
                              <span className="text-2xl">원</span>
                            </div>
                            <p className="text-muted-foreground text-sm">
                              부가세 포함
                            </p>
                          </div>
                        </div>

                        {/* 업체 정보 */}
                        {selectedQuote.companyInfo && (
                          <div>
                            <h4 className="text-lg mb-4">업체 정보</h4>
                            <div className="space-y-3">
                              <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                                <Phone className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                                <span className="text-base">
                                  {selectedQuote.companyInfo.phone}
                                </span>
                              </div>
                              <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/20">
                                <MapPin className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                <span className="text-base leading-relaxed">
                                  {selectedQuote.companyInfo.address}
                                </span>
                              </div>
                              <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                                <FileText className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                                <span className="text-base">
                                  사업자번호:{" "}
                                  {selectedQuote.companyInfo.businessNumber}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 작업 일정 */}
                        <div>
                          <h4 className="text-lg mb-4">작업 일정</h4>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between p-4 rounded-xl bg-accent/20">
                              <div className="flex items-center gap-3">
                                <Calendar className="w-5 h-5 text-primary" />
                                <span className="text-muted-foreground">
                                  이사 날짜
                                </span>
                              </div>
                              <span className="text-base">
                                {selectedQuote.moveDate &&
                                  new Date(
                                    selectedQuote.moveDate
                                  ).toLocaleDateString()}
                                {selectedQuote.moveDate &&
                                  selectedQuote.availableTime &&
                                  " "}
                                {selectedQuote.availableTime}
                              </span>
                            </div>
                            <div className="flex items-center justify-between p-4 rounded-xl bg-accent/20">
                              <div className="flex items-center gap-3">
                                <Clock className="w-5 h-5 text-primary" />
                                <span className="text-muted-foreground">
                                  예상 소요 시간
                                </span>
                              </div>
                              <span className="text-base">
                                {selectedQuote.estimatedDuration}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* 포함 서비스 */}
                        {selectedQuote.includedServices &&
                          selectedQuote.includedServices.length > 0 && (
                            <div>
                              <h4 className="text-lg mb-4">포함 서비스</h4>
                              <div className="grid grid-cols-2 gap-3">
                                {selectedQuote.includedServices.map(
                                  (service) => (
                                    <div
                                      key={service}
                                      className="flex items-center gap-3 p-3 rounded-lg bg-accent/30 border border-border/30"
                                    >
                                      <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                                      <span className="text-base">
                                        {service}
                                      </span>
                                    </div>
                                  )
                                )}
                              </div>
                            </div>
                          )}

                        {/* 추가 서비스 */}
                        {selectedQuote.additionalServices &&
                          selectedQuote.additionalServices.length > 0 && (
                            <div>
                              <h4 className="text-lg mb-4">추가 가능 서비스</h4>
                              <div className="space-y-2">
                                {selectedQuote.additionalServices.map(
                                  (service) => (
                                    <div
                                      key={service}
                                      className="flex items-center justify-between p-3 rounded-lg bg-input-background border border-input"
                                    >
                                      <div className="flex items-center gap-3">
                                        <Package className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                                        <span className="text-base">
                                          {service}
                                        </span>
                                      </div>
                                      <span className="text-muted-foreground text-sm">
                                        (별도 문의)
                                      </span>
                                    </div>
                                  )
                                )}
                              </div>
                            </div>
                          )}

                        {/* 업체 메시지 */}
                        <div>
                          <h4 className="text-lg mb-4">업체 메시지</h4>
                          <div className="bg-accent/30 rounded-xl p-5 border border-border/30">
                            <div className="flex items-start gap-3">
                              <MessageCircle className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                              <p className="text-base leading-relaxed">
                                {selectedQuote.comment}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 하단 액션 버튼 */}
                      <div className="px-6 py-4 border-t border-border/30 space-y-2">
                        {(selectedQuote.status === 'BALANCE_PAID' || selectedQuote.status === 'COMPLETED') ? (
                          <>
                            <SSoKButton
                              variant="primary"
                              className="w-full py-3"
                              onClick={() => handleReviewClick(auction.id, selectedQuote.vendorId, selectedQuote.companyName)}
                            >
                              <Star className="w-4 h-4 mr-1.5" />
                              리뷰 작성하기
                            </SSoKButton>
                            <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
                              <CheckCircle2 className="w-4 h-4 inline mr-2" />
                              이사가 완료되었습니다. 서비스는 어떠셨나요?
                            </div>
                          </>
                        ) : selectedQuote.status === 'MOVE_COMPLETED' ? (
                          <>
                            <SSoKButton
                              variant="primary"
                              className="w-full py-3"
                              onClick={() => {
                                // TODO: 잔금 결제 모달 표시
                                alert('잔금 결제 기능은 준비중입니다.');
                              }}
                            >
                              <CheckCircle2 className="w-4 h-4 mr-1.5" />
                              잔금 결제하기
                            </SSoKButton>
                            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
                              <CheckCircle2 className="w-4 h-4 inline mr-2" />
                              이사가 완료되었습니다! 잔금을 결제해주세요.
                            </div>
                          </>
                        ) : (selectedQuote.status === 'ACCEPTED' || selectedQuote.status === 'SELECTED' || selectedQuote.status === 'DEPOSIT_PAID') ? (
                          <SSoKButton
                            variant="outline"
                            className="w-full py-3 border-[#6366F1] text-[#6366F1] bg-[#6366F1]/5 cursor-default"
                            disabled
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1.5" />
                            선택됨
                          </SSoKButton>
                        ) : (
                          <SSoKButton
                            variant="primary"
                            className="w-full py-3"
                            onClick={() =>
                              handleSelectQuoteClick(
                                selectedQuote.id,
                                auction.id,
                                selectedQuote.companyName,
                                selectedQuote.amount
                              )
                            }
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1.5" />
                            이 업체 선택하기
                          </SSoKButton>
                        )}
                        <div className="grid grid-cols-2 gap-2">
                          {/* [백엔드 연동] TODO: 문의하기 API 필요 */}
                          <SSoKButton
                            variant="ghost"
                            className="w-full"
                            onClick={() =>
                              alert("문의하기 기능은 준비중입니다.")
                            }
                          >
                            <MessageCircle className="w-4 h-4 mr-1.5" />
                            문의하기
                          </SSoKButton>
                          {/* [백엔드 연동] TODO: 전화하기 API 필요 */}
                          <SSoKButton
                            variant="ghost"
                            className="w-full"
                            onClick={() =>
                              alert("전화하기 기능은 준비중입니다.")
                            }
                          >
                            <Phone className="w-4 h-4 mr-1.5" />
                            전화하기
                          </SSoKButton>
                        </div>
                      </div>
                    </SSoKCard>
                  </div>
                );
              })()
            ) : (
              <SSoKCard className="h-full flex items-center justify-center">
                <div className="p-12 text-center">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Building className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="text-xl mb-2">업체를 선택해주세요</h3>
                  <p className="text-muted-foreground text-sm">
                    왼쪽 목록에서 업체를 클릭하면
                    <br />
                    상세 견적 내용을 확인할 수 있습니다
                  </p>
                </div>
              </SSoKCard>
            )}
          </div>
        </div>

        {/* 선입금 결제 모달 (상세 화면용) */}
        <DepositPaymentModal
          isOpen={showPaymentModal}
          onClose={() => {
            setShowPaymentModal(false);
            setPendingQuoteSelection(null);
          }}
          onSuccess={handlePaymentConfirm}
          estimateId={pendingQuoteSelection?.auctionId || ""}
          quoteId={pendingQuoteSelection?.quoteId || ""}
          companyName={pendingQuoteSelection?.companyName || ""}
          quotePrice={pendingQuoteSelection?.amount || 0}
        />

        {/* 리뷰 모달 (상세 화면용) */}
        <ReviewFormModal
          isOpen={showReviewModal}
          onClose={() => {
            setShowReviewModal(false);
            setReviewTarget(null);
          }}
          onSubmit={handleReviewSubmit}
        />
      </div>
    );
  }

  // 기본 견적 목록 화면
  return (
    <div className="flex gap-6 h-[calc(100vh-160px)]">
      {/* 왼쪽: 견적 목록 */}
      <div className="w-full md:w-96 flex-shrink-0 flex flex-col">
        <h2 className="text-2xl mb-3">견적 현황</h2>

        {/* 견적 방식 탭 */}
        <div className="flex gap-2 p-1 bg-accent/30 rounded-xl mb-4">
          <button
            onClick={() => {
              setQuoteType("reverse");
              setSelectedQuoteId(null);
              setSelectedAuctionId(null);
            }}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all ${quoteType === "reverse"
              ? "bg-card shadow-md text-primary"
              : "hover:bg-card/50 text-muted-foreground"
              }`}
          >
            <Layers className="w-4 h-4" />
            <span className="text-sm">역경매</span>
          </button>
          <button
            onClick={() => {
              setQuoteType("direct");
              setSelectedQuoteId(null);
              setSelectedAuctionId(null);
            }}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all ${quoteType === "direct"
              ? "bg-card shadow-md text-primary"
              : "hover:bg-card/50 text-muted-foreground"
              }`}
          >
            <UserCheck className="w-4 h-4" />
            <span className="text-sm">직접 선택</span>
          </button>
        </div>

        {/* 역경매 목록 */}
        {quoteType === "reverse" && !isAuctionDetailView && (
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {reverseAuctions
              .sort((a, b) => {
                // 💡 [1단계] COMPLETED 상태를 최우선으로 정렬
                const aCompleted = a.status === 'COMPLETED';
                const bCompleted = b.status === 'COMPLETED';

                if (aCompleted && !bCompleted) return -1;
                if (!aCompleted && bCompleted) return 1;

                // 같은 상태끼리는 최신순 정렬
                const dateA = new Date(a.createdAt);
                const dateB = new Date(b.createdAt);
                return dateB.getTime() - dateA.getTime();
              })
              .map((auction) => (
                <SSoKCard
                  key={auction.id}
                  className={`p-5 transition-all cursor-pointer ${selectedAuctionId === auction.id
                    ? "shadow-xl border-2 border-primary bg-primary/5"
                    : "hover:shadow-lg border-2 border-transparent hover:border-primary/30"
                    }`}
                  onClick={() => {
                    // 리스트 카드 클릭 시 선택만 하고 전체 화면 전환은 하지 않음
                    if (selectedAuctionId === auction.id) {
                      setSelectedAuctionId(null);
                      setSelectedCompanyId(null);
                    } else {
                      setSelectedAuctionId(auction.id);
                      setSelectedQuoteId(null);
                      setSelectedCompanyId(null);
                    }
                  }}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-base truncate">
                            {auction.designName}
                          </h3>{" "}
                          {/* design -> designName */}
                          {auction.status === "COMPLETED" && ( // COMPLETED로 변경
                            <SSoKBadge
                              variant="success"
                              className="text-xs flex-shrink-0"
                            >
                              완료
                            </SSoKBadge>
                          )}
                          {auction.status === "IN_PROGRESS" && ( // IN_PROGRESS로 변경
                            <SSoKBadge
                              variant="primary"
                              className="text-xs flex-shrink-0"
                            >
                              진행중
                            </SSoKBadge>
                          )}
                          {auction.status === "WAITING" && ( // WAITING으로 변경
                            <span className="text-xs flex-shrink-0 px-2.5 py-1 rounded-lg bg-accent text-muted-foreground border border-border/30">
                              대기중
                            </span>
                          )}
                          {auction.status === "ACTIVE" && ( // ACTIVE로 변경
                            <SSoKBadge
                              variant="warning"
                              className="text-xs flex-shrink-0"
                            >
                              견적중
                            </SSoKBadge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(
                            auction.createdAt
                          ).toLocaleDateString()}{" "}
                          {/* date -> createdAt */}
                        </p>
                      </div>
                    </div>
                    <div className="pt-3 border-t border-border/30 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Receipt className="w-4 h-4 text-primary" />
                        <span className="text-sm">
                          견적{" "}
                          <span className="text-primary">
                            {auction.quotesReceived}개
                          </span>{" "}
                          도착
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                </SSoKCard>
              ))}
          </div>
        )}

        {/* 직접 선택 목록 */}
        {quoteType === "direct" && (
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {directQuotes
              .sort((a, b) => {
                // 💡 [1단계] COMPLETED 상태를 최우선으로 정렬
                const aCompleted = a.status === 'COMPLETED';
                const bCompleted = b.status === 'COMPLETED';

                if (aCompleted && !bCompleted) return -1;
                if (!aCompleted && bCompleted) return 1;

                // 같은 상태끼리는 최신순 정렬
                const dateA = new Date(a.createdAt);
                const dateB = new Date(b.createdAt);
                return dateB.getTime() - dateA.getTime();
              })
              .map((quote) => (
                <SSoKCard
                  key={quote.id}
                  className={`p-5 transition-all cursor-pointer ${selectedQuoteId === quote.id
                    ? "shadow-xl border-2 border-primary bg-primary/5"
                    : "hover:shadow-lg border-2 border-transparent"
                    }`}
                  onClick={() => {
                    // 같은 견적을 다시 클릭하면 토글
                    if (selectedQuoteId === quote.id) {
                      setSelectedQuoteId(null);
                    } else {
                      setSelectedQuoteId(quote.id);
                      setSelectedAuctionId(null);
                    }
                  }}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base">{quote.companyName}</h3>{" "}
                      {/* company -> companyName */}
                      {getStatusBadge(quote.status)}
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">
                        도면: {quote.designName}
                      </p>{" "}
                      {/* design -> designName */}
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(quote.createdAt).toLocaleDateString()}{" "}
                        {/* date -> createdAt */}
                      </p>
                    </div>
                    {quote.amount && (
                      <div className="pt-3 border-t border-border/30">
                        <p className="text-xl text-primary">
                          {quote.amount.toLocaleString()}원
                        </p>
                      </div>
                    )}
                    {!quote.amount &&
                      quote.status === "PENDING" && ( // PENDING으로 변경
                        <div className="pt-3 border-t border-border/30">
                          <p className="text-sm text-muted-foreground">
                            응답 대기중...
                          </p>
                        </div>
                      )}
                  </div>
                </SSoKCard>
              ))}
          </div>
        )}
      </div>

      {/* 오른쪽: 견적 상세 */}
      <div className="hidden md:block flex-1 relative">
        {quoteType === "reverse" && selectedAuctionId ? (
          <div
            className="absolute inset-0 animate-slideIn"
            key={`auction-${selectedAuctionId}`}
          >
            <SSoKCard className="h-full flex flex-col">
              <div className="p-6 border-b border-border/30 flex-shrink-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl mb-2">
                      {
                        reverseAuctions.find((a) => a.id === selectedAuctionId)
                          ?.designName
                      }
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      총{" "}
                      {
                        reverseAuctions.find((a) => a.id === selectedAuctionId)
                          ?.quotesReceived
                      }
                      개의 견적이 도착했습니다
                    </p>
                  </div>
                  {/* 견적 상세보기 버튼 - 항상 표시 */}
                  <SSoKButton
                    variant="primary"
                    onClick={() => {
                      const selectedAuction = reverseAuctions.find(
                        (a) => a.id === selectedAuctionId
                      );
                      // 선택된 견적이 없으면 첫 번째 견적(최저가)을 자동 선택
                      if (!selectedCompanyId && selectedAuction?.quotes && selectedAuction.quotes.length > 0) {
                        const sortedQuotes = [...selectedAuction.quotes].sort((a, b) => a.amount - b.amount);
                        setSelectedCompanyId(sortedQuotes[0].id);
                      }
                      setIsAuctionDetailView(true);
                    }}
                    className="flex-shrink-0"
                  >
                    <ChevronRight className="w-4 h-4 mr-1.5" />
                    견적 상세보기
                  </SSoKButton>
                </div>
              </div>

              {/* 받은 견적 목록 또는 리뷰 작성 패널 */}
              <div className="flex-1 overflow-y-auto p-6">
                {(() => {
                  const selectedAuction = reverseAuctions.find(
                    (a) => a.id === selectedAuctionId
                  );

                  // 완료 상태인 경우 리뷰 작성 패널 표시
                  if (selectedAuction?.status === 'COMPLETED') {
                    const completedQuote = selectedAuction.quotes.find(
                      (q) => q.status === 'COMPLETED'
                    );

                    if (completedQuote) {
                      return (
                        <div className="h-full flex items-center justify-center">
                          <SSoKCard className="max-w-md w-full p-8">
                            <div className="text-center">
                              <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
                                <CheckCircle2 className="w-10 h-10 text-success" />
                              </div>
                              <h3 className="text-2xl mb-3">이사가 완료되었습니다!</h3>
                              <p className="text-muted-foreground mb-6">
                                {completedQuote.companyName}와(과) 함께한 이사는 어떠셨나요?
                                <br />
                                소중한 후기를 남겨주세요.
                              </p>

                              {/* 업체 정보 요약 */}
                              <div className="bg-accent/30 rounded-xl p-5 mb-6 text-left">
                                <div className="flex items-center gap-3 mb-3">
                                  <Building className="w-5 h-5 text-primary" />
                                  <h4 className="text-lg">{completedQuote.companyName}</h4>
                                </div>
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">이사 날짜</span>
                                    <span>
                                      {completedQuote.moveDate &&
                                        new Date(completedQuote.moveDate).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">견적 금액</span>
                                    <span className="text-primary font-medium">
                                      {completedQuote.amount.toLocaleString()}원
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* 리뷰 작성 버튼 */}
                              <SSoKButton
                                variant="primary"
                                className="w-full py-3 mb-3"
                                onClick={() =>
                                  handleReviewClick(
                                    selectedAuction.id,
                                    completedQuote.vendorId,
                                    completedQuote.companyName,
                                    selectedAuction.toAddress // 도착지 주소
                                  )
                                }
                              >
                                <Star className="w-4 h-4 mr-2" />
                                리뷰 작성하기
                              </SSoKButton>

                              {/* 파트너 상세보기 버튼 */}
                              <SSoKButton
                                variant="outline"
                                className="w-full"
                                onClick={() => router.push(`/partner_detail/${completedQuote.vendorId}`)}
                              >
                                업체 정보 보기
                              </SSoKButton>
                            </div>
                          </SSoKCard>
                        </div>
                      );
                    }
                  }

                  // 견적이 없는 경우
                  if (
                    !selectedAuction?.quotes ||
                    selectedAuction.quotes.length === 0
                  ) {
                    return (
                      <div className="h-full flex items-center justify-center">
                        <div className="text-center p-8">
                          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                            <Receipt className="w-10 h-10 text-primary" />
                          </div>
                          <h3 className="text-xl mb-2">
                            아직 견적이 도착하지 않았습니다
                          </h3>
                          <p className="text-sm text-muted-foreground mb-6">
                            업체들이 견적을 검토 중입니다.
                            <br />곧 견적이 도착할 예정이에요!
                          </p>
                          <SSoKButton
                            variant="outline"
                            onClick={() =>
                              alert("알림 설정 기능은 준비중입니다.")
                            }
                          >
                            알림 설정하기
                          </SSoKButton>
                        </div>
                      </div>
                    );
                  }

                  // 일반 견적 리스트 표시
                  return (
                    <div className="space-y-4">
                      {selectedAuction.quotes
                        .sort((a, b) => a.amount - b.amount)
                        .map((quote, index) => (
                          <SSoKCard
                            key={quote.id}
                            className={`p-5 hover:shadow-lg transition-all cursor-pointer ${selectedCompanyId === quote.id
                              ? "border-2 border-primary bg-primary/5"
                              : index === 0
                                ? "border-2 border-success bg-success/5"
                                : "border-2 border-transparent"
                              }`}
                            onClick={() => {
                              // 카드 클릭 시 선택 상태 변경
                              if (selectedCompanyId === quote.id) {
                                setSelectedCompanyId(null);
                              } else {
                                setSelectedCompanyId(quote.id);
                              }
                            }}
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-3">
                                  {index === 0 && (
                                    <SSoKBadge variant="success">
                                      최저가
                                    </SSoKBadge>
                                  )}
                                  {selectedCompanyId === quote.id && (
                                    <SSoKBadge variant="primary">
                                      선택됨
                                    </SSoKBadge>
                                  )}
                                  <h4 className="text-base">
                                    {quote.companyName}
                                  </h4>
                                </div>
                                <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(quote.createdAt).toLocaleDateString()}
                                </p>
                                <p className="text-2xl text-primary mb-4">
                                  {quote.amount.toLocaleString()}원
                                </p>
                                <div className="flex gap-2">
                                  {/* 이 업체 선택하기 버튼 */}
                                  <SSoKButton
                                    variant="primary"
                                    size="sm"
                                    className="flex-1"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSelectQuoteClick(
                                        quote.id,
                                        selectedAuction.id,
                                        quote.companyName,
                                        quote.amount
                                      );
                                    }}
                                  >
                                    이 업체 선택하기
                                  </SSoKButton>
                                  {/* 파트너 상세 페이지로 이동 */}
                                  <SSoKButton
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      router.push(`/partner_detail/${quote.vendorId}`);
                                    }}
                                  >
                                    상세보기
                                  </SSoKButton>
                                </div>
                              </div>
                            </div>
                          </SSoKCard>
                        ))}
                    </div>
                  );
                })()}
              </div>
            </SSoKCard>
          </div>
        ) : quoteType === "direct" && selectedQuoteId ? (
          (() => {
            const selectedQuote = directQuotes.find(
              (q) => q.id === selectedQuoteId
            );
            if (!selectedQuote) return null;

            return (
              <div
                className="absolute inset-0 animate-slideIn"
                key={`quote-${selectedQuoteId}`}
              >
                <SSoKCard className="h-full flex flex-col overflow-hidden">
                  {/* 헤더 */}
                  <div className="p-6 border-b border-border/30">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl mb-1">
                          {selectedQuote.companyName}
                        </h3>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-warning fill-warning" />
                            <span className="text-sm">
                              {selectedQuote.rating}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              ({selectedQuote.reviewCount}개 리뷰)
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          도면: {selectedQuote.designName}
                        </p>
                      </div>
                      {getStatusBadge(selectedQuote.status)}
                    </div>

                    {selectedQuote.certifications &&
                      selectedQuote.certifications.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {selectedQuote.certifications.map((cert) => (
                            <SSoKBadge
                              key={cert}
                              variant="success"
                              className="text-xs"
                            >
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              {cert}
                            </SSoKBadge>
                          ))}
                        </div>
                      )}
                  </div>

                  {/* 컨텐츠 스크롤 영역 */}
                  <div className="flex-1 overflow-y-auto p-8 space-y-8">
                    {/* 응답 대기중인 경우 */}
                    {selectedQuote.status === "PENDING" &&
                      !selectedQuote.amount && (
                        <div className="bg-warning/10 border-2 border-warning/30 rounded-xl p-8 text-center">
                          <Clock className="w-12 h-12 text-warning mx-auto mb-3" />
                          <h4 className="text-lg mb-2">
                            업체의 응답을 기다리는 중입니다
                          </h4>
                          <p className="text-muted-foreground">
                            곧 견적이 도착할 예정입니다
                          </p>
                        </div>
                      )}

                    {/* 거절된 경우 */}
                    {selectedQuote.status === "REJECTED" &&
                      selectedQuote.comment && ( // REJECTED로 변경
                        <div className="bg-error/10 border-2 border-error/30 rounded-xl p-8">
                          <div className="flex items-start gap-3">
                            <XCircle className="w-6 h-6 text-error flex-shrink-0 mt-0.5" />
                            <div>
                              <h4 className="text-lg mb-2 text-error">
                                견적 거절
                              </h4>
                              <p className="text-base leading-relaxed">
                                {selectedQuote.comment}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                    {/* 견적 금액 (수락된 경우) */}
                    {selectedQuote.amount &&
                      selectedQuote.status === "ACCEPTED" && ( // ACCEPTED로 변경
                        <>
                          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-8 border-2 border-primary/30">
                            <div className="text-center">
                              <p className="text-muted-foreground mb-3">
                                총 견적 금액
                              </p>
                              <div className="flex items-baseline justify-center gap-2 mb-2">
                                <span className="text-5xl text-primary">
                                  {selectedQuote.amount.toLocaleString()}
                                </span>
                                <span className="text-2xl">원</span>
                              </div>
                              <p className="text-muted-foreground text-sm">
                                부가세 포함
                              </p>
                            </div>
                          </div>

                          {/* 업체 정보 */}
                          {selectedQuote.companyInfo && (
                            <div>
                              <h4 className="text-lg mb-4">업체 정보</h4>
                              <div className="space-y-3">
                                <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                                  <Phone className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                                  <span className="text-base">
                                    {selectedQuote.companyInfo.phone}
                                  </span>
                                </div>
                                <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/20">
                                  <MapPin className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                  <span className="text-base leading-relaxed">
                                    {selectedQuote.companyInfo.address}
                                  </span>
                                </div>
                                <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                                  <FileText className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                                  <span className="text-base">
                                    사업자번호:{" "}
                                    {selectedQuote.companyInfo.businessNumber}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* 작업 일정 */}
                          {selectedQuote.moveDate &&
                            selectedQuote.availableTime && (
                              <div>
                                <h4 className="text-lg mb-4">작업 일정</h4>
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between p-4 rounded-xl bg-accent/20">
                                    <div className="flex items-center gap-3">
                                      <Calendar className="w-5 h-5 text-primary" />
                                      <span className="text-muted-foreground">
                                        이사 날짜
                                      </span>
                                    </div>
                                    <span className="text-base">
                                      {selectedQuote.moveDate}{" "}
                                      {selectedQuote.availableTime}
                                    </span>
                                  </div>
                                  {selectedQuote.estimatedDuration && (
                                    <div className="flex items-center justify-between p-4 rounded-xl bg-accent/20">
                                      <div className="flex items-center gap-3">
                                        <Clock className="w-5 h-5 text-primary" />
                                        <span className="text-muted-foreground">
                                          예상 소요 시간
                                        </span>
                                      </div>
                                      <span className="text-base">
                                        {selectedQuote.estimatedDuration}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}

                          {/* 포함 서비스 */}
                          {selectedQuote.includedServices &&
                            selectedQuote.includedServices.length > 0 && (
                              <div>
                                <h4 className="text-lg mb-4">포함 서비스</h4>
                                <div className="grid grid-cols-2 gap-3">
                                  {selectedQuote.includedServices.map(
                                    (service) => (
                                      <div
                                        key={service}
                                        className="flex items-center gap-3 p-3 rounded-lg bg-accent/30 border border-border/30"
                                      >
                                        <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                                        <span className="text-base">
                                          {service}
                                        </span>
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                            )}

                          {/* 추가 서비스 */}
                          {selectedQuote.additionalServices &&
                            selectedQuote.additionalServices.length > 0 && (
                              <div>
                                <h4 className="text-lg mb-4">
                                  추가 가능 서비스
                                </h4>
                                <div className="space-y-2">
                                  {selectedQuote.additionalServices.map(
                                    (service) => (
                                      <div
                                        key={service}
                                        className="flex items-center justify-between p-3 rounded-lg bg-input-background border border-input"
                                      >
                                        <div className="flex items-center gap-3">
                                          <Package className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                                          <span className="text-base">
                                            {service}
                                          </span>
                                        </div>
                                        <span className="text-muted-foreground text-sm">
                                          (별도 문의)
                                        </span>
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                            )}

                          {/* 업체 메시지 */}
                          {selectedQuote.comment && (
                            <div>
                              <h4 className="text-lg mb-4">업체 메시지</h4>
                              <div className="bg-accent/30 rounded-xl p-5 border border-border/30">
                                <div className="flex items-start gap-3">
                                  <MessageCircle className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                  <p className="text-base leading-relaxed">
                                    {selectedQuote.comment}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </>
                      )}

                    {/* 업체 정보만 표시 (거절되었지만 정보는 보여주기) */}
                    {selectedQuote.status === "REJECTED" &&
                      selectedQuote.companyInfo && (
                        <div>
                          <h4 className="text-lg mb-4">업체 정보</h4>
                          <div className="space-y-3">
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                              <Phone className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                              <span className="text-base">
                                {selectedQuote.companyInfo.phone}
                              </span>
                            </div>
                            <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/20">
                              <MapPin className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                              <span className="text-base leading-relaxed">
                                {selectedQuote.companyInfo.address}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                              <FileText className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                              <span className="text-base">
                                사업자번호:{" "}
                                {selectedQuote.companyInfo.businessNumber}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                  </div>

                  {/* 하단 액션 버튼 */}
                  <div className="px-6 py-4 border-t border-border/30 space-y-2">
                    {selectedQuote.status === "COMPLETED" && (
                      <>
                        <SSoKButton
                          variant="primary"
                          className="w-full py-3"
                          onClick={() => handleReviewClick(selectedQuote.estimateRequestId, selectedQuote.vendorId, selectedQuote.companyName)}
                        >
                          <Star className="w-4 h-4 mr-1.5" />
                          리뷰 작성하기
                        </SSoKButton>
                        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
                          <CheckCircle2 className="w-4 h-4 inline mr-2" />
                          이사가 완료되었습니다. 서비스는 어떠셨나요?
                        </div>
                      </>
                    )}
                    {selectedQuote.status === "ACCEPTED" && (
                      <>
                        {/* [백엔드 연동] TODO: 이사 확정하기 API 필요 */}
                        <SSoKButton
                          variant="primary"
                          className="w-full py-3"
                          onClick={() =>
                            alert("이사 확정하기 기능은 준비중입니다.")
                          }
                        >
                          <CheckCircle2 className="w-4 h-4 mr-1.5" />
                          이사 확정하기
                        </SSoKButton>
                        <div className="grid grid-cols-2 gap-2">
                          {/* [백엔드 연동] TODO: 문의하기 API 필요 */}
                          <SSoKButton
                            variant="ghost"
                            className="w-full"
                            onClick={() =>
                              alert("문의하기 기능은 준비중입니다.")
                            }
                          >
                            <MessageCircle className="w-4 h-4 mr-1.5" />
                            문의하기
                          </SSoKButton>
                          {/* [백엔드 연동] TODO: 전화하기 API 필요 */}
                          <SSoKButton
                            variant="ghost"
                            className="w-full"
                            onClick={() =>
                              alert("전화하기 기능은 준비중입니다.")
                            }
                          >
                            <Phone className="w-4 h-4 mr-1.5" />
                            전화하기
                          </SSoKButton>
                        </div>
                      </>
                    )}
                    {selectedQuote.status === "PENDING" && (
                      <>
                        <SSoKButton
                          variant="primary"
                          className="w-full py-3"
                          onClick={() =>
                            handleSelectQuoteClick(
                              selectedQuote.id,
                              selectedQuote.estimateRequestId,
                              selectedQuote.companyName,
                              selectedQuote.amount || 0
                            )
                          }
                        >
                          <CheckCircle2 className="w-4 h-4 mr-1.5" />이 견적
                          수락하기
                        </SSoKButton>
                        <div className="grid grid-cols-2 gap-2">
                          {/* [백엔드 연동] TODO: 문의하기 API 필요 */}
                          <SSoKButton
                            variant="ghost"
                            className="w-full"
                            onClick={() => alert("문의하기 기능은 준비중입니다.")}
                          >
                            <MessageCircle className="w-4 h-4 mr-1.5" />
                            문의하기
                          </SSoKButton>
                          {/* [백엔드 연동] TODO: 전화하기 API 필요 */}
                          <SSoKButton
                            variant="ghost"
                            className="w-full"
                            onClick={() => alert("전화하기 기능은 준비중입니다.")}
                          >
                            <Phone className="w-4 h-4 mr-1.5" />
                            전화하기
                          </SSoKButton>
                        </div>
                      </>
                    )}
                    {selectedQuote.status === "REJECTED" && (
                      <SSoKButton
                        variant="outline"
                        className="w-full"
                        onClick={() =>
                          alert("다른 업체 찾기 기능은 준비중입니다.")
                        }
                      >
                        다른 업체 찾기
                      </SSoKButton>
                    )}
                  </div>
                </SSoKCard>
              </div>
            );
          })()
        ) : (
          <div className="h-full flex items-center justify-center">
            <SSoKCard className="p-12 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                {quoteType === "reverse" ? (
                  <Layers className="w-10 h-10 text-primary" />
                ) : (
                  <UserCheck className="w-10 h-10 text-primary" />
                )}
              </div>
              <h3 className="text-xl mb-2">
                {quoteType === "reverse"
                  ? "역경매 견적을 선택해주세요"
                  : "직접 선택 견적을 선택해주세요"}
              </h3>
              <p className="text-muted-foreground text-sm">
                {quoteType === "reverse"
                  ? "왼쪽 목록서 도면을 클릭하면\n받은 견적들을 비교할 수 있습니다"
                  : "왼쪽 목록에서 견적을 클릭하면\n상세 내용을 확인할 수 있습니다"}
              </p>
            </SSoKCard>
          </div>
        )}
      </div>

      {/* 선입금 결제 모달 */}
      <DepositPaymentModal
        isOpen={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false);
          setPendingQuoteSelection(null);
        }}
        onSuccess={handlePaymentConfirm}
        estimateId={pendingQuoteSelection?.auctionId || ""}
        quoteId={pendingQuoteSelection?.quoteId || ""}
        companyName={pendingQuoteSelection?.companyName || ""}
        quotePrice={pendingQuoteSelection?.amount || 0}
      />

      {/* 리뷰 작성 모달 */}
      <ReviewFormModal
        isOpen={showReviewModal}
        onClose={() => {
          setShowReviewModal(false);
          setReviewTarget(null);
        }}
        onSubmit={handleReviewSubmit}
        initialPartnerId={reviewTarget?.partnerId}
        initialPartnerName={reviewTarget?.partnerName}
        initialRegion={reviewTarget?.region}
      />
    </div>
  );
};

export default QuotesTab;
