// components/PartnerSection.tsx
"use client";
// 섹션 4

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

// [ 🛠️ 수정 ] 파트너 데이터 타입 (새 콘텐츠를 위해 확장된 버전 유지)
interface Partner {
  id: string; // 고유 ID
  category: string; // 서비스 분류
  name: string; // 업체명
  description: string; // 카드에 표시될 짧은 설명
  longDescription: string; // (모달용) 상세 설명
  mainImageUrl: string; // 카드 이미지
  logoUrl: string; // 로고 이미지 (모달 왼쪽 ??? 부분)
  rating: number; // 별점 (e.g., 4.9)
  reviewCount: number; // 리뷰 수 (e.g., 1,540)
  completedMoves: number; // [ ✨ 신규 ] 완료 건수 (e.g., 3,847)
  tags: string[]; // [ ✨ 신규 ] 태그 배열 (e.g., ['포장이사', '프리미엄'])
  isVerified: boolean; // [ ✨ 신규 ] 공식 인증 여부
}

// [ 🛠️ 수정 ] MOCK_PARTNERS 데이터 (새 콘텐츠를 위해 확장된 버전 유지)
const MOCK_PARTNERS: Partner[] = [
  {
    id: "deundeun-moving",
    category: "포장이사 전문",
    name: "든든 포장이사", // (이미지 참고: 든든 포장이사)
    description: "서울/경기 전 지역, 합리적인 가격과 꼼꼼한 마무리를 약속",
    longDescription:
      "든든 포장이사는 서울/경기 지역에서 1만 건 이상의 이사 경험을 보유한 프리미엄 포장이사 전문 업체입니다. 고객님의 소중한 짐을 마치 내 집 이사처럼 정성껏 다루며, 파손 제로를 목표로 최선을 다하고 있습니다.", // (이미지 참고)
    mainImageUrl: "/ajd.svg",
    logoUrl: "/images/partners/logo-placeholder.png", // [교체 필요] ?????? 로고
    rating: 4.9,
    reviewCount: 1540, // (이미지 참고: 1,540 리뷰)
    completedMoves: 3847, // (이미지 참고: 3,847 완료)
    tags: ["포장이사", "프리미엄", "이사청소", "특수 포장"], // (이미지 참고)
    isVerified: true, // (이미지 참고: VERIFIED 배지)
  },
  // ... (다른 파트너 데이터도 위와 같이 확장했다고 가정) ...
  {
    id: "swift-yongdal",
    category: "원룸/용달이사",
    name: "24번가",
    description: "1인 가구, 학생 이사에 최적화된 빠르고 경제적인 솔루션",
    longDescription:
      "신속 용달은 1인 가구 및 소형 이사를 전문으로 합니다 불필요한 포장 비용을 줄이고, 고객님이 원하는 시간에 정확히 맞춰 운송 서비스를 제공합니다",
    mainImageUrl: "/24.svg",
    logoUrl: "/images/partners/logo-placeholder.png", // [교체 필요]
    rating: 4.5,
    reviewCount: 78,
    completedMoves: 1200, // (샘플 데이터)
    tags: ["원룸이사", "용달", "학생이사"], // (샘플 데이터)
    isVerified: false, // (샘플 데이터)
  },
  {
    id: "perfect-cleaning",
    category: "부산지역 이사",
    name: "이사스토리",
    description: "이사 전후, 보이지 않는 곳까지 완벽하게 케어",
    longDescription:
      "새로운 시작을 위한 완벽한 준비 퍼펙트 클리닝은 친환경 약품과 전문 장비를 사용하여 신축 아파트, 빌라 등 입주 전 공간을 쾌적하게 만듭니다",
    mainImageUrl: "/movestory.svg",
    logoUrl: "/images/partners/logo-placeholder.png",
    rating: 4.9,
    reviewCount: 204,
    completedMoves: 2500, // (샘플 데이터)
    tags: ["부산이사", "입주청소"], // (샘플 데이터)
    isVerified: true, // (샘플 데이터)
  },
  {
    id: "sok-interior",
    category: "업체이사 전문",
    name: "KGB 이사",
    description: "도배, 장판, 조명 교체 이사와 함께 합리적인 가격으로 시공",
    longDescription:
      "SSoK 이사는 도배, 장판, 조명, 필름 시공 등 부분 인테리어를 전문으로 합니다 이사 일정에 맞춰 불필요한 공백 없이 원스톱으로 진행해 드립니다",
    mainImageUrl: "/kgb24.svg",
    logoUrl: "/images/partners/logo-placeholder.png",
    rating: 4.7,
    reviewCount: 95,
    completedMoves: 3100, // (샘플 데이터)
    tags: ["사무실이사", "보관이사"], // (샘플 데이터)
    isVerified: false, // (샘플 데이터)
  },
];

/**
 * [ ✨ 신규 ] 별점 아이콘만 렌더링하도록 수정
 */
const StarRating = ({ rating }: { rating: number }) => {
  return (
    <div className="flex items-center text-amber-500">
      {Array(5)
        .fill(0)
        .map((_, index) => {
          const starValue = index + 1;
          return (
            <span key={index} className="material-symbols-outlined text-lg">
              {rating >= starValue
                ? "star"
                : rating >= starValue - 0.5
                ? "star_half"
                : "star_border"}
            </span>
          );
        })}
    </div>
  );
};

/**
 * 메인 페이지 네 번째 섹션 (파트너 업체 소개)
 */
const PartnerSection = () => {
  // 모달 상태 관리 (기존과 동일)
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);

  const handleOpenModal = (partner: Partner) => {
    setSelectedPartner(partner);
  };

  const handleCloseModal = () => {
    setSelectedPartner(null);
  };

  return (
    <>
      {/* ============================================================
        [ 파트 1: 파트너 카드 그리드 ] (수정 없음)
        ============================================================
      */}
      <section className="py-20 md:py-32 bg-background-dark text-white">
        {/* ... (카드 그리드 코드는 기존과 동일) ... */}
        {/* ... (생략) ... */}
        <div className="container mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-bold text-left mb-6">
            SSoK과 함께하는
            <br />
            최고의 파트너사
          </h2>
          <Link
            href="/partners"
            className="text-lg text-amber-600 hover:underline"
          >
            모든 파트너 살펴보기 {">"}
          </Link>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
            {MOCK_PARTNERS.map((partner) => (
              <div
                key={partner.id}
                className="relative bg-surface-dark/80 rounded-2xl shadow-lg p-6 flex flex-col min-h-[450px]"
              >
                <div>
                  <span className="text-sm font-medium text-amber-600">
                    {partner.category}
                  </span>
                  <h3 className="text-2xl font-bold mt-2">{partner.name}</h3>
                  <p className="text-muted-dark mt-2 text-sm min-h-[40px]">
                    {partner.description}
                  </p>
                </div>

                <div className="flex-grow flex items-start mt-8">
                  <Image
                    src={partner.mainImageUrl}
                    alt={partner.name}
                    width={450}
                    height={330}
                    className="w-full h-auto rounded-lg object-cover"
                  />
                </div>

                <button
                  onClick={() => handleOpenModal(partner)}
                  className="absolute bottom-6 right-6 w-10 h-10 flex items-center justify-center backdrop-blur-sm"
                  aria-label={`${partner.name} 상세 정보 보기`}
                >
                  <Image src="/circle.svg" alt="추가" width={24} height={24} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
        [ 🛠️ 파트 2: 상세 정보 모달 ] (레이아웃은 '이전 것', 콘텐츠는 '새로운 것')
        ============================================================
      */}
      {selectedPartner && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 transition-opacity duration-300"
          onClick={handleCloseModal}
        >
          {/* [ 🛠️ 수정 ] 'max-w-4xl' (넓은 모달) -> 'max-w-2xl' (이전의 좁은 모달) */}
          <div
            className="relative w-full max-w-2xl bg-surface-dark/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 m-4 animate-fade-in-up text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 닫기(X) 버튼 (기존과 동일) */}
            <button
              onClick={handleCloseModal}
              className="absolute top-6 right-6 p-2 rounded-full bg-gray-600/80 hover:bg-gray-500 transition-colors z-10"
              aria-label="모달 닫기"
            >
              <span className="material-symbols-outlined text-white">
                close
              </span>
            </button>

            {/* [ 🛠️ 수정 ] 기존 1단 레이아웃에 새 콘텐츠를 적용 */}
            <div>
              {/* 1. 카테고리 (이전과 동일) */}
              <span className="text-sm font-medium text-amber-600">
                {selectedPartner.category}
              </span>

              {/* 2. 업체명 + [ ✨ 신규 ] VERIFIED 배지 */}
              <div className="flex items-center gap-3 mt-2">
                <h2 className="text-4xl font-bold">{selectedPartner.name}</h2>
                {selectedPartner.isVerified && (
                  <span className="flex items-center gap-1 bg-amber-700 text-white text-xs font-bold px-3 py-1 rounded-full">
                    <span className="material-symbols-outlined text-sm">
                      verified
                    </span>
                    VERIFIED
                  </span>
                )}
              </div>

              {/* 3. [ 🛠️ 수정 ] 별점 + 리뷰 + 완료 건수 (새 레이아웃 적용) */}
              <div className="flex items-center gap-4 mt-4 text-muted-dark border-b border-gray-700 pb-4">
                <span className="text-3xl font-bold text-white">
                  {selectedPartner.rating.toFixed(1)}
                </span>
                <StarRating rating={selectedPartner.rating} />
                <span className="border-l border-gray-600 pl-4">
                  {selectedPartner.reviewCount.toLocaleString()} 리뷰
                </span>
                <span className="border-l border-gray-600 pl-4">
                  {selectedPartner.completedMoves.toLocaleString()} 완료
                </span>
              </div>

              {/* 4. [ 🛠️ 수정 ] 상세 설명 (longDescription 사용) */}
              <p className="text-lg text-muted-dark mt-6">
                {selectedPartner.longDescription}
              </p>

              {/* 5. [ ✨ 신규 ] 태그 */}
              <div className="flex flex-wrap gap-2 mt-6">
                {selectedPartner.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-gray-700 text-muted-dark text-sm font-medium px-3 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* 6. 더 알아보기 (이전과 동일) */}
              <Link
                href={`/partners/${selectedPartner.id}`}
                // [ 🛠️ 수정 1 ]
                // 'group' 클래스를 부모인 <Link> 태그에 추가합니다.
                //
                className="inline-flex items-center text-primary text-lg mt-8 hover:underline group"
              >
                더 알아보기
                <Image
                  src="/next.svg"
                  alt="" // 링크 텍스트가 이미 있으므로 alt는 비워둡니다.
                  width={20}
                  height={20}
                  className={`
                    ml-1 transition-transform duration-300
                    ${
                      /* 
                         isActive 변수 대신, 'group'에 'hover'하면
                         x축으로 1단위(0.25rem) 이동하도록 변경합니다.
                    */ ""
                    }
                    group-hover:translate-x-1
                  `}
                />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PartnerSection;
