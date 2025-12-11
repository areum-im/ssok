// src/app/partner_detail/[id]/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Star, Phone, MapPin, Clock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKAlert } from '@/components/design-system/SSoKAlert';
import { SSoKModal } from '@/components/design-system/SSoKModal';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ReviewCardNew } from '@/app/review/components/ReviewCardNew';
import { PartnerDetail, ReviewResponse } from '@/types';
import { getPartnerDetails } from '@/app/api/partnerService';
import { getReviewsByVendor } from '@/app/api/reviewService';
import PortfolioModal from '../components/PortfolioModal';

export default function PartnerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const id = params?.id as string;
  const [showLoginModal, setShowLoginModal] = useState(false);

  const [partner, setPartner] = useState<PartnerDetail | null>(null);
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 포트폴리오 모달 상태
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPortfolioIndex, setSelectedPortfolioIndex] = useState(0);

  // 리뷰 정렬 및 필터링 상태 추가
  const [reviewSort, setReviewSort] = useState<'latest' | 'rating_desc' | 'rating_asc'>('latest');
  const [ratingFilter, setRatingFilter] = useState<number>(0); // 0 = 전체

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        // [백엔드 연동] 실제 서비스 함수를 사용하도록 수정
        const partnerData = await getPartnerDetails(id);
        const reviewsData = await getReviewsByVendor(id);

        // 🔍 디버깅: 포트폴리오 데이터 확인
        console.log('📊 Partner Data:', partnerData);
        console.log('⭐ Rating 확인:');
        console.log('  - rating:', partnerData.rating);
        console.log('  - averageRating:', partnerData.averageRating);
        console.log('  - reviewCount:', partnerData.reviewCount);
        console.log('  - ratingDistribution:', partnerData.ratingDistribution);
        console.log('📝 Reviews 확인:');
        console.log('  - reviews 개수:', reviewsData.length);
        console.log('  - reviews 데이터:', reviewsData);
        console.log('📸 Portfolios Count:', partnerData.portfolios?.length);
        console.log('📸 Portfolios Detail:', partnerData.portfolios);
        partnerData.portfolios?.forEach((p, idx) => {
          console.log(`  Portfolio ${idx}:`, p.title, 'Images:', p.imageUrls?.length, p.imageUrls);
        });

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

  // 정렬 및 필터링된 리뷰 목록 생성
  const sortedAndFilteredReviews = React.useMemo(() => {
    let result = [...reviews];

    // 1. 필터링
    if (ratingFilter > 0) {
      result = result.filter(review => review.rating === ratingFilter);
    }

    // 2. 정렬
    result.sort((a, b) => {
      switch (reviewSort) {
        case 'rating_desc':
          return b.rating - a.rating;
        case 'rating_asc':
          return a.rating - b.rating;
        case 'latest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return result;
  }, [reviews, ratingFilter, reviewSort]);


  if (isLoading) {
    return <div className="flex items-center justify-center h-screen bg-background">로딩 중...</div>;
  }

  if (!partner) {
    return <div className="flex items-center justify-center h-screen bg-background">업체 정보를 찾을 수 없습니다.</div>;
  }

  return (
    <div className="bg-background min-h-screen font-sans">
      {/* 파트너 프로필 섹션 */}
      <div className="bg-card p-6 md:p-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <img
              src={partner.profileImageUrl}
              alt={`${partner.name} 프로필 이미지`}
              className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-white shadow-lg"
            />
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">{partner.name}</h1>
              <p className="mt-2 text-base text-muted-foreground">{partner.description}</p>
              <div className="mt-4 flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5 text-foreground">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  {/* 💡 averageRating 우선 사용, 없으면 rating, 둘 다 없으면 N/A */}
                  <span className="font-bold">
                    {partner.averageRating !== undefined
                      ? partner.averageRating.toFixed(1)
                      : partner.rating
                        ? partner.rating.toFixed(1)
                        : 'N/A'}
                  </span>
                  <span className="text-muted-foreground">({partner.reviewCount}개 리뷰)</span>
                </div>
                <span className="text-muted-foreground">|</span>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <span>{partner.contact || '연락처 정보 없음'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 메인 컨텐츠 영역 */}
      <div className="max-w-5xl mx-auto py-8 px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 왼쪽: 상세 정보 및 리뷰 */}
          <div className="lg:col-span-2 space-y-8">
            {/* 포트폴리오 이미지 섹션 */}
            {partner.portfolios && partner.portfolios.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-4">포트폴리오</h2>

                {/* 갤러리형 그리드 시작 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-auto md:h-[400px]">

                  {/* 1. 가장 큰 메인 이미지 (왼쪽) */}
                  {partner.portfolios[0] && partner.portfolios[0].imageUrls && partner.portfolios[0].imageUrls.length > 0 && (
                    <div
                      className="relative h-[300px] md:h-[400px] rounded-xl overflow-hidden cursor-pointer group"
                      onClick={() => {
                        setSelectedPortfolioIndex(0);
                        setIsModalOpen(true);
                      }}
                    >
                      <img
                        src={partner.portfolios[0].imageUrls[0]}
                        alt="메인 포트폴리오"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}

                  {/* 2. 오른쪽 작은 이미지들 (2개) */}
                  <div className="grid grid-cols-2 md:grid-cols-1 gap-4 h-auto md:h-[400px]">

                    {/* 우상단 이미지 */}
                    {partner.portfolios[1] && partner.portfolios[1].imageUrls && partner.portfolios[1].imageUrls.length > 0 && (
                      <div
                        className="relative h-[150px] md:h-[190px] rounded-xl overflow-hidden cursor-pointer group"
                        onClick={() => {
                          setSelectedPortfolioIndex(1);
                          setIsModalOpen(true);
                        }}
                      >
                        <img
                          src={partner.portfolios[1].imageUrls[0]}
                          alt="서브 포트폴리오 1"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}

                    {/* 우하단 이미지 (+더보기 오버레이) */}
                    {partner.portfolios[2] && partner.portfolios[2].imageUrls && partner.portfolios[2].imageUrls.length > 0 && (
                      <div
                        className="relative h-[150px] md:h-[190px] rounded-xl overflow-hidden cursor-pointer group"
                        onClick={() => {
                          setSelectedPortfolioIndex(2);
                          setIsModalOpen(true);
                        }}
                      >
                        <img
                          src={partner.portfolios[2].imageUrls[0]}
                          alt="서브 포트폴리오 2"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />

                        {/* 4개 이상일 때만 나오는 검은색 막 (더보기) */}
                        {partner.portfolios.length > 3 && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center pointer-events-none">
                            <span className="text-white font-bold text-xl">
                              +{partner.portfolios.length - 3}장 더보기
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 업체 소개 */}
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-4">업체 소개</h2>
              <p className="text-base text-foreground leading-relaxed whitespace-pre-wrap">
                {partner.longDescription}
              </p>
            </div>

            {/* 리뷰 목록 */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-foreground">
                  리뷰 <span className="text-primary">{sortedAndFilteredReviews.length}</span>개
                </h2>
                <Select value={reviewSort} onValueChange={(value) => setReviewSort(value as any)}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="정렬" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="latest">최신순</SelectItem>
                    <SelectItem value="rating_desc">별점 높은 순</SelectItem>
                    <SelectItem value="rating_asc">별점 낮은 순</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {ratingFilter > 0 && (
                <div className="mb-4">
                  <span className="inline-flex items-center gap-x-2 bg-primary/10 text-primary text-sm font-medium px-3 py-1 rounded-full">
                    {ratingFilter}점 리뷰만 보기
                    <button
                      onClick={() => setRatingFilter(0)}
                      className="group relative -mr-1 h-5 w-5 rounded-full hover:bg-primary/20"
                    >
                      <span className="absolute inset-0 flex items-center justify-center">
                        <svg viewBox="0 0 14 14" className="h-3.5 w-3.5 text-primary/70 group-hover:text-primary">
                          <path d="M4 4l6 6m0-6l-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
                        </svg>
                      </span>
                    </button>
                  </span>
                </div>
              )}

              <div className="space-y-4">
                {sortedAndFilteredReviews.length > 0 ? (
                  sortedAndFilteredReviews.map((review, index) => (
                    <ReviewCardNew
                      key={review.reviewId}
                      review={review}
                      onClick={() => { /* 리뷰 상세 모달 열기 (미구현) */ }}
                      animationDelay={index * 0.05}
                      isHelpfulClicked={false} // [백엔드 연동] TODO: 사용자의 '도움돼요' 여부
                      onHelpfulClick={() => { /* '도움돼요' 토글 (미구현) */ }}
                      onKeywordClick={() => { /* 키워드 필터링 (미구현) */ }}
                      onPartnerNameClick={() => { }}
                      onServiceTypeClick={() => { }}
                      onRegionClick={() => { }}
                    />
                  ))
                ) : (
                  <div className="text-center py-16 text-muted-foreground">
                    <p>{ratingFilter > 0 ? '선택하신 별점의 리뷰가 없습니다.' : '아직 작성된 리뷰가 없습니다.'}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 오른쪽: 요약 정보 카드 */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24">
              {/* 최신 리뷰 */}
              <div className="bg-card p-6 rounded-xl shadow mb-6">
                <h3 className="text-xl font-bold text-foreground mb-4">최신 리뷰</h3>
                {reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.slice(0, 3).map((review) => (
                      <div key={review.reviewId} className="border-b border-border pb-4 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-sm text-foreground">{review.reviewerName}</span>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium text-foreground">{review.rating}</span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">{review.content}</p>
                        <span className="text-xs text-muted-foreground mt-1 block">
                          {new Date(review.createdAt).toLocaleDateString('ko-KR')}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-sm text-muted-foreground py-4">
                    아직 작성된 리뷰가 없습니다.
                  </div>
                )}
              </div>
              <div className="bg-card p-6 rounded-xl shadow">
                <h3 className="text-xl font-bold text-foreground mb-4">서비스 정보</h3>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start">
                    <MapPin className="w-4 h-4 mr-3 mt-0.5 text-muted-foreground flex-shrink-0" />
                    <span className="font-semibold mr-2 text-foreground">서비스 지역:</span>
                    <span className="text-muted-foreground">{partner.serviceArea}</span>
                  </li>
                  <li className="flex items-start">
                    <Clock className="w-4 h-4 mr-3 mt-0.5 text-muted-foreground flex-shrink-0" />
                    <span className="font-semibold mr-2 text-foreground">영업 시간:</span>
                    <span className="text-muted-foreground">{partner.workingHours}</span>
                  </li>
                  {partner.businessNumber && (
                    <li className="flex items-start">
                      <svg className="w-4 h-4 mr-3 mt-0.5 text-muted-foreground flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="font-semibold mr-2 text-foreground">사업자 번호:</span>
                      <span className="text-muted-foreground">{partner.businessNumber}</span>
                    </li>
                  )}
                  {/* 추가 정보들 */}
                </ul>
                <div className="mt-6 pt-6 border-t border-border">
                  <button
                    onClick={handleRequestQuote}
                    className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    견적 요청하기
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* 포트폴리오 모달 */}
      {partner.portfolios && partner.portfolios.length > 0 && (
        <PortfolioModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          portfolios={partner.portfolios}
          initialIndex={selectedPortfolioIndex}
        />
      )}

      {/* 로그인 유도 모달 */}
      <SSoKModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        title="로그인이 필요합니다"
      >
        <div className="space-y-6">
          <SSoKAlert>
            <p>견적 요청을 계속하려면 로그인이 필요합니다.</p>
            <p className="mt-2 text-sm text-muted">로그인 후 간편하게 견적을 요청해보세요.</p>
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

const RatingDistributionChart = ({ distribution, onBarClick }: { distribution: { [key: number]: number }, onBarClick: (rating: number) => void }) => {
  const total = Object.values(distribution).reduce((sum, count) => sum + count, 0);
  if (total === 0) return <div className="text-center text-sm text-muted-foreground py-4">리뷰 데이터가 없습니다.</div>;

  return (
    <div className="space-y-1.5">
      {[5, 4, 3, 2, 1].map(star => {
        const count = distribution[star] || 0;
        const percentage = total > 0 ? (count / total) * 100 : 0;
        return (
          <div key={star} className="flex items-center gap-2 group cursor-pointer" onClick={() => onBarClick(star)}>
            <div className="text-sm text-muted-foreground w-6 text-right">{star}점</div>
            <div className="flex-1 bg-gray-200 rounded-full h-3 overflow-hidden group-hover:opacity-80 transition-opacity">
              <div
                className="bg-yellow-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <div className="text-sm text-muted-foreground w-8 text-left">{count}</div>
          </div>
        );
      })}
    </div>
  );
};