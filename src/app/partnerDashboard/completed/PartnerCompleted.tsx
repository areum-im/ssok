"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  MapPin,
  Calendar,
  DollarSign as DollarSignIcon,
  Star,
  TrendingUp,
  Download,
  Filter,
  MessageSquare,
  Send,
  X,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import ReceiptModal from '../components/partner/ReceiptModal';
import { useAuth } from '@/context/AuthContext';
import { getMySentQuotes } from '@/app/api/vendorService';
import { maskName } from '@/utils/maskName';
import { getReviewsByVendor, replyToReview, deleteReviewReply } from '@/app/api/reviewService';
import { SentQuoteResponse, ReviewResponse } from '@/types';

export default function PartnerCompleted() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [selectedMove, setSelectedMove] = useState<any>(null);
  const itemsPerPage = 6;

  // 완료된 이사 내역
  const completedMoves = [
    {
      id: 1,
      customer: '김*수',
      floorPlanName: '강남 신혼집 배치도',
      location: '서울시 강남구 역삼동 → 서울시 송파구 잠실동',
      completedDate: '2025.01.15',
      amount: '1,200,000',
      rating: 5,
      review: '정말 꼼꼼하게 작업해주셔서 감사합니다. 다음에도 이용하겠습니다!',
      hasReview: true,
      reply: '소중한 후기 감사드립니다! 고객님의 만족이 저희의 최고의 보람입니다. 다음에도 더 나은 서비스로 찾아뵙겠습니다.'
    },
    {
      id: 2,
      customer: '이*영',
      floorPlanName: '분당 원룸 이사',
      location: '서울시 서초구 반포동 → 경기도 성남시 분당구',
      completedDate: '2025.01.13',
      amount: '650,000',
      rating: 4,
      review: '친절하고 빠르게 처리해주셨어요.',
      hasReview: true,
      reply: '친절한 후기 남겨주셔서 감사합니다. 항상 고객님 만족을 위해 최선을 다하겠습니다!'
    },
    {
      id: 3,
      customer: '강*우',
      floorPlanName: '노원 상계동 아파트',
      location: '서울시 노원구 상계동 → 서울시 중랑구 면목동',
      completedDate: '2025.01.10',
      amount: '950,000',
      rating: 5,
      review: '가구 하나하나 세심하게 다뤄주셔서 좋았습니다.',
      hasReview: true,
      reply: '세심한 부분까지 봐주셔서 감사합니다. 소중한 가구들을 안전하게 옮기는 것이 저희의 책임이라고 생각합니다.'
    },
    {
      id: 4,
      customer: '박*희',
      floorPlanName: '수원 영통구 빌라',
      location: '경기도 수원시 영통구 → 서울시 관악구 신림동',
      completedDate: '2025.01.08',
      amount: '780,000',
      rating: 5,
      review: null,
      hasReview: false,
      reply: null
    },
    {
      id: 5,
      customer: '최*진',
      floorPlanName: '용산 이촌동 주택',
      location: '서울시 용산구 이촌동 → 서울시 성북구 정릉동',
      completedDate: '2025.01.05',
      amount: '1,100,000',
      rating: 4,
      review: '전반적으로 만족스러웠습니다.',
      hasReview: true,
      reply: null
    },
    {
      id: 6,
      customer: '윤*민',
      floorPlanName: '마포 합정동 오피스텔',
      location: '서울시 마포구 합정동 → 서울시 강서구 화곡동',
      completedDate: '2025.01.03',
      amount: '890,000',
      rating: 5,
      review: '시간 약속도 잘 지키시고 일처리가 깔끔했어요!',
      hasReview: true,
      reply: '시간 약속은 기본이라고 생각합니다. 만족하셨다니 저희도 기쁩니다!'
    },
    {
      id: 7,
      customer: '정*아',
      floorPlanName: '일산 신도시 투룸',
      location: '경기도 고양시 일산동구 → 서울시 은평구 불광동',
      completedDate: '2025.01.02',
      amount: '720,000',
      rating: 4,
      review: '이사 처음인데 잘 마무리되어서 좋았습니다.',
      hasReview: true,
      reply: '첫 이사를 저희와 함께 해주셔서 감사합니다!'
    },
    {
      id: 8,
      customer: '한*준',
      floorPlanName: '판교 신축 아파트',
      location: '서울시 강남구 삼성동 → 경기도 성남시 판교',
      completedDate: '2024.12.30',
      amount: '1,450,000',
      rating: 5,
      review: '고급 가구들을 정말 조심히 다뤄주셨어요. 추천합니다!',
      hasReview: true,
      reply: '고가의 가구일수록 더 신경써서 운반했습니다. 후기 감사드립니다!'
    },
    {
      id: 9,
      customer: '조*현',
      floorPlanName: '일산 신도시 아파트',
      location: '서울시 은평구 응암동 → 경기도 고양시 일산',
      completedDate: '2024.12.28',
      amount: '1,050,000',
      rating: 4,
      review: null,
      hasReview: false,
      reply: null
    },
    {
      id: 10,
      customer: '임*진',
      floorPlanName: '관악구 투룸',
      location: '서울시 관악구 신림동 → 관악구 봉천동',
      completedDate: '2024.12.26',
      amount: '420,000',
      rating: 5,
      review: '같은 구 내에서 빠르게 이사 완료했어요!',
      hasReview: true,
      reply: '단거리 이사도 성심성의껏 모시겠습니다. 감사합니다!'
    },
    {
      id: 11,
      customer: '신*영',
      floorPlanName: '송파 잠실 아파트',
      location: '서울시 송파구 잠실동 → 서울시 강동구 천호동',
      completedDate: '2024.12.24',
      amount: '830,000',
      rating: 5,
      review: '크리스마스 이브에도 친절하게 해주셔서 감사해요.',
      hasReview: true,
      reply: '고객님의 일정에 맞춰드리는 것이 저희의 임무입니다!'
    },
    {
      id: 12,
      customer: '권*호',
      floorPlanName: '부천 원미구 주택',
      location: '경기도 부천시 원미구 → 서울시 양천구 목동',
      completedDate: '2024.12.22',
      amount: '970,000',
      rating: 4,
      review: '짐이 많았는데 잘 처리해주셨습니다.',
      hasReview: true,
      reply: null
    },
    {
      id: 13,
      customer: '오*서',
      floorPlanName: '동작 사당동 오피스텔',
      location: '서울시 동작구 사당동 → 서울시 영등포구 여의도',
      completedDate: '2024.12.20',
      amount: '680,000',
      rating: 5,
      review: null,
      hasReview: false,
      reply: null
    },
    {
      id: 14,
      customer: '배*민',
      floorPlanName: '중구 명동 오피스',
      location: '서울시 중구 명동 → 서울시 종로구 인사동',
      completedDate: '2024.12.18',
      amount: '520,000',
      rating: 4,
      review: '시내에서 이사했는데 교통 체증에도 잘 대처해주셨어요.',
      hasReview: true,
      reply: '시내 이동은 저희가 경로를 잘 파악하고 있습니다. 감사합니다!'
    },
    {
      id: 15,
      customer: '장*희',
      floorPlanName: '서대문 연희동 빌라',
      location: '서울시 서대문구 연희동 → 서울시 마포구 연남동',
      completedDate: '2024.12.16',
      amount: '750,000',
      rating: 5,
      review: '포장도 꼼꼼하고 배치도 잘 해주셨어요!',
      hasReview: true,
      reply: '포장과 배치까지 신경써주셔서 감사합니다!'
    },
  ];

  const { user } = useAuth();
  const [realMoves, setRealMoves] = useState<any[]>([]);

  useEffect(() => {
    const fetchRealMoves = async () => {
      if (!user) return;
      try {
        const [quotes, reviews] = await Promise.all([
          getMySentQuotes(),
          getReviewsByVendor(user.id) // 파트너 ID로 리뷰 조회
        ]);

        // 리뷰를 estimateRequestId 기준으로 맵핑
        const reviewMap = new Map<string, ReviewResponse>();
        reviews.forEach((r: ReviewResponse) => {
          if (r.estimateRequestId) {
            reviewMap.set(r.estimateRequestId, r);
          }
        });

        // 완료된 견적만 필터링 (COMPLETED, MOVE_COMPLETED, BALANCE_PAID)
        const doneQuotes = quotes.filter((q: SentQuoteResponse) =>
          ['COMPLETED', 'MOVE_COMPLETED', 'BALANCE_PAID'].includes(q.status)
        );

        const mappedMoves = doneQuotes.map((q: SentQuoteResponse) => {
          // 해당 견적 요청에 대한 리뷰 찾기
          const review = reviewMap.get(q.estimateRequestId);

          return {
            id: q.quoteId,
            customer: maskName(q.customerName || '고객'),
            floorPlanName: q.layoutName || '도면',
            location: `${q.fromAddress} → ${q.toAddress}`,
            completedDate: q.moveDate ? q.moveDate.replace(/-/g, '.') : new Date().toLocaleDateString(),
            amount: q.quotePrice ? q.quotePrice.toLocaleString() : '0',
            rating: review ? review.rating : 0,
            review: review ? review.content : null,
            hasReview: !!review,
            reply: review?.vendorReply || null,
            reviewId: review?.reviewId // 답글 작성/수정 시 필요
          };
        });
        setRealMoves(mappedMoves);
      } catch (error) {
        console.error("Failed to fetch completed moves:", error);
      }
    };
    fetchRealMoves();
  }, [user]);

  // 최신순 정렬 (completedDate 기준 내림차순) - 실데이터 + 목데이터 병합
  const allMoves = [...realMoves, ...completedMoves];
  const sortedCompletedMoves = allMoves.sort((a, b) => {
    const dateA = new Date(a.completedDate.replace(/\./g, '-')).getTime();
    const dateB = new Date(b.completedDate.replace(/\./g, '-')).getTime();
    return dateB - dateA; // 최신이 먼저
  });

  // 월별 통계
  const monthlyStats = {
    totalMoves: 15,
    totalRevenue: '₩12,580,000',
    averageRating: 4.7,
    completionRate: 95
  };

  const filteredMoves = sortedCompletedMoves.filter(move => {
    if (searchQuery && !move.location.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${star <= rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#E2E8F0]'
              }`}
          />
        ))}
      </div>
    );
  };

  const stats = [
    {
      label: '완료 건수',
      value: `${monthlyStats.totalMoves}건`,
      color: '#6366F1',
      icon: TrendingUp
    },
    {
      label: '총 매출',
      value: monthlyStats.totalRevenue,
      color: '#10B981',
      icon: DollarSignIcon
    },
    {
      label: '평균 별점',
      value: `${monthlyStats.averageRating}`,
      color: '#F59E0B',
      icon: Star
    },
    {
      label: '완료율',
      value: `${monthlyStats.completionRate}%`,
      color: '#8B5CF6',
      icon: TrendingUp
    }
  ];

  const filterOptions = [
    {
      id: 'all',
      label: '전체',
      count: completedMoves.length
    },
    {
      id: 'high_rating',
      label: '높은 별점',
      count: completedMoves.filter(move => move.rating >= 4).length
    },
    {
      id: 'low_rating',
      label: '낮은 별점',
      count: completedMoves.filter(move => move.rating < 4).length
    }
  ];

  const currentMoves = filteredMoves.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="mb-5">
          <h1
            className="text-[#1E293B] text-2xl md:text-3xl mb-2"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            완료 내역
          </h1>
          <p className="text-[#64748B] text-sm md:text-base">
            완료된 이사 내역과 정산 상태를 확인하세요.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className="bg-white rounded-xl p-5 shadow-lg border border-[#E2E8F0]">
              <div className="flex items-start justify-between mb-3">
                <div
                  className="p-2.5 rounded-xl"
                  style={{ backgroundColor: `${stat.color}20` }}
                >
                  <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>
              </div>
              <p className="text-[#64748B] text-xs mb-1">
                {stat.label}
              </p>
              <p
                className="text-[#1E293B] text-xl md:text-2xl"
                style={{ fontFamily: 'GmarketSans, sans-serif', color: stat.color }}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="mb-5">
          <div className="bg-white rounded-xl p-4 shadow-lg border border-[#E2E8F0]">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex gap-2 flex-wrap">
                {filterOptions.map((option) => (
                  <motion.button
                    key={option.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveFilter(option.id as any)}
                    className={`
                      px-4 py-2.5 rounded-xl transition-all text-sm
                      ${activeFilter === option.id
                        ? 'bg-[#6366F1] text-white shadow-lg shadow-[#6366F1]/30'
                        : 'bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]'
                      }
                    `}
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {option.label}
                    <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${activeFilter === option.id
                      ? 'bg-white/20'
                      : 'bg-[#E2E8F0]'
                      }`}>
                      {option.count}
                    </span>
                  </motion.button>
                ))}
              </div>

              <div className="relative w-full md:w-auto md:min-w-[280px] md:max-w-[400px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                <input
                  type="text"
                  placeholder="고객명, 도면이름, 지역으로 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] text-sm placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 transition-all"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Completed Moves List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentMoves.map((move, index) => (
            <div
              key={move.id}
              className="bg-white rounded-xl p-4 shadow-lg border border-[#E2E8F0] flex flex-col">

              {/* Customer Name & Rating */}
              <div className="mb-3">
                <h3
                  className="text-[#1E293B] text-base mb-1"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {move.customer} 고객님
                </h3>
                <p className="text-[#64748B] text-xs mb-2">{move.floorPlanName}</p>
                <div className="flex items-center gap-3">
                  {renderStars(move.rating)}
                  <span className="text-[#64748B] text-xs">
                    {move.completedDate}
                  </span>
                </div>
              </div>

              {/* Location */}
              <div className="mb-3">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#64748B] mt-0.5 flex-shrink-0" />
                  <span className="text-[#1E293B] text-sm">
                    {move.location}
                  </span>
                </div>
              </div>

              {/* Review - 고정 높이 영역 */}
              <div className="mb-3 min-h-[80px] flex flex-col">
                {move.hasReview && move.review ? (
                  <>
                    <div className="p-3 bg-[#F8FAFC] rounded-lg w-full mb-2">
                      <p className="text-[#64748B] text-xs mb-1">고객 후기</p>
                      <p className="text-[#1E293B] text-sm line-clamp-2">
                        "{move.review}"
                      </p>
                    </div>

                    {/* Existing Reply Display */}
                    {move.reply && !replyingTo && (
                      <div className="p-3 bg-white border border-[#6366F1]/20 rounded-lg mb-2">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-[#6366F1] text-xs">업체 답글</p>
                          <div className="flex items-center gap-1">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => {
                                // 수정 로직
                                setReplyingTo(move.id);
                                setReplyText(move.reply || '');
                              }}
                              className="p-1 text-[#6366F1] hover:bg-[#6366F1]/10 rounded transition-all"
                            >
                              <Edit2 className="w-3 h-3" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={async () => {
                                // 삭제 로직
                                if (!confirm('답글을 삭제하시겠습니까?')) {
                                  return;
                                }

                                if (!move.reviewId) {
                                  alert('리뷰 정보를 찾을 수 없습니다.');
                                  return;
                                }

                                try {
                                  await deleteReviewReply(move.reviewId);
                                  alert('답글이 삭제되었습니다.');
                                  // 데이터 새로고침
                                  window.location.reload();
                                } catch (error: any) {
                                  alert(error.message || '답글 삭제에 실패했습니다.');
                                }
                              }}
                              className="p-1 text-[#EF4444] hover:bg-[#EF4444]/10 rounded transition-all"
                            >
                              <Trash2 className="w-3 h-3" />
                            </motion.button>
                          </div>
                        </div>
                        <p className="text-[#1E293B] text-sm">
                          {move.reply}
                        </p>
                      </div>
                    )}

                    {/* Reply Section */}
                    {replyingTo === move.id && (
                      <div className="p-3 bg-white border-2 border-[#6366F1]/20 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-[#64748B] text-xs">답글 작성</p>
                          <button
                            onClick={() => {
                              setReplyingTo(null);
                              setReplyText('');
                            }}
                            className="text-[#64748B] hover:text-[#1E293B]"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <textarea
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="정성스러운 답글을 작성해보세요..."
                          className="w-full px-3 py-2 text-sm text-[#1E293B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20"
                          rows={3}
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        />
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={async () => {
                            // 답글 저장 로직
                            if (!replyText.trim()) {
                              alert('답글 내용을 입력해주세요.');
                              return;
                            }

                            if (!move.reviewId) {
                              alert('리뷰 정보를 찾을 수 없습니다.');
                              return;
                            }

                            try {
                              await replyToReview(move.reviewId, replyText);
                              alert('답글이 성공적으로 저장되었습니다!');
                              setReplyingTo(null);
                              setReplyText('');
                              // 데이터 새로고침
                              window.location.reload();
                            } catch (error: any) {
                              alert(error.message || '답글 저장에 실패했습니다.');
                            }
                          }}
                          className="w-full mt-2 px-3 py-2 bg-[#6366F1] text-white rounded-lg hover:bg-[#5558E3] transition-all flex items-center justify-center gap-1.5 text-xs"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          <Send className="w-3 h-3" />
                          <span>답글 전송</span>
                        </motion.button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="w-full"></div>
                )}
              </div>

              {/* Amount - 하단에 고정 */}
              <div className="mt-auto">
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="text-[#10B981] text-xl"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    ₩{move.amount}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setIsReceiptModalOpen(true);
                      setSelectedMove(move);
                    }}
                    className="flex-1 px-4 py-2.5 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all flex items-center justify-center gap-2 text-sm"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>영수증 다운로드</span>
                  </motion.button>

                  {move.hasReview && move.review && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setReplyingTo(replyingTo === move.id ? null : move.id)}
                      className={`px-4 py-2.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm ${replyingTo === move.id
                        ? 'bg-[#64748B] text-white hover:bg-[#475569]'
                        : 'bg-white text-[#6366F1] border border-[#6366F1]/30 hover:bg-[#6366F1]/5'
                        }`}
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {replyingTo === move.id ? (
                        <X className="w-3.5 h-3.5" />
                      ) : (
                        <MessageSquare className="w-3.5 h-3.5" />
                      )}
                    </motion.button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {filteredMoves.length > itemsPerPage && (
          <div className="flex justify-center items-center mt-8">
            <div className="flex items-center gap-2">
              {/* 이전 버튼 */}
              <motion.button
                whileHover={{ scale: currentPage === 1 ? 1 : 1.05 }}
                whileTap={{ scale: currentPage === 1 ? 1 : 0.95 }}
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`p-2 rounded-xl transition-all flex items-center justify-center ${currentPage === 1
                  ? 'bg-[#F8FAFC] text-[#64748B] cursor-not-allowed'
                  : 'bg-[#6366F1] text-white shadow-md hover:bg-[#5558E3]'
                  }`}
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <ChevronLeft className="w-5 h-5" />
              </motion.button>

              {/* 페이지 번호들 */}
              <div className="flex items-center gap-2 px-2">
                {Array.from({ length: Math.ceil(filteredMoves.length / itemsPerPage) }, (_, i) => i + 1).map((page) => (
                  <motion.button
                    key={page}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center ${page === currentPage
                      ? 'bg-[#6366F1] text-white shadow-lg shadow-[#6366F1]/30'
                      : 'bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]'
                      }`}
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {page}
                  </motion.button>
                ))}
              </div>

              {/* 다음 버튼 */}
              <motion.button
                whileHover={{ scale: currentPage * itemsPerPage >= filteredMoves.length ? 1 : 1.05 }}
                whileTap={{ scale: currentPage * itemsPerPage >= filteredMoves.length ? 1 : 0.95 }}
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage * itemsPerPage >= filteredMoves.length}
                className={`p-2 rounded-xl transition-all flex items-center justify-center ${currentPage * itemsPerPage >= filteredMoves.length
                  ? 'bg-[#F8FAFC] text-[#64748B] cursor-not-allowed'
                  : 'bg-[#6366F1] text-white shadow-md hover:bg-[#5558E3]'
                  }`}
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredMoves.length === 0 && (
          <div className="bg-white rounded-xl p-16 shadow-lg border border-[#E2E8F0] text-center">
            <TrendingUp className="w-16 h-16 text-[#64748B] mx-auto mb-4" />
            <h3
              className="text-[#1E293B] text-xl mb-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              완료 내역이 없습니다
            </h3>
            <p className="text-[#64748B]">
              완료된 이사 건이 여기에 표시됩니다.
            </p>
          </div>
        )}
      </div>

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        moveData={selectedMove}
      />
    </div>
  );
}