// src/app/partner_detail/[id]/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Star, Phone, MapPin, Clock } from 'lucide-react';
import { ReviewCardNew } from '@/app/review/components/ReviewCardNew';
import { PartnerDetail, ReviewResponse } from '@/types';
import { getPartnerDetails } from '@/app/api/partnerService';
import { getReviewsByVendor } from '@/app/api/reviewService';

export default function PartnerDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [partner, setPartner] = useState<PartnerDetail | null>(null);
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        // [백엔드 연동] 실제 서비스 함수를 사용하도록 수정
        const partnerData = await getPartnerDetails(id);
        const reviewsData = await getReviewsByVendor(id);
        setPartner(partnerData);
        setReviews(reviewsData);

        console.log(`[DEBUG] 파트너 ID: ${id}`);
        console.log(`[DEBUG] PartnerData.reviewCount (파트너 엔티티에 저장된 리뷰 개수): ${partnerData.reviewCount}`);
        console.log(`[DEBUG] reviewsData.length (실제로 불러온 리뷰 데이터 개수): ${reviewsData.length}`);
      } catch (error) {
        console.error('데이터를 불러오는 중 오류가 발생했습니다:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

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
                  <span className="font-bold">{partner.rating ? partner.rating.toFixed(1) : 'N/A'}</span>
                  <span className="text-muted-foreground">({partner.reviewCount}개 리뷰)</span>
                </div>
                <span className="text-muted-foreground">|</span>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <span>050-1234-5678</span>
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
            {/* 포트폴리오 이미지 */}
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-4">포트폴리오</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {partner.portfolios.map((portfolio, index) => (
                  <img
                    key={index}
                    src={portfolio.imageUrls[0]} // 첫 번째 이미지를 대표 이미지로 사용
                    alt={`${partner.name} 포트폴리오 ${index + 1}`}
                    className="rounded-xl aspect-video object-cover w-full h-full"
                  />
                ))}
              </div>
            </div>

            {/* 업체 소개 */}
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-4">업체 소개</h2>
              <p className="text-base text-foreground leading-relaxed whitespace-pre-wrap">
                {partner.longDescription}
              </p>
            </div>

            {/* 리뷰 목록 */}
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-4">최신 리뷰 ({partner.reviewCount})</h2>
              <div className="space-y-4">
                {reviews.map((review) => (
                  <ReviewCardNew
                    key={review.reviewId}
                    review={review}
                    onClick={() => { /* 리뷰 상세 모달 열기 (미구현) */ }}
                    animationDelay={0}
                    isHelpfulClicked={false} // [백엔드 연동] TODO: 사용자의 '도움돼요' 여부
                    onHelpfulClick={() => { /* '도움돼요' 토글 (미구현) */ }}
                    onKeywordClick={() => { /* 키워드 필터링 (미구현) */ }}
                    onPartnerNameClick={() => {}}
                    onServiceTypeClick={() => {}}
                    onRegionClick={() => {}}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* 오른쪽: 요약 정보 카드 */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 bg-card p-6 rounded-xl shadow">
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
                {/* 추가 정보들 */}
              </ul>
              <div className="mt-6 pt-6 border-t border-border">
                <button className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-lg hover:bg-primary/90 transition-colors">
                  견적 요청하기
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}