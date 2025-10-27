import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Search,
  ArrowUpDown,
  Star,
  MessageSquare,
  List,
  Package,
  MapPin,
  ArrowLeft,
  XCircle,
  Truck,
  Building2,
  Home,
} from "lucide-react";

// ==============================================================================
// 1. 공통 데이터 및 타입 정의
// ==============================================================================

// 파트너 데이터 타입 정의
interface Partner {
  id: string;
  category: string; // 필터링 기준: 이사 종류 (예: 포장이사, 일반이사)
  region: string; // 필터링 기준: 지역 (예: 서울, 경기)
  name: string;
  rating: number; // 정렬 기준
  reviewCount: number; // 정렬 기준
  services: string[];
  description: string;
  longDescription: string;
  profileImageUrl?: string;
}

// 목업 데이터 (지역 정보 추가)
const PARTNERS_DATA: Partner[] = [
  {
    id: "p01",
    category: "포장이사",
    region: "서울",
    name: "든든 포장이사",
    rating: 4.9,
    reviewCount: 1540,
    services: ["프리미엄", "포장이사", "청소"],
    description:
      "10년 경력의 베테랑 팀이 안전하고 꼼꼼한 포장이사를 책임집니다.",
    longDescription:
      "든든 무빙은 서울/경기 지역에서 1만 건 이상의 이사 경험을 보유한 프리미엄 포장이사 전문 업체입니다. '내 집처럼' 이라는 슬로건 아래, 모든 이사 과정을 체계적인 매뉴얼로 진행하며, 파손 보험 및 사후 A/S를 철저히 보장합니다. 특히 3D 배치도를 활용한 짐 정리 서비스를 제공하여 고객 만족도가 높습니다.",
    profileImageUrl: "https://placehold.co/100x100/f97316/ffffff?text=D+M",
  },
  {
    id: "p02",
    category: "일반이사",
    region: "경기",
    name: "스마트 무빙",
    rating: 4.7,
    reviewCount: 890,
    services: ["일반이사", "보관이사"],
    description:
      "합리적인 가격과 신속한 이사를 원하신다면 스마트 무빙을 선택하세요.",
    longDescription:
      "스마트 무빙은 비용 효율적인 일반이사에 특화된 업체입니다. 고객이 원하는 범위에 맞춰 맞춤형 서비스를 제공하며, 특히 소형 이사 및 원룸 이사에 강점을 가지고 있습니다. 모든 팀원은 이사 전문 교육을 이수하였으며, 고객의 피드백을 실시간으로 반영하여 서비스 품질을 지속적으로 개선하고 있습니다.",
    profileImageUrl: "https://placehold.co/100x100/10b981/ffffff?text=S+M",
  },
  {
    id: "p03",
    category: "사무실이사",
    region: "서울",
    name: "오피스 익스프레스",
    rating: 5.0,
    reviewCount: 520,
    services: ["사무실이사", "기업이전"],
    description: "기업의 중요한 자산을 안전하게, 빠르게 이전하는 전문가 그룹.",
    longDescription:
      "오피스 익스프레스는 대규모 사무실 및 공장 이전 전문입니다. 최첨단 장비를 사용하여 서버, 중요 문서 등을 안전하게 포장하고 운송합니다. 업무 연속성을 최우선으로 고려하여 주말 및 야간 이사도 지원하며, 이사 후 즉시 업무가 가능하도록 원스톱 정리 서비스를 제공합니다.",
    profileImageUrl: "https://placehold.co/100x100/3b82f6/ffffff?text=O+E",
  },
  {
    id: "p04",
    category: "포장이사",
    region: "인천",
    name: "행복한 사람들",
    rating: 4.8,
    reviewCount: 1200,
    services: ["프리미엄", "포장이사", "입주청소"],
    description: "웃는 얼굴로 시작하고 마무리하는 기분 좋은 이사 서비스.",
    longDescription:
      "행복한 사람들은 '가족 이사'라는 마음가짐으로 모든 고객을 대합니다. 특히 주부 사원들이 주축이 되어 섬세한 주방 용품 포장 및 정리 서비스를 제공하는 것이 특징입니다. 이사 당일 고객 감동을 위한 작은 선물 이벤트를 진행하여 높은 고객 만족도를 유지하고 있습니다.",
    profileImageUrl: "https://placehold.co/100x100/ef4444/ffffff?text=H+S",
  },
  {
    id: "p05",
    category: "보관이사",
    region: "경기",
    name: "안심 보관이사",
    rating: 4.6,
    reviewCount: 350,
    services: ["보관이사", "단기보관"],
    description:
      "장/단기 보관이 필요한 모든 짐을 안전하고 깨끗하게 관리합니다.",
    longDescription:
      "안심 보관이사는 최신 보안 및 온도/습도 조절 시스템을 갖춘 전용 보관 창고를 운영합니다. 특히 해외 이주 및 인테리어 기간 동안 안심하고 짐을 맡길 수 있도록 전문적인 컨설팅을 제공합니다. 모든 보관품은 개별 포장 후 입고되며, 정기적인 관리 보고서를 제공합니다.",
    profileImageUrl: "https://placehold.co/100x100/a855f7/ffffff?text=A+B",
  },
];

// 필터링 및 정렬 옵션
const CATEGORIES = [
  { name: "전체", icon: List },
  { name: "포장이사", icon: Package },
  { name: "일반이사", icon: Home },
  { name: "보관이사", icon: Truck },
  { name: "사무실이사", icon: Building2 },
];
const REGIONS = ["전체", "서울", "경기", "인천", "기타"];

const SORT_OPTIONS = [
  { key: "rating", name: "별점순 (높은 순)" },
  { key: "reviewCount", name: "리뷰순 (많은 순)" },
];

// 파트너 상세 페이지를 보여주기 위한 임시 상태 관리
type AppState = "list" | "detail";

// ==============================================================================
// 2. 메인 컴포넌트
// ==============================================================================

/**
 * 파트너 목록을 표시하고, 필터링 및 정렬 기능을 제공하는 컴포넌트
 */
export default function App() {
  const [partners] = useState<Partner[]>(PARTNERS_DATA); // 실제로는 Firestore에서 가져옴
  const [categoryFilter, setCategoryFilter] = useState("전체");
  const [regionFilter, setRegionFilter] = useState("전체");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortKey, setSortKey] = useState("rating");
  const [appState, setAppState] = useState<AppState>("list");
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);

  // 파트너 상세 보기 핸들러
  const handlePartnerSelect = useCallback((partner: Partner) => {
    setSelectedPartner(partner);
    setAppState("detail");
  }, []);

  // 목록으로 돌아가기 핸들러
  const handleBackToList = useCallback(() => {
    setAppState("list");
    setSelectedPartner(null);
  }, []);

  // 필터링된 파트너 목록 계산
  const filteredAndSortedPartners = useMemo(() => {
    let result = partners.filter((partner) => {
      // 1. 카테고리 필터
      const matchesCategory =
        categoryFilter === "전체" || partner.category === categoryFilter;

      // 2. 지역 필터
      const matchesRegion =
        regionFilter === "전체" || partner.region === regionFilter;

      // 3. 검색어 필터
      const matchesSearch =
        !searchQuery ||
        partner.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        partner.description.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesRegion && matchesSearch;
    });

    // 4. 정렬
    result.sort((a, b) => {
      if (sortKey === "rating") {
        return b.rating - a.rating; // 별점 높은 순
      }
      if (sortKey === "reviewCount") {
        return b.reviewCount - a.reviewCount; // 리뷰 많은 순
      }
      return 0;
    });

    return result;
  }, [partners, categoryFilter, regionFilter, searchQuery, sortKey]);

  // 검색/필터 UI 컴포넌트
  const FilterAndSortControls = () => (
    <div className="bg-gray-800/70 p-6 rounded-3xl shadow-2xl border border-gray-700/50 space-y-6">
      <h2 className="text-2xl font-extrabold text-white border-b border-gray-700/50 pb-3">
        파트너 검색 조건
      </h2>

      {/* 검색 입력창 */}
      <div className="relative">
        <input
          type="text"
          placeholder="파트너 이름, 서비스, 또는 설명 검색"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:ring-orange-500 focus:border-orange-500 transition-all text-lg"
        />
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        {searchQuery && (
          <XCircle
            className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 cursor-pointer hover:text-white transition"
            onClick={() => setSearchQuery("")}
          />
        )}
      </div>

      {/* 필터 그룹 */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* 이사 종류 필터 (버튼 그룹) */}
        <div className="lg:w-2/3">
          <label className="text-gray-300 text-sm font-semibold block mb-2">
            <Package className="inline w-4 h-4 mr-1 mb-0.5 text-orange-400" />{" "}
            이사 서비스 종류
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const isActive = categoryFilter === cat.name;
              return (
                <button
                  key={cat.name}
                  onClick={() => setCategoryFilter(cat.name)}
                  className={`flex items-center px-4 py-2 text-sm rounded-full transition-all duration-200 border
                                ${
                                  isActive
                                    ? "bg-orange-500 text-gray-900 border-orange-500 font-bold shadow-lg shadow-orange-500/30"
                                    : "bg-gray-700/50 text-gray-300 border-gray-700 hover:bg-gray-600/50 hover:text-white"
                                }`}
                >
                  <cat.icon className="w-4 h-4 mr-1" />
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* 지역 및 정렬 드롭다운 */}
        <div className="lg:w-1/3 flex flex-col sm:flex-row gap-4">
          {/* 지역 필터 */}
          <div className="flex-1">
            <label className="text-gray-300 text-sm font-semibold block mb-2">
              <MapPin className="inline w-4 h-4 mr-1 mb-0.5 text-orange-400" />{" "}
              서비스 지역
            </label>
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-xl text-white appearance-none focus:ring-orange-500 focus:border-orange-500 transition"
            >
              {REGIONS.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>
          </div>

          {/* 정렬 기준 */}
          <div className="flex-1">
            <label className="text-gray-300 text-sm font-semibold block mb-2">
              <ArrowUpDown className="inline w-4 h-4 mr-1 mb-0.5 text-orange-400" />{" "}
              정렬 기준
            </label>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value)}
              className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-xl text-white appearance-none focus:ring-orange-500 focus:border-orange-500 transition"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );

  // 파트너 카드 컴포넌트
  const PartnerCard = ({ partner }: { partner: Partner }) => (
    <div
      onClick={() => handlePartnerSelect(partner)}
      className="bg-gray-800/70 p-6 rounded-2xl border border-gray-700/50 shadow-lg transition-all duration-300 cursor-pointer
                 hover:bg-gray-700/70 hover:shadow-orange-500/20 hover:scale-[1.01] flex flex-col space-y-4"
    >
      <div className="flex items-center gap-4">
        <img
          src={
            partner.profileImageUrl ||
            `https://placehold.co/64x64/4b5563/ffffff?text=${partner.name[0]}`
          }
          alt={partner.name}
          className="w-16 h-16 object-cover rounded-full border-2 border-orange-500/50 flex-shrink-0"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = `https://placehold.co/64x64/4b5563/ffffff?text=${partner.name[0]}`;
          }}
        />
        <div>
          <h2 className="text-xl font-bold text-white leading-snug">
            {partner.name}
          </h2>
          <span className="text-sm font-medium text-gray-400 bg-gray-700 px-2 py-0.5 rounded-full mt-0.5 inline-block">
            {partner.category}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-gray-700 pt-3">
        <div className="flex items-center text-sm text-gray-400">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 mr-1" />
          <span className="text-lg font-bold text-orange-400 mr-1">
            {partner.rating.toFixed(1)}
          </span>
          점
        </div>
        <div className="flex items-center text-sm text-gray-400">
          <MessageSquare className="w-4 h-4 mr-1" />
          리뷰 {partner.reviewCount.toLocaleString()}개
        </div>
      </div>

      <p className="text-gray-400 text-sm line-clamp-2">
        {partner.description}
      </p>

      <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-700/50">
        {partner.services.slice(0, 3).map((service, index) => (
          <span
            key={index}
            className="text-xs bg-gray-700/50 text-orange-300 px-3 py-1 rounded-full border border-orange-500/30"
          >
            {service}
          </span>
        ))}
      </div>
    </div>
  );

  // 파트너 상세 페이지 컴포넌트 (partner-detail-page.tsx의 간소화된 버전)
  const PartnerDetailView = () => {
    if (!selectedPartner) return null;

    // 상세 페이지의 정보를 채우기 위해 목업 데이터 사용
    const detailData =
      PARTNERS_DATA.find((p) => p.id === selectedPartner.id) || selectedPartner;

    return (
      <div className="min-h-screen bg-gray-950 text-white p-4 sm:p-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={handleBackToList}
            className="flex items-center text-orange-500 hover:text-orange-400 transition mb-6 font-semibold bg-gray-800/70 px-4 py-2 rounded-xl border border-gray-700/50"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            파트너 목록으로 돌아가기
          </button>

          {/* 파트너 정보 헤더 */}
          <div className="bg-gray-800/70 p-6 rounded-2xl shadow-xl border border-gray-700/50">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <img
                src={
                  detailData.profileImageUrl ||
                  `https://placehold.co/128x128/4b5563/ffffff?text=${detailData.name[0]}`
                }
                alt={detailData.name}
                className="w-32 h-32 object-cover rounded-full border-4 border-orange-500/70"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = `https://placehold.co/128x128/4b5563/ffffff?text=${detailData.name[0]}`;
                }}
              />
              <div className="text-center md:text-left">
                <h1 className="text-3xl font-extrabold text-white">
                  {detailData.name}
                </h1>
                <p className="text-gray-400 text-lg mt-1">
                  {detailData.category} 전문
                </p>
                <div className="flex justify-center md:justify-start items-center mt-3 text-lg">
                  <Star className="w-6 h-6 text-yellow-400 fill-yellow-400 mr-1" />
                  <span className="font-semibold text-white mr-3">
                    {detailData.rating.toFixed(1)}점
                  </span>
                  <MessageSquare className="w-5 h-5 text-gray-400 mr-1" />
                  <span className="text-gray-400">
                    리뷰 {detailData.reviewCount.toLocaleString()}개
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 상세 내용 (간소화) */}
          <div className="mt-8 bg-gray-800/70 p-6 rounded-2xl border border-gray-700/50 space-y-6">
            <h2 className="text-2xl font-bold text-orange-500 border-b border-gray-700 pb-2">
              파트너 소개
            </h2>
            <p className="text-lg text-gray-300 leading-relaxed">
              {detailData.longDescription}
            </p>
            <div className="flex flex-wrap gap-2">
              {detailData.services.map((service, index) => (
                <span
                  key={index}
                  className="px-4 py-1.5 bg-gray-700/50 border border-orange-500/30 rounded-full text-sm text-orange-300 font-medium"
                >
                  {service}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 메인 렌더링
  return (
    <div className="font-sans min-h-screen bg-gray-950">
      {appState === "list" && (
        <section className="p-4 sm:p-8 max-w-7xl mx-auto">
          <header className="mb-8 p-6 bg-gray-800/50 rounded-2xl border-b border-gray-700/50 shadow-xl">
            <h1 className="text-4xl font-extrabold text-white mb-2 flex items-center">
              <Truck className="w-8 h-8 mr-3 text-orange-500 fill-orange-500/10" />
              최적의 이사/물류 파트너 찾기
            </h1>
            <p className="text-gray-400 text-lg ml-11">
              검증된 파트너와 신뢰할 수 있는 서비스를 비교하고 선택하세요.
            </p>
          </header>

          {/* 필터 및 정렬 컨트롤 */}
          <FilterAndSortControls />

          {/* 파트너 목록 */}
          <div className="mt-10">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <List className="w-6 h-6 mr-2 text-orange-500" />
              검색 결과 ({filteredAndSortedPartners.length.toLocaleString()}개
              파트너)
            </h2>

            {filteredAndSortedPartners.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredAndSortedPartners.map((partner) => (
                  <PartnerCard key={partner.id} partner={partner} />
                ))}
              </div>
            ) : (
              <div className="text-center p-16 bg-gray-800/70 rounded-2xl border border-gray-700/50">
                <Search className="w-12 h-12 mx-auto text-orange-500/50 mb-4" />
                <p className="text-xl font-semibold text-gray-300">
                  조건에 맞는 파트너를 찾을 수 없습니다.
                </p>
                <p className="text-gray-400 mt-2">
                  필터나 검색어를 변경하여 다시 시도해 주세요.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 상세 페이지 (partner-detail-page.tsx의 역할 일부 수행) */}
      {appState === "detail" && <PartnerDetailView />}
    </div>
  );
}
