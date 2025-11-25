"use client";

import React, { useState } from "react";
import { User, Receipt, Send, MessageSquare, Settings } from "lucide-react";
import { SSoKCard } from "@/components/design-system/SSoKCard";
import { SSoKBadge } from "@/components/design-system/SSoKBadge";
import PartnerOverview from "./components/PartnerOverview";
import PartnerRequests from "./components/PartnerRequests";
import PartnerSentQuotes from "./components/PartnerSentQuotes";
import PartnerReviews from "./components/PartnerReviews";
import PartnerSettings from "./components/PartnerSettings";

type TabType = "overview" | "requests" | "sentQuotes" | "reviews" | "settings";

// 임시 데이터
const mockPartner = {
  companyName: "안심이사센터",
  email: "partner@ansim.com",
  phone: "02-1234-5678",
  address: "서울시 강남구 테헤란로 123",
  businessNumber: "123-45-67890",
  rating: 4.8,
  reviewCount: 342,
  joinDate: "2023.03.15",
  avatar: "🏢",
};

const mockStats = {
  totalRequests: 45,
  pendingRequests: 8,
  sentQuotes: 38,
  acceptedQuotes: 12,
  totalReviews: 342,
  monthlyRevenue: 15800000,
};

// 받은 견적 요청 (역경매)
const mockReverseAuctionRequests = [
  {
    id: 1,
    customerName: "김쏘옥",
    design: "우리집 거실 배치도",
    moveType: "원룸",
    fromAddress: "서울시 강남구 역삼동",
    toAddress: "서울시 송파구 잠실동",
    moveDate: "2024-12-15",
    requestDate: "2024.11.10",
    quotesReceived: 5,
    status: "pending",
    details: {
      fromElevator: false,
      toElevator: true,
      hasLargeFurniture: true,
      needsPacking: true,
      boxCount: 20,
    },
  },
  {
    id: 2,
    customerName: "이동욱",
    design: "안방 가구 배치",
    moveType: "투룸",
    fromAddress: "서울시 마포구 공덕동",
    toAddress: "서울시 용산구 한남동",
    moveDate: "2024-12-20",
    requestDate: "2024.11.12",
    quotesReceived: 3,
    status: "submitted",
    details: {
      fromElevator: true,
      toElevator: true,
      hasLargeFurniture: false,
      needsPacking: false,
      boxCount: 15,
    },
  },
];

// 받은 견적 요청 (직접 선택)
const mockDirectRequests = [
  {
    id: 3,
    customerName: "박민수",
    design: "주방 리모델링",
    moveType: "쓰리룸",
    fromAddress: "서울시 강동구 천호동",
    toAddress: "서울시 강남구 대치동",
    moveDate: "2024-12-18",
    requestDate: "2024.11.11",
    status: "pending",
    details: {
      fromElevator: true,
      toElevator: false,
      hasLargeFurniture: true,
      needsPacking: true,
      boxCount: 30,
    },
  },
];

// 보낸 견적
const mockSentQuotes = [
  {
    id: 101,
    customerName: "김쏘옥",
    design: "우리집 거실 배치도",
    amount: 850000,
    submitDate: "2024.11.12",
    status: "pending",
    moveDate: "2024-12-15",
    estimatedDuration: "4-5시간",
    requestType: "reverse_auction",
  },
  {
    id: 102,
    customerName: "정수진",
    design: "안방 가구 배치",
    amount: 920000,
    submitDate: "2024.11.10",
    status: "accepted",
    moveDate: "2024-12-10",
    estimatedDuration: "4시간",
    requestType: "direct",
  },
  {
    id: 103,
    customerName: "최영희",
    design: "베란다 확장",
    amount: 780000,
    submitDate: "2024.11.08",
    status: "rejected",
    moveDate: "2024-12-05",
    estimatedDuration: "3시간",
    requestType: "reverse_auction",
  },
];

// 받은 리뷰
const mockReviews = [
  {
    id: 1,
    customerName: "김쏘옥",
    rating: 5,
    date: "2024.11.14",
    content:
      "정말 친절하고 꼼꼼하게 이사해주셨어요! 가구 하나하나 소중히 다뤄주시고 배치까지 완벽했습니다.",
    helpful: 12,
    projectType: "원룸 이사",
    hasReply: true,
  },
  {
    id: 2,
    customerName: "이동욱",
    rating: 5,
    date: "2024.11.10",
    content:
      "시간 약속을 잘 지키고 빠르게 처리해주셨습니다. 추가 비용도 없었고 만족스러웠어요.",
    helpful: 8,
    projectType: "투룸 이사",
    hasReply: false,
  },
  {
    id: 3,
    customerName: "박민수",
    rating: 4,
    date: "2024.11.05",
    content:
      "전반적으로 좋았습니다. 다만 조금 더 빨리 끝났으면 하는 아쉬움이 있네요.",
    helpful: 5,
    projectType: "쓰리룸 이사",
    hasReply: true,
  },
  {
    id: 4,
    customerName: "최지영",
    rating: 5,
    date: "2024.11.01",
    content:
      "이사 경험이 많지 않아 걱정했는데, 처음부터 끝까지 친절하게 안내해주셔서 감사했습니다!",
    helpful: 15,
    projectType: "원룸 이사",
    hasReply: true,
  },
  {
    id: 5,
    customerName: "정수진",
    rating: 3,
    date: "2024.10.28",
    content: "가격은 합리적이었으나 시간이 예상보다 오래 걸렸습니다.",
    helpful: 3,
    projectType: "투룸 이사",
    hasReply: false,
  },
  {
    id: 6,
    customerName: "강민호",
    rating: 5,
    date: "2024.10.25",
    content: "포장부터 정리까지 완벽했습니다. 강력 추천합니다!",
    helpful: 20,
    projectType: "쓰리룸 이사",
    hasReply: true,
  },
  {
    id: 7,
    customerName: "윤서현",
    rating: 4,
    date: "2024.10.20",
    content: "직원분들이 모두 친절하고 짐을 조심스럽게 다뤄주셨어요.",
    helpful: 7,
    projectType: "원룸 이사",
    hasReply: false,
  },
  {
    id: 8,
    customerName: "한지우",
    rating: 2,
    date: "2024.10.15",
    content: "몇 가지 물건이 파손되어 아쉬웠습니다. 보상은 잘 해주셨습니다.",
    helpful: 4,
    projectType: "투룸 이사",
    hasReply: true,
  },
];

export default function PartnerMyPage() {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [isMobile, setIsMobile] = useState(false);
  const [requestType, setRequestType] = useState<"reverse" | "direct">(
    "reverse"
  );
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(
    null
  );
  const [quoteFilter, setQuoteFilter] = useState<
    "all" | "pending" | "accepted" | "rejected"
  >("all");

  // 리뷰 필터
  const [reviewRatingFilter, setReviewRatingFilter] = useState<
    "all" | 5 | 4 | 3 | 2 | 1
  >("all");
  const [reviewReplyFilter, setReviewReplyFilter] = useState<
    "all" | "replied" | "unreplied"
  >("all");

  // 답글 수정
  const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState<Record<number, string>>({});

  // 비밀번호 유효성 검사
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordStrength, setPasswordStrength] = useState<
    "weak" | "medium" | "strong" | null
  >(null);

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

  const tabs = [
    { id: "overview" as TabType, label: "개요", icon: User },
    { id: "requests" as TabType, label: "견적 요청", icon: Receipt },
    { id: "sentQuotes" as TabType, label: "보낸 견적", icon: Send },
    { id: "reviews" as TabType, label: "리뷰 관리", icon: MessageSquare },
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
      submitted: { label: "제출완료", variant: "primary" },
      accepted: { label: "수락됨", variant: "success" },
      rejected: { label: "거절됨", variant: "error" },
      expired: { label: "마감", variant: "default" },
    };
    const config = statusConfig[status] || {
      label: status,
      variant: "default" as const,
    };
    return <SSoKBadge variant={config.variant}>{config.label}</SSoKBadge>;
  };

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
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                            activeTab === tab.id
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
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                          activeTab === tab.id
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
                  partner={mockPartner}
                  stats={mockStats}
                  recentRequests={[
                    ...mockReverseAuctionRequests,
                    ...mockDirectRequests,
                  ]}
                  recentReviews={mockReviews}
                  onTabChange={setActiveTab}
                  getStatusBadge={getStatusBadge}
                />
              )}
              {activeTab === "requests" && (
                <PartnerRequests
                  requestType={requestType}
                  setRequestType={setRequestType}
                  reverseRequests={mockReverseAuctionRequests}
                  directRequests={mockDirectRequests}
                  selectedRequestId={selectedRequestId}
                  setSelectedRequestId={setSelectedRequestId}
                  getStatusBadge={getStatusBadge}
                />
              )}
              {activeTab === "sentQuotes" && (
                <PartnerSentQuotes
                  quotes={mockSentQuotes}
                  quoteFilter={quoteFilter}
                  setQuoteFilter={setQuoteFilter}
                  getStatusBadge={getStatusBadge}
                />
              )}
              {activeTab === "reviews" && (
                <PartnerReviews
                  reviews={mockReviews}
                  partnerName={mockPartner.companyName}
                  partnerRating={mockPartner.rating}
                  partnerReviewCount={mockPartner.reviewCount}
                  reviewRatingFilter={reviewRatingFilter}
                  setReviewRatingFilter={setReviewRatingFilter}
                  reviewReplyFilter={reviewReplyFilter}
                  setReviewReplyFilter={setReviewReplyFilter}
                  editingReplyId={editingReplyId}
                  setEditingReplyId={setEditingReplyId}
                  replyText={replyText}
                  setReplyText={setReplyText}
                />
              )}
              {activeTab === "settings" && (
                <PartnerSettings
                  partner={mockPartner}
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
