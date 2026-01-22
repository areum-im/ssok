// src/app/partner_detail/[id]/page.tsx
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Star,
  MapPin,
  Phone,
  Mail,
  Clock,
  Shield,
  Award,
  CheckCircle2,
  Flame,
  Trophy,
  Package,
  Truck,
  Building2,
  ThumbsUp,
  MessageSquare,
  Share2,
  Heart,
  Calendar,
  Users,
  TrendingUp,
  FileText,
  ChevronRight,
  Image as ImageIcon,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';
import { SSoKModal } from '@/components/design-system/SSoKModal';
import { SSoKAlert } from '@/components/design-system/SSoKAlert';
import { motion } from 'framer-motion';
import { PartnerDetail, ReviewResponse } from '@/types';
import { getPartnerDetails } from '@/app/api/partnerService';
import { getReviewsByVendor } from '@/app/api/reviewService';
import { togglePortfolioLike } from '@/app/api/vendorService';
import PortfolioModal from '../components/PortfolioModal';
import { MOCK_PARTNER_DATA } from '../constants/mockData';

type TabType = 'overview' | 'reviews' | 'portfolio' | 'faq';

export default function PartnerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const id = params?.id as string;

  // State
  const [partner, setPartner] = useState<PartnerDetail | null>(null);
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isFavorite, setIsFavorite] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Portfolio modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPortfolioIndex, setSelectedPortfolioIndex] = useState(0);

  // Portfolio likes state (포트폴리오 ID -> 좋아요 여부)
  const [portfolioLikes, setPortfolioLikes] = useState<Record<string, boolean>>({});
  // Portfolio likes count (포트폴리오 ID -> 좋아요 수)
  const [portfolioLikesCount, setPortfolioLikesCount] = useState<Record<string, number>>({});

  // Fetch data
  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        const partnerData = await getPartnerDetails(id);
        const reviewsData = await getReviewsByVendor(id);

        setPartner(partnerData);
        setReviews(reviewsData);
      } catch (error) {
        console.error('데이터를 불러오는 중 오류가 발생했습니다:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // 견적 요청 핸들러
  const handleRequestQuote = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
    } else {
      router.push(`/request?partnerId=${id}`);
    }
  };

  // 포트폴리오 좋아요 토글 핸들러
  const handlePortfolioLike = async (portfolioId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // 카드 클릭 이벤트 방지
    e.preventDefault(); // 기본 동작 방지

    console.log('🔥 좋아요 버튼 클릭:', portfolioId);

    const currentLikeStatus = portfolioLikes[portfolioId] || false;
    const newLikeStatus = !currentLikeStatus;

    console.log('현재 상태:', currentLikeStatus, '→ 새 상태:', newLikeStatus);

    try {
      // 낙관적 업데이트 (Optimistic Update)
      setPortfolioLikes(prev => ({ ...prev, [portfolioId]: newLikeStatus }));

      // API 호출
      console.log('API 호출 중...');
      const newLikesCount = await togglePortfolioLike(portfolioId, newLikeStatus);
      console.log('✅ API 성공! 새 좋아요 수:', newLikesCount);

      // 좋아요 수 업데이트
      setPortfolioLikesCount(prev => ({ ...prev, [portfolioId]: newLikesCount }));
    } catch (error) {
      console.error('❌ 좋아요 토글 실패:', error);
      // 실패 시 롤백
      setPortfolioLikes(prev => ({ ...prev, [portfolioId]: currentLikeStatus }));
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  // Error state
  if (!partner) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">업체 정보를 찾을 수 없습니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-card/95 backdrop-blur-sm border-b border-border/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="w-10 h-10 p-0 flex items-center justify-center"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="hidden sm:block">
                <h2 className="text-foreground font-semibold">목록으로</h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className="w-10 h-10 p-0 flex items-center justify-center"
              >
                <Heart className={`w-5 h-5 transition-colors ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
              <button className="hidden sm:flex w-10 h-10 p-0 items-center justify-center">
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <SSoKCard>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left: Company Info */}
              <div className="lg:col-span-2">
                <div className="flex flex-col sm:flex-row gap-6">
                  {/* Logo */}
                  <div className="flex-shrink-0">
                    <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl bg-accent flex items-center justify-center overflow-hidden">
                      {partner.profileImageUrl ? (
                        <img src={partner.profileImageUrl} alt={partner.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-5xl sm:text-6xl">🏢</span>
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start gap-3 mb-3">
                      <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{partner.name}</h1>
                      {MOCK_PARTNER_DATA.tags.slice(0, 3).map((tag) => (
                        <SSoKBadge
                          key={tag}
                          variant={
                            tag === 'SSoK인증' ? 'primary' :
                              tag === 'HOT' ? 'warning' :
                                tag === '지역TOP' ? 'success' :
                                  'default'
                          }
                          icon={
                            tag === 'SSoK인증' ? <Shield className="w-3.5 h-3.5" /> :
                              tag === 'HOT' ? <Flame className="w-3.5 h-3.5" /> :
                                tag === '지역TOP' ? <Trophy className="w-3.5 h-3.5" /> :
                                  <Award className="w-3.5 h-3.5" />
                          }
                        >
                          {tag}
                        </SSoKBadge>
                      ))}
                    </div>

                    {/* Rating & Stats */}
                    <div className="flex flex-wrap items-center gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                          <span className="text-lg font-bold text-foreground">
                            {partner.averageRating !== undefined
                              ? partner.averageRating.toFixed(1)
                              : partner.rating?.toFixed(1) || 'N/A'}
                          </span>
                        </div>
                        <span className="text-sm text-muted-foreground">({partner.reviewCount}개 리뷰)</span>
                      </div>
                      <div className="h-4 w-px bg-border" />
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        <span>완료 {partner.completedProjects || 0}건</span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-muted-foreground">
                      {partner.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Service Regions */}
              <div className="lg:col-span-1">
                <h3 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  서비스 지역
                </h3>
                <div className="p-4 rounded-xl bg-accent/50 border border-border/30">
                  <p className="text-sm text-foreground">{partner.serviceArea}</p>
                </div>
              </div>
            </div>
          </SSoKCard>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tab Navigation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="sticky top-[64px] z-20 bg-background/95 backdrop-blur-sm py-3"
            >
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {[
                  { id: 'overview', label: '개요', icon: FileText },
                  { id: 'reviews', label: '리뷰', icon: MessageSquare, badge: reviews.length },
                  { id: 'portfolio', label: '포트폴리오', icon: ImageIcon },
                  { id: 'faq', label: 'FAQ', icon: Award },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all duration-200 ${activeTab === tab.id
                      ? 'bg-primary text-white shadow-lg shadow-primary/20'
                      : 'bg-card border border-border/30 text-muted-foreground hover:bg-accent hover:text-foreground'
                      }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{tab.label}</span>
                    {tab.badge && (
                      <span className={`px-2 py-0.5 text-xs rounded-full ${activeTab === tab.id ? 'bg-white/20' : 'bg-primary/10 text-primary'
                        }`}>
                        {tab.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Company Info */}
                <SSoKCard>
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Building2 className="w-5 h-5" />
                    업체 소개
                  </h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed mb-6">
                    {partner.longDescription || partner.description}
                  </p>

                  {/* Features Grid */}
                  <div className="pt-6 border-t border-border/30">
                    <h4 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
                      <Star className="w-5 h-5" />
                      주요 특징
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {MOCK_PARTNER_DATA.features.map((feature, index) => (
                        <div
                          key={index}
                          className="flex gap-3 p-4 rounded-xl bg-accent hover:bg-accent/70 transition-colors duration-200"
                        >
                          <div className="flex-shrink-0">
                            <span className="text-2xl">{feature.icon}</span>
                          </div>
                          <div>
                            <h5 className="text-sm font-semibold text-foreground mb-1">{feature.title}</h5>
                            <p className="text-xs text-muted-foreground">{feature.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </SSoKCard>

                {/* Services & Vehicles */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Services */}
                  <SSoKCard>
                    <h3 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
                      <Package className="w-5 h-5" />
                      제공 서비스
                    </h3>
                    <div className="space-y-3">
                      {MOCK_PARTNER_DATA.services.map((service, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-4 rounded-xl border border-border/30 hover:border-primary/30 hover:bg-accent/30 transition-all duration-200"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{service.icon}</span>
                            <div>
                              <h4 className="text-sm font-semibold text-foreground">{service.name}</h4>
                              <p className="text-xs text-muted-foreground">{service.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-semibold text-primary">{service.price}</div>
                            <div className="text-xs text-muted-foreground">시작가</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </SSoKCard>

                  {/* Vehicles */}
                  <SSoKCard>
                    <h3 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
                      <Truck className="w-5 h-5" />
                      보유 차량
                    </h3>
                    <div className="space-y-3">
                      {MOCK_PARTNER_DATA.vehicles.map((vehicle, index) => (
                        <div
                          key={index}
                          className="p-4 rounded-xl border border-border/30 hover:border-primary/30 hover:bg-accent/30 transition-all duration-200"
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl">{vehicle.icon}</span>
                            <h4 className="text-sm font-semibold text-foreground">{vehicle.type}</h4>
                          </div>
                          <div className="flex items-center justify-between pl-11">
                            <span className="text-xs text-muted-foreground">{vehicle.description}</span>
                            <span className="text-sm font-medium text-primary">{vehicle.count}대 보유</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </SSoKCard>
                </div>

                {/* Certifications */}
                <SSoKCard>
                  <h3 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    인증 및 자격
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {MOCK_PARTNER_DATA.certifications.map((cert, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 rounded-lg border border-border/30 hover:border-primary/20 hover:bg-accent/30 transition-all duration-200"
                      >
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                          <span className="text-sm text-foreground">{cert.name}</span>
                        </div>
                        <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">{cert.date}</span>
                      </div>
                    ))}
                  </div>
                </SSoKCard>
              </motion.div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <motion.div
                key="reviews"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <SSoKCard>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                      <MessageSquare className="w-5 h-5" />
                      고객 리뷰
                    </h3>
                    <div className="flex items-center gap-2">
                      <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      <span className="text-lg font-bold text-foreground">
                        {partner.averageRating !== undefined
                          ? partner.averageRating.toFixed(1)
                          : partner.rating?.toFixed(1) || 'N/A'}
                      </span>
                      <span className="text-sm text-muted-foreground">/ 5.0</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {reviews.length > 0 ? (
                      reviews.map((review) => (
                        <div
                          key={review.reviewId}
                          className="p-4 rounded-xl border border-border/30 hover:border-primary/20 hover:bg-accent/30 transition-all duration-200"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                                {review.reviewerName[0]}
                              </div>
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-sm font-semibold text-foreground">{review.reviewerName}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="flex">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`w-3.5 h-3.5 ${i < review.rating
                                          ? 'fill-yellow-400 text-yellow-400'
                                          : 'text-border'
                                          }`}
                                      />
                                    ))}
                                  </div>
                                  <span className="text-xs text-muted-foreground">
                                    {new Date(review.createdAt).toLocaleDateString('ko-KR')}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed mb-3">{review.content}</p>
                          <div className="flex items-center gap-4">
                            <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors">
                              <ThumbsUp className="w-3.5 h-3.5" />
                              <span>도움돼요</span>
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12 text-muted-foreground">
                        <p className="text-sm">아직 작성된 리뷰가 없습니다.</p>
                      </div>
                    )}
                  </div>

                  {reviews.length > 0 && (
                    <div className="mt-6 text-center">
                      <SSoKButton variant="ghost" className="px-4">
                        더보기
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </SSoKButton>
                    </div>
                  )}
                </SSoKCard>
              </motion.div>
            )}

            {/* Portfolio Tab */}
            {activeTab === 'portfolio' && (
              <motion.div
                key="portfolio"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <SSoKCard>
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5" />
                    이사 포트폴리오
                  </h3>
                  {partner.portfolios && partner.portfolios.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {partner.portfolios.map((item, index) => (
                        <div
                          key={item.id}
                          onClick={() => {
                            setSelectedPortfolioIndex(index);
                            setIsModalOpen(true);
                          }}
                          className="group relative aspect-[4/3] rounded-xl bg-accent overflow-hidden border border-border/30 hover:border-primary/30 transition-all duration-200 cursor-pointer"
                        >
                          {item.imageUrls && item.imageUrls.length > 0 ? (
                            <>
                              <img
                                src={item.imageUrls[0]}
                                alt={item.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              />
                              {/* 이미지 개수 배지 */}
                              {item.imageUrls.length > 1 && (
                                <div className="absolute top-3 right-3 px-2.5 py-1 bg-black/70 backdrop-blur-sm text-white rounded-lg text-xs flex items-center gap-1.5">
                                  <ImageIcon className="w-3.5 h-3.5" />
                                  <span className="font-medium">{item.imageUrls.length}</span>
                                </div>
                              )}
                            </>
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-6xl">📦</span>
                            </div>
                          )}
                          {/* 좋아요 버튼 */}
                          <button
                            onClick={(e) => handlePortfolioLike(item.id, e)}
                            className={`absolute top-3 ${item.imageUrls && item.imageUrls.length > 1 ? 'right-20' : 'right-3'} p-2 rounded-full backdrop-blur-sm transition-all duration-200 z-10 ${portfolioLikes[item.id]
                              ? 'bg-red-500 text-white'
                              : 'bg-black/50 text-white hover:bg-black/70'
                              }`}
                            aria-label="좋아요"
                          >
                            <Heart
                              className={`w-4 h-4 ${portfolioLikes[item.id] ? 'fill-current' : ''}`}
                            />
                          </button>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                          <div className="absolute bottom-0 left-0 right-0 p-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <div className="text-sm font-semibold mb-1">{item.title}</div>
                            <div className="text-xs opacity-90 line-clamp-2">{item.description}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <p className="text-sm">등록된 포트폴리오가 없습니다.</p>
                    </div>
                  )}
                </SSoKCard>
              </motion.div>
            )}

            {/* FAQ Tab */}
            {activeTab === 'faq' && (
              <motion.div
                key="faq"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <SSoKCard>
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    자주 묻는 질문
                  </h3>
                  <div className="space-y-2">
                    {MOCK_PARTNER_DATA.faqs.map((faq, index) => (
                      <div
                        key={index}
                        className="border border-border/30 rounded-xl overflow-hidden"
                      >
                        <button
                          onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                          className="w-full flex items-center justify-between p-4 hover:bg-accent transition-colors duration-200 text-left"
                        >
                          <span className="text-sm font-medium text-foreground pr-4">
                            {faq.question}
                          </span>
                          <ChevronDown
                            className={`w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform duration-200 ${expandedFaq === index ? 'rotate-180' : ''
                              }`}
                          />
                        </button>
                        {expandedFaq === index && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="px-4 pb-4"
                          >
                            <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                          </motion.div>
                        )}
                      </div>
                    ))}
                  </div>
                </SSoKCard>
              </motion.div>
            )}
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-[120px] space-y-6">
              {/* Contact Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                <SSoKCard>
                  <h3 className="text-base font-semibold text-foreground mb-4">연락처 정보</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs text-muted-foreground mb-1">전화번호</div>
                        <a href={`tel:${partner.contact}`} className="text-sm text-foreground hover:text-primary transition-colors">
                          {partner.contact || '연락처 정보 없음'}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Clock className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs text-muted-foreground mb-1">운영시간</div>
                        <p className="text-sm text-foreground">{partner.workingHours}</p>
                      </div>
                    </div>
                  </div>
                </SSoKCard>
              </motion.div>

              {/* CTA Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
              >
                <SSoKCard className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <Calendar className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-base font-semibold text-foreground mb-2">견적이 필요하신가요?</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      무료 방문 견적으로 정확한 비용을 확인하세요
                    </p>
                    <SSoKButton variant="primary" className="w-full" onClick={handleRequestQuote}>
                      견적 요청하기
                    </SSoKButton>
                  </div>
                </SSoKCard>
              </motion.div>

              {/* Stats Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.4 }}
              >
                <SSoKCard>
                  <h3 className="text-base font-semibold text-foreground mb-4">업체 통계</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-accent">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-primary" />
                        <span className="text-sm text-muted-foreground">누적 이용</span>
                      </div>
                      <span className="text-sm font-semibold text-foreground">{MOCK_PARTNER_DATA.stats.totalProjects.toLocaleString()}건</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-accent">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-muted-foreground">재이용률</span>
                      </div>
                      <span className="text-sm font-semibold text-foreground">{MOCK_PARTNER_DATA.stats.reusageRate}%</span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-accent">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm text-muted-foreground">평균 응답</span>
                      </div>
                      <span className="text-sm font-semibold text-foreground">{MOCK_PARTNER_DATA.stats.avgResponseTime}</span>
                    </div>
                  </div>
                </SSoKCard>
              </motion.div>
            </div>
          </div>
        </div>
      </main>

      {/* Portfolio Modal */}
      {partner.portfolios && partner.portfolios.length > 0 && (
        <PortfolioModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          portfolios={partner.portfolios}
          initialIndex={selectedPortfolioIndex}
        />
      )}

      {/* Login Modal */}
      <SSoKModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        title="로그인이 필요합니다"
      >
        <div className="space-y-6">
          <SSoKAlert>
            <p>견적 요청을 계속하려면 로그인이 필요합니다.</p>
            <p className="mt-2 text-sm text-muted-foreground">로그인 후 간편하게 견적을 요청해보세요.</p>
          </SSoKAlert>
          <div className="flex gap-3 justify-end">
            <SSoKButton type="button" variant="ghost" onClick={() => setShowLoginModal(false)}>
              취소
            </SSoKButton>
            <SSoKButton type="button" variant="primary" onClick={() => router.push('/login')}>
              로그인하기
            </SSoKButton>
          </div>
        </div>
      </SSoKModal>
    </div>
  );
}