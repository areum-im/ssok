import React, { useState, useEffect, useCallback } from "react";
import {
  Star,
  MessageSquare,
  ArrowLeft,
  Package,
  Clock,
  MapPin,
  TrendingUp,
  Users,
  Shield,
  ArrowRight,
  Camera,
  AlertTriangle,
} from "lucide-react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
} from "firebase/auth";
import { getFirestore, doc, getDoc } from "firebase/firestore";

// ==============================================================================
// 1. Firebase 및 데이터 타입 정의
// ==============================================================================

// [필수] Canvas 환경에서 제공되는 전역 변수 설정
const appId = typeof __app_id !== "undefined" ? __app_id : "default-app-id";
const firebaseConfig =
  typeof __firebase_config !== "undefined" ? JSON.parse(__firebase_config) : {};
const initialAuthToken =
  typeof __initial_auth_token !== "undefined" ? __initial_auth_token : null;

// 파트너 상세 데이터 타입
interface PartnerDetail {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviewCount: number;
  services: string[];
  description: string;
  longDescription: string;
  profileImageUrl: string;
  workingHours: string;
  serviceArea: string;
  experience: string;
  teamSize: string;
  insurance: string;
  portfolioImages: string[];
  reviews: Review[];
}

// 리뷰 데이터 타입
interface Review {
  id: number;
  userName: string;
  rating: number;
  date: string;
  comment: string;
}

// ==============================================================================
// 2. 목업 데이터 (백엔드 연동 전까지 사용)
// ==============================================================================

const MOCK_PARTNER_DATA: PartnerDetail = {
  id: "p01",
  name: "든든 포장이사",
  category: "포장이사",
  rating: 4.9,
  reviewCount: 1540,
  services: ["포장이사", "프리미엄", "이사청소", "특수 포장", "가구 배치"],
  description: "10년 경력의 베테랑 팀이 안전하고 꼼꼼한 포장이사를 책임집니다.",
  longDescription:
    "든든 무빙은 서울/경기 지역에서 1만 건 이상의 이사 경험을 보유한 프리미엄 포장이사 전문 업체입니다. 고객님의 소중한 짐을 마치 내 집 이사처럼 정성껏 다루며, 파손 제로를 목표로 최선을 다하고 있습니다. 모든 이사팀은 직영으로 운영되며, 정기적인 교육을 통해 서비스 품질을 일정하게 유지하고 있습니다.",
  profileImageUrl:
    "https://placehold.co/400x400/292929/FEFEFE?text=Partner+Profile",
  workingHours: "평일 08:00 - 18:00, 주말 09:00 - 17:00",
  serviceArea: "서울, 경기, 인천 전역",
  experience: "10년 이상",
  teamSize: "전문 인력 15명",
  insurance: "파손 보험 최대 1억원 보장",
  portfolioImages: [
    "https://placehold.co/600x400/212121/D1D1D1?text=깔끔한+주방+정리",
    "https://placehold.co/600x400/3A3A3A/D1D1D1?text=고가+물품+특수포장",
    "https://placehold.co/600x400/4F4F4F/D1D1D1?text=운송+전용+차량",
    "https://placehold.co/600x400/292929/EAEAEA?text=침실+가구+배치",
    "https://placehold.co/600x400/3A3A3A/EAEAEA?text=손없는+날+서비스",
    "https://placehold.co/600x400/4F4F4F/EAEAEA?text=이사+후+청소+서비스",
  ],
  reviews: [
    {
      id: 1,
      userName: "김*현",
      rating: 5,
      date: "2024.08.15",
      comment:
        "팀장님이 너무 꼼꼼하게 봐주셔서 흠집 하나 없이 이사 잘 했습니다. 다음에도 꼭 이용하고 싶어요!",
    },
    {
      id: 2,
      userName: "이*수",
      rating: 5,
      date: "2024.07.28",
      comment:
        "가격은 조금 있었지만, 서비스 퀄리티가 만족스러워요. 특히 짐 정리 서비스가 최고였습니다.",
    },
    {
      id: 3,
      userName: "박*나",
      rating: 4,
      date: "2024.07.01",
      comment:
        "친절하셨지만, 식기 포장 시 약간의 파손이 있어 별 하나 뺐습니다. 그래도 전반적으로 만족합니다.",
    },
  ],
};

// ==============================================================================
// 3. 헬퍼 컴포넌트
// ==============================================================================

// 3-1. 상세 정보 아이템 렌더링
const InfoItem = ({ icon, title, value }) => (
  <div className="flex items-start">
    <dt className="flex items-center w-28 font-medium text-gray-400 shrink-0">
      <span className="text-primary mr-2 w-5 h-5">{icon}</span> {title}
    </dt>
    <dd className="text-white font-semibold flex-grow break-words">{value}</dd>
  </div>
);

// 3-2. 리뷰 카드 컴포넌트 (PartnerReviews 역할)
const PartnerReviews = ({ reviews }) => (
  <section>
    <h2 className="mb-6 border-b border-gray-700/50 pb-2 text-2xl font-bold text-white">
      실제 고객 리뷰 ({reviews.length.toLocaleString()}개)
    </h2>
    <div className="space-y-6">
      {reviews.length > 0 ? (
        reviews.slice(0, 3).map((review) => (
          <div
            key={review.id}
            className="bg-gray-800/70 p-5 rounded-xl border border-gray-700/50 shadow-md"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1 text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < review.rating ? "fill-yellow-400" : "text-gray-600"
                    }`}
                  />
                ))}
                <span className="text-sm font-semibold text-white ml-2">
                  {review.userName}
                </span>
              </div>
              <span className="text-xs text-gray-400">{review.date}</span>
            </div>
            <p className="text-gray-300 leading-relaxed text-sm">
              {review.comment}
            </p>
          </div>
        ))
      ) : (
        <div className="text-center py-8 text-gray-500">
          아직 등록된 리뷰가 없습니다.
        </div>
      )}
    </div>
    {reviews.length > 3 && (
      <button
        className="mt-4 w-full text-center text-primary font-medium hover:underline text-sm"
        onClick={() => alert("더 많은 리뷰 보기 기능 구현 필요")}
      >
        더 많은 리뷰 보기...
      </button>
    )}
  </section>
);

// ==============================================================================
// 4. 메인 애플리케이션 컴포넌트
// ==============================================================================

export default function App() {
  const [partner, setPartner] = useState<PartnerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 임시 파트너 ID (실제는 라우팅 파라미터에서 가져옴)
  const partnerId = "p01";

  // Firebase 데이터 로드 함수 (Firestore 연동)
  const fetchPartnerData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const app = initializeApp(firebaseConfig);
      const db = getFirestore(app);
      const auth = getAuth(app);

      // 1. 인증: 토큰이 있으면 로그인, 없으면 익명 로그인
      if (initialAuthToken) {
        await signInWithCustomToken(auth, initialAuthToken);
      } else {
        await signInAnonymously(auth);
      }

      // 2. 데이터 가져오기: 공개 데이터 경로 가정
      // 경로: /artifacts/{appId}/public/data/partners/{partnerId}
      const partnerDocRef = doc(
        db,
        "artifacts",
        appId,
        "public/data",
        "partners",
        partnerId
      );
      const partnerDocSnap = await getDoc(partnerDocRef);

      if (partnerDocSnap.exists()) {
        const data = partnerDocSnap.data() as PartnerDetail;
        setPartner(data);
      } else {
        // 데이터가 없으면 목업 데이터 사용
        setPartner(MOCK_PARTNER_DATA);
        console.warn(
          `Partner ID ${partnerId} not found in Firestore. Using mock data.`
        );
      }
    } catch (err) {
      console.error("Firebase/Firestore fetching failed:", err);
      // 에러 발생 시에도 목업 데이터 사용
      setPartner(MOCK_PARTNER_DATA);
      setError("데이터 로드 중 오류가 발생했습니다. 임시 데이터를 표시합니다.");
    } finally {
      setLoading(false);
    }
  }, [partnerId]);

  useEffect(() => {
    // 실제 환경에서는 이사 파트너 데이터 로드를 시도합니다.
    // fetchPartnerData(); // 주석 해제 시 실제 Firebase 연동 시도

    // 목업 상태 유지를 위해 바로 목업 데이터 설정 (개발 편의성)
    setPartner(MOCK_PARTNER_DATA);
    setLoading(false);
  }, [fetchPartnerData]);

  const handleRequestQuote = () => {
    // alert() 대신 커스텀 모달 또는 라우팅으로 대체해야 함
    if (partner) {
      alert(`[${partner.name}]에 대한 견적 요청 페이지로 이동합니다.`);
    }
  };

  const handleGoBack = () => {
    alert("이전 파트너 목록 페이지로 돌아갑니다.");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">
          파트너 상세 정보를 로딩 중입니다...
        </div>
      </div>
    );
  }

  if (!partner) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-6">
        <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
        <p className="text-red-400 text-xl font-bold">
          파트너 정보를 찾을 수 없습니다.
        </p>
        <button
          onClick={handleGoBack}
          className="mt-6 text-primary hover:text-orange-500"
        >
          목록으로 돌아가기
        </button>
      </div>
    );
  }

  // 메인 렌더링
  return (
    <main className="min-h-screen bg-gray-900 text-gray-300 py-12 md:py-20">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        {/* 뒤로 가기 버튼 */}
        <button
          onClick={handleGoBack}
          className="flex items-center text-primary hover:text-orange-500 transition-colors mb-8 font-semibold text-base"
        >
          <ArrowLeft className="w-5 h-5 mr-2" /> 견적 파트너 목록으로 돌아가기
        </button>

        {/* 파트너 프로필 헤더 */}
        <div className="mb-12 flex flex-col items-start gap-6 md:flex-row md:items-center bg-gray-800/70 p-6 rounded-2xl border border-gray-700/50 shadow-xl">
          <div
            className="h-28 w-28 md:h-32 md:w-32 flex-shrink-0 rounded-xl bg-cover bg-center border-4 border-primary/50 shadow-lg"
            style={{ backgroundImage: `url("${partner.profileImageUrl}")` }}
            role="img"
            aria-label={`${partner.name} 프로필 이미지`}
          ></div>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-primary block">
              {partner.category}
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white">
              {partner.name}
            </h1>
            <div className="flex items-center gap-4 text-gray-400">
              {/* 평점 */}
              <div className="flex items-center gap-1 text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(partner.rating)
                        ? "fill-yellow-400"
                        : "text-gray-600"
                    }`}
                  />
                ))}
                <span className="text-white font-semibold ml-1">
                  {partner.rating.toFixed(1)}
                </span>
              </div>
              {/* 리뷰 수 */}
              <div className="flex items-center text-gray-400">
                <MessageSquare className="w-4 h-4 mr-1" />
                <span className="text-sm">
                  리뷰 {partner.reviewCount.toLocaleString()}개
                </span>
              </div>
            </div>
            <p className="text-base text-gray-300 mt-2 max-w-2xl">
              {partner.description}
            </p>
          </div>
        </div>

        {/* 메인 콘텐츠 (2-컬럼 레이아웃) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* 좌측: 상세 설명, 서비스, 포트폴리오, 리뷰 */}
          <div className="lg:col-span-2 space-y-12">
            {/* 1. 파트너 상세 설명 */}
            <section>
              <h2 className="mb-6 border-b border-primary/50 pb-2 text-2xl font-bold text-white">
                회사 소개 및 철학
              </h2>
              <p className="text-lg text-gray-300 leading-relaxed bg-gray-800/80 p-6 rounded-xl border border-gray-700/50 shadow-inner">
                {partner.longDescription}
              </p>
            </section>

            {/* 2. 핵심 서비스 요약 */}
            <section>
              <h2 className="mb-6 border-b border-primary/50 pb-2 text-2xl font-bold text-white">
                핵심 제공 서비스
              </h2>
              <div className="flex flex-wrap gap-3">
                {partner.services.map((service, index) => (
                  <span
                    key={index}
                    className="flex items-center px-4 py-2 bg-primary/20 text-primary font-medium rounded-full text-sm border border-primary/50 shadow-md"
                  >
                    <Package className="w-4 h-4 mr-2" /> {service}
                  </span>
                ))}
              </div>
            </section>

            {/* 3. 포트폴리오 갤러리 */}
            <section>
              <h2 className="mb-6 border-b border-primary/50 pb-2 text-2xl font-bold text-white">
                최근 작업 포트폴리오
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {partner.portfolioImages.map((imageUrl, index) => (
                  <div
                    key={index}
                    className="group relative overflow-hidden rounded-xl aspect-video shadow-lg border border-gray-700/50"
                  >
                    <img
                      src={imageUrl}
                      alt={`포트폴리오 이미지 ${index + 1}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://placehold.co/600x400/363636/EAEAEA?text=이미지+준비중";
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-8 h-8 text-white" />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. 리뷰 섹션 */}
            <PartnerReviews reviews={partner.reviews} />
          </div>

          {/* 우측: 상세 정보 및 CTA */}
          <aside className="lg:col-span-1 space-y-8 lg:sticky lg:top-8 self-start">
            {/* 1. 상세 정보 카드 */}
            <div className="bg-gray-800/90 rounded-2xl p-6 shadow-xl border border-gray-700/50">
              <h3 className="text-xl font-bold text-white mb-6 border-b border-gray-700/50 pb-3">
                업체 주요 상세 정보
              </h3>
              <dl className="space-y-4 text-sm">
                <InfoItem
                  icon={<Clock />}
                  title="운영 시간"
                  value={partner.workingHours}
                />
                <InfoItem
                  icon={<MapPin />}
                  title="주요 지역"
                  value={partner.serviceArea}
                />
                <InfoItem
                  icon={<TrendingUp />}
                  title="경력"
                  value={partner.experience}
                />
                <InfoItem
                  icon={<Users />}
                  title="팀 규모"
                  value={partner.teamSize}
                />
                <InfoItem
                  icon={<Shield />}
                  title="보험 여부"
                  value={partner.insurance}
                />
              </dl>
            </div>
          </aside>
        </div>

        {/* 하단 고정 견적 요청 CTA (sticky) - 모바일 반응형 고려 */}
        <div className="fixed bottom-0 left-0 right-0 z-40 lg:sticky lg:bottom-6 lg:z-40 lg:mx-auto lg:max-w-4xl xl:max-w-6xl lg:p-0 p-4">
          <div className="bg-gradient-to-r from-gray-900/95 to-black/95 backdrop-blur-xl rounded-2xl p-4 md:p-6 border border-primary/50 shadow-2xl">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex-grow text-center sm:text-left">
                <p className="text-white font-bold text-lg">
                  {partner.name}에 견적 요청
                </p>
                <p className="text-gray-400 text-sm mt-0.5">
                  3D 배치도 기반 정확한 견적을 받아보세요
                </p>
              </div>
              <button
                onClick={handleRequestQuote}
                className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-primary to-orange-600 text-gray-900 font-bold rounded-xl
                           hover:from-orange-600 hover:to-primary hover:text-white transition-all duration-300 shadow-lg shadow-primary/30
                           hover:scale-[1.02] flex items-center justify-center gap-2 group whitespace-nowrap"
              >
                <span>지금 견적 요청하기</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        {/* 에러 메시지 표시 */}
        {error && (
          <div className="fixed bottom-4 left-4 bg-red-600 text-white p-3 rounded-lg shadow-lg text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> {error}
          </div>
        )}
      </div>
    </main>
  );
}
