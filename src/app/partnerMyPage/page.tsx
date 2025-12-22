"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { User, Receipt, Send, MessageSquare, Settings, Image } from "lucide-react";
import { SSoKCard } from "@/components/design-system/SSoKCard";
import { SSoKBadge } from "@/components/design-system/SSoKBadge";
import { useAuth } from "@/context/AuthContext";
import { useSearchParams } from "next/navigation";
import { getVendorDashboard, getVendorEstimates, getMySentQuotes, getVendorReviews, replyToReview, deleteReply, getMyPortfolios } from "@/app/api/vendorService";
import { VendorDashboardResponse, VendorEstimateListResponse, ReviewResponse, PortfolioResponse } from "@/types";
import PartnerOverview from "./components/PartnerOverview";
import PartnerRequests from "./components/PartnerRequests";
import PartnerSentQuotes from "./components/PartnerSentQuotes";
import PartnerReviews from "./components/PartnerReviews";
import PartnerSettings from "./components/PartnerSettings";
import PartnerPortfolio from "./components/PartnerPortfolio";
import Link from "next/link";

type TabType = "overview" | "requests" | "sentQuotes" | "reviews" | "portfolio" | "settings";

function PartnerMyPageContent() {
  const { user, isAuthenticated } = useAuth();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [isMobile, setIsMobile] = useState(false);

  console.log('🎨 [파트너] 렌더링 - activeTab:', activeTab);

  // URL 쿼리 파라미터에서 탭 읽기
  useEffect(() => {
    if (!searchParams) {
      console.log('⚠️ [파트너] searchParams가 없음');
      return;
    }
    const tab = searchParams.get('tab') as TabType;
    console.log('🔍 [파트너] URL 쿼리 파라미터 - tab:', tab);
    console.log('🔍 [파트너] 변경 전 activeTab:', activeTab);
    if (tab && ['overview', 'requests', 'sentQuotes', 'reviews', 'portfolio', 'settings'].includes(tab)) {
      console.log('✅ [파트너] 탭 변경 시도:', activeTab, '->', tab);
      setActiveTab(tab);
      // 변경 직후 확인
      setTimeout(() => {
        console.log('🔍 [파트너] 변경 후 activeTab 확인 (비동기)');
      }, 100);
    } else {
      console.log('❌ [파트너] 유효하지 않은 탭:', tab);
    }
  }, [searchParams]);

  // API 데이터 상태
  const [dashboardData, setDashboardData] = useState<VendorDashboardResponse | null>(null);
  const [estimateRequests, setEstimateRequests] = useState<VendorEstimateListResponse[]>([]);
  const [sentQuotes, setSentQuotes] = useState<any[]>([]);
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [portfolios, setPortfolios] = useState<PortfolioResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // UI 상태
  const [requestType, setRequestType] = useState<"reverse" | "direct">("reverse");
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [quoteFilter, setQuoteFilter] = useState<"all" | "pending" | "accepted" | "rejected" | "completed">("all");

  // 리뷰 필터
  const [reviewRatingFilter, setReviewRatingFilter] = useState<"all" | 5 | 4 | 3 | 2 | 1>("all");
  const [reviewReplyFilter, setReviewReplyFilter] = useState<"all" | "replied" | "unreplied">("all");

  // 답글 수정
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  // 비밀번호 유효성 검사
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordStrength, setPasswordStrength] = useState<"weak" | "medium" | "strong" | null>(null);

  // 데이터 가져오기
  const fetchData = useCallback(async () => {
    if (!isAuthenticated || !user || user.role !== 'VENDOR') return;

    try {
      setIsLoading(true);
      const [dashboard, estimates, quotes, myPortfolios] = await Promise.all([
        getVendorDashboard(),
        getVendorEstimates(),
        getMySentQuotes(),
        getMyPortfolios(),
      ]);

      setDashboardData(dashboard);
      setEstimateRequests(estimates);
      setSentQuotes(quotes);
      setPortfolios(myPortfolios);

      // 리뷰는 사용자 ID로 가져오기
      if (user.id) {
        const vendorReviews = await getVendorReviews(user.id);
        setReviews(vendorReviews);
      }
    } catch (error) {
      console.error('데이터 로드 실패:', error);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // 비밀번호 유효성 검사 함수
  const validatePassword = (password: string) => {
    if (!password) {
      setPasswordError("");
      setPasswordStrength(null);
      return;
    }

    if (password.length < 8) {
      setPasswordError("비밀번호는 최소 8자 이상이어야 합니다");
      setPasswordStrength("weak");
      return;
    }

    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    const strength = [
      hasUpperCase,
      hasLowerCase,
      hasNumber,
      hasSpecialChar,
    ].filter(Boolean).length;

    if (strength < 2) {
      setPasswordError("영문, 숫자, 특수문자 중 2가지 이상 포함해주세요");
      setPasswordStrength("weak");
    } else if (strength === 2) {
      setPasswordError("");
      setPasswordStrength("medium");
    } else {
      setPasswordError("");
      setPasswordStrength("strong");
    }
  };

  // 비밀번호 확인 검사 함수
  const validateConfirmPassword = (confirm: string) => {
    if (!confirm) {
      setPasswordError("");
      return;
    }

    if (newPassword !== confirm) {
      setPasswordError("비밀번호가 일치하지 않습니다");
    } else {
      setPasswordError("");
    }
  };

  // 비밀번호 입력 핸들러
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewPassword(value);
    validatePassword(value);
    if (confirmPassword) {
      validateConfirmPassword(confirmPassword);
    }
  };

  // 비밀번호 확인 입력 핸들러
  const handleConfirmPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setConfirmPassword(value);
    validateConfirmPassword(value);
  };

  // 비밀번호 강도 색상
  const getStrengthColor = () => {
    if (!passwordStrength) return "bg-border";
    if (passwordStrength === "weak") return "bg-error";
    if (passwordStrength === "medium") return "bg-warning";
    return "bg-success";
  };

  // 비밀번호 강도 텍스트
  const getStrengthText = () => {
    if (!passwordStrength) return "";
    if (passwordStrength === "weak") return "약함";
    if (passwordStrength === "medium") return "보통";
    return "강함";
  };

  // 인증되지 않은 경우
  if (!isAuthenticated || !user) {
    return (
      <div className="w-full min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">로그인이 필요한 페이지입니다.</p>
          <Link href="/login" className="text-primary hover:underline mt-4 inline-block">
            로그인 페이지로 이동
          </Link>
        </div>
      </div>
    );
  }

  // VENDOR 권한이 아닌 경우
  if (user.role !== 'VENDOR') {
    return (
      <div className="w-full min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">업체 회원 전용 페이지입니다.</p>
          <Link href="/userMyPage" className="text-primary hover:underline mt-4 inline-block">
            일반 마이페이지로 이동
          </Link>
        </div>
      </div>
    );
  }

  // 답글 저장 함수
  const handleSaveReply = async (reviewId: string) => {
    const reply = replyText[reviewId];
    if (!reply || !reply.trim()) {
      alert('답글 내용을 입력해주세요.');
      return;
    }

    try {
      await replyToReview(reviewId, reply.trim());
      alert('답글이 성공적으로 저장되었습니다!');

      // 리뷰 목록 다시 불러오기
      if (user?.id) {
        const vendorReviews = await getVendorReviews(user.id);
        setReviews(vendorReviews);
      }

      // 편집 모드 종료
      setEditingReplyId(null);
    } catch (error) {
      console.error('답글 저장 실패:', error);
      alert('답글 저장에 실패했습니다. 다시 시도해주세요.');
    }
  };

  // 답글 삭제 함수
  const handleDeleteReply = async (reviewId: string) => {
    try {
      await deleteReply(reviewId);
      alert('답글이 성공적으로 삭제되었습니다!');

      // 리뷰 목록 다시 불러오기
      if (user?.id) {
        const vendorReviews = await getVendorReviews(user.id);
        setReviews(vendorReviews);
      }
    } catch (error) {
      console.error('답글 삭제 실패:', error);
      alert('답글 삭제에 실패했습니다. 다시 시도해주세요.');
    }
  };

  const tabs = [
    { id: "overview" as TabType, label: "개요", icon: User },
    { id: "requests" as TabType, label: "견적 요청", icon: Receipt },
    { id: "sentQuotes" as TabType, label: "보낸 견적", icon: Send },
    { id: "reviews" as TabType, label: "리뷰 관리", icon: MessageSquare },
    { id: "portfolio" as TabType, label: "포트폴리오", icon: Image },
    { id: "settings" as TabType, label: "업체정보", icon: Settings },
  ];

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<
      string,
      {
        label: string;
        variant: "default" | "primary" | "success" | "warning" | "error";
      }
    > = {
      pending: { label: "대기중", variant: "warning" },
      REQUESTED: { label: "대기중", variant: "warning" },
      submitted: { label: "제출완료", variant: "primary" },
      IN_PROGRESS: { label: "진행중", variant: "primary" },
      accepted: { label: "수락됨", variant: "success" },
      COMPLETED: { label: "완료됨", variant: "success" },
      SELECTED: { label: "수락됨", variant: "success" }, // 💡 "선택됨" → "수락됨" 변경
      rejected: { label: "거절됨", variant: "error" },
      CANCELED: { label: "취소됨", variant: "error" },
      expired: { label: "마감", variant: "default" },
    };
    const config = statusConfig[status] || {
      label: status,
      variant: "default" as const,
    };
    return <SSoKBadge variant={config.variant}>{config.label}</SSoKBadge>;
  };

  // 파트너 데이터 구성 (User 데이터에서 추출)
  const partnerData = {
    companyName: user.companyName || user.name || "업체명",
    email: user.email,
    phone: user.contact || "",
    address: user.address || "",
    businessNumber: user.businessRegistrationNumber || "",
    profileImageUrl: user.profileImageUrl || undefined,
    longDescription: user.longDescription,
    workingHours: user.workingHours,
    serviceArea: user.serviceArea,
    experience: user.experience,
    teamSize: user.teamSize,
    insurance: user.insurance,
    rating: dashboardData?.averageRating || 0,
    reviewCount: dashboardData?.reviewCount || 0,
    joinDate: user.createdAt ? new Date(user.createdAt).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).replace(/\. /g, '.').replace(/\.$/, '') : "",
    avatar: "🏢",
  };

  // 통계 데이터
  const statsData = {
    totalRequests: dashboardData?.totalRequests || 0,
    pendingRequests: dashboardData?.openEstimateCount || 0,
    sentQuotes: dashboardData?.submittedQuoteCount || 0,
    acceptedQuotes: dashboardData?.acceptedQuotes || 0,
    totalReviews: dashboardData?.reviewCount || 0,
    monthlyRevenue: dashboardData?.monthlyRevenue || 0,
  };

  // 역경매 요청 필터링
  const reverseRequests = estimateRequests.filter(req => req.requestMethod === 'AUCTION');

  // 직접 요청 필터링
  const directRequests = estimateRequests.filter(req => req.requestMethod === 'DIRECT');

  // 리뷰 데이터 변환 (백엔드 ReviewResponse -> 컴포넌트 형식)
  const transformedReviews = reviews.map(review => ({
    id: review.reviewId, // 문자열 ID로 유지
    customerName: review.reviewerName,
    rating: review.rating,
    date: new Date(review.createdAt).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).replace(/\. /g, '.').replace(/\.$/, ''),
    content: review.content,
    helpful: review.helpfulCount || 0,
    projectType: review.serviceType || review.projectName || "이사",
    hasReply: !!(review.vendorReply && review.vendorReply.trim()), // 답글 여부 확인
    vendorReply: review.vendorReply || null, // 답글 내용
    repliedAt: review.repliedAt || null, // 답글 작성 시간
  }));

  if (isLoading) {
    return (
      <div className="w-full min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">데이터를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* 사이드바 (데스크톱) */}
          {!isMobile && (
            <aside className="w-64 flex-shrink-0">
              <div className="sticky top-24">
                <SSoKCard className="p-4">
                  <nav className="space-y-1">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === tab.id
                            ? "bg-primary text-white shadow-lg"
                            : "hover:bg-accent/50 text-foreground"
                            }`}
                        >
                          <Icon className="w-5 h-5" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </SSoKCard>
              </div>
            </aside>
          )}

          {/* 메인 콘텐츠 */}
          <main className="flex-1 min-w-0">
            {/* 모바일 탭 */}
            {isMobile && (
              <div className="mb-6 overflow-x-auto">
                <div className="flex gap-2 pb-2">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${activeTab === tab.id
                          ? "bg-primary text-white shadow-lg"
                          : "bg-card hover:bg-accent/50"
                          }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-sm">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 콘텐츠 영역 */}
            <div className="animate-fadeIn">
              {activeTab === "overview" && (
                <PartnerOverview
                  partner={partnerData}
                  stats={statsData}
                  recentRequests={estimateRequests.slice(0, 3).map(req => ({
                    id: req.id || '', // ID를 문자열로 직접 사용
                    customerName: req.customerName || '',
                    design: req.layoutName || '',
                    moveType: req.moveType || '',
                    fromAddress: req.fromAddress || '',
                    toAddress: req.toAddress || '',
                    moveDate: req.moveDate || '',
                    requestDate: req.requestedAt || '',
                    status: req.status ? req.status.toLowerCase() : 'requested',
                    quotesReceived: req.quotesReceived || 0,
                  }))}
                  recentReviews={transformedReviews.slice(0, 3)}
                  onTabChange={setActiveTab}
                  getStatusBadge={getStatusBadge}
                />
              )}
              {activeTab === "requests" && (
                <PartnerRequests
                  requestType={requestType}
                  setRequestType={setRequestType}
                  reverseRequests={reverseRequests.map(req => {
                    // volumeInfo에서 박스 수량 추출
                    let boxCount = 0;
                    if (req.volumeInfo) {
                      const match = req.volumeInfo.match(/(\d+)\s*박스/);
                      if (match) {
                        boxCount = parseInt(match[1], 10);
                      }
                    }

                    return {
                      id: req.id,
                      layoutId: req.layoutId,
                      customerName: req.customerName,
                      customerPhone: req.customerPhone || "", // 💡 고객 전화번호 추가 (undefined 방지)
                      design: req.layoutName,
                      pdfUrl: req.pdfUrl,
                      imageUrl: req.imageUrl,
                      moveType: req.moveType,
                      fromAddress: req.fromAddress,
                      toAddress: req.toAddress,
                      moveDate: req.moveDate,
                      requestDate: req.requestedAt,
                      quotesReceived: req.quotesReceived || 0,
                      status: req.status.toLowerCase(),
                      details: {
                        fromElevator: req.fromBuildingInfo?.isElevatorAvailable || false,
                        toElevator: req.toBuildingInfo?.isElevatorAvailable || false,
                        hasLargeFurniture: false,
                        needsPacking: false,
                        boxCount: boxCount,
                        customerPhone: req.customerPhone || "", // 💡 details에도 고객 전화번호 추가
                      },
                      fromBuildingInfo: req.fromBuildingInfo,
                      toBuildingInfo: req.toBuildingInfo,
                      volumeInfo: req.volumeInfo,
                      totalVolume: req.totalVolume,
                      estimatedTrucks: req.estimatedTrucks,
                      additionalRequests: req.additionalRequests,
                      distanceKm: req.distanceKm,
                      estimatedTravelTime: req.estimatedTravelTime,
                      classifiedTags: req.classifiedTags,
                      summarizedRequests: req.summarizedRequests,
                    };
                  })}
                  directRequests={directRequests.map(req => {
                    // volumeInfo에서 박스 수량 추출
                    let boxCount = 0;
                    if (req.volumeInfo) {
                      const match = req.volumeInfo.match(/(\d+)\s*박스/);
                      if (match) {
                        boxCount = parseInt(match[1], 10);
                      }
                    }

                    return {
                      id: req.id,
                      layoutId: req.layoutId,
                      customerName: req.customerName,
                      customerPhone: req.customerPhone || "", // 💡 고객 전화번호 추가 (undefined 방지)
                      design: req.layoutName,
                      pdfUrl: req.pdfUrl,
                      imageUrl: req.imageUrl,
                      moveType: req.moveType,
                      fromAddress: req.fromAddress,
                      toAddress: req.toAddress,
                      moveDate: req.moveDate,
                      requestDate: req.requestedAt,
                      status: req.status.toLowerCase(),
                      details: {
                        fromElevator: req.fromBuildingInfo?.isElevatorAvailable || false,
                        toElevator: req.toBuildingInfo?.isElevatorAvailable || false,
                        hasLargeFurniture: false,
                        needsPacking: false,
                        boxCount: boxCount,
                        customerPhone: req.customerPhone || "", // 💡 details에도 고객 전화번호 추가
                      },
                      fromBuildingInfo: req.fromBuildingInfo,
                      toBuildingInfo: req.toBuildingInfo,
                      volumeInfo: req.volumeInfo,
                      totalVolume: req.totalVolume,
                      estimatedTrucks: req.estimatedTrucks,
                      additionalRequests: req.additionalRequests,
                      distanceKm: req.distanceKm,
                      estimatedTravelTime: req.estimatedTravelTime,
                      classifiedTags: req.classifiedTags,
                      summarizedRequests: req.summarizedRequests,
                    };
                  })}
                  selectedRequestId={selectedRequestId}
                  setSelectedRequestId={setSelectedRequestId}
                  getStatusBadge={getStatusBadge}
                  onQuoteSubmitted={fetchData}
                />
              )}
              {activeTab === "sentQuotes" && (
                <PartnerSentQuotes
                  quotes={sentQuotes}
                  quoteFilter={quoteFilter}
                  setQuoteFilter={setQuoteFilter}
                  getStatusBadge={getStatusBadge}
                  onQuotesRefresh={fetchData}
                />
              )}
              {activeTab === "reviews" && (
                <PartnerReviews
                  reviews={transformedReviews}
                  partnerName={partnerData.companyName}
                  partnerRating={partnerData.rating}
                  partnerReviewCount={partnerData.reviewCount}
                  reviewRatingFilter={reviewRatingFilter}
                  setReviewRatingFilter={setReviewRatingFilter}
                  reviewReplyFilter={reviewReplyFilter}
                  setReviewReplyFilter={setReviewReplyFilter}
                  editingReplyId={editingReplyId}
                  setEditingReplyId={setEditingReplyId}
                  replyText={replyText}
                  setReplyText={setReplyText}
                  onSaveReply={handleSaveReply}
                  onDeleteReply={handleDeleteReply}
                />
              )}
              {activeTab === "portfolio" && (
                <PartnerPortfolio
                  portfolios={portfolios}
                  onPortfoliosUpdated={fetchData}
                />
              )}
              {activeTab === "settings" && (
                <PartnerSettings
                  partner={partnerData}
                  newPassword={newPassword}
                  setNewPassword={setNewPassword}
                  confirmPassword={confirmPassword}
                  setConfirmPassword={setConfirmPassword}
                  passwordError={passwordError}
                  passwordStrength={passwordStrength}
                  handlePasswordChange={handlePasswordChange}
                  handleConfirmPasswordChange={handleConfirmPasswordChange}
                  getStrengthColor={getStrengthColor}
                  getStrengthText={getStrengthText}
                  onProfileUpdated={fetchData}
                />
              )}
            </div>
          </main>
        </div>
      </div>

      {/* CSS 애니메이션 */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

export default function PartnerMyPage() {
  return (
    <Suspense fallback={
      <div className="w-full min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">데이터를 불러오는 중...</p>
        </div>
      </div>
    }>
      <PartnerMyPageContent />
    </Suspense>
  );
}
