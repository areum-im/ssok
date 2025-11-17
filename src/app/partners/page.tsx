'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  Star,
  Shield,
  Award,
  TrendingUp,
  Package,
  Truck,
  Home,
  Building2,
  CheckCircle2,
  Flame,
  Trophy,
  Filter,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';
import { getFilteredPartners } from '@/app/api/partnerService';
import { PartnerResponse } from '@/types';
import { REGIONS, SERVICE_TYPES, SERVICE_DATA, REGION_DATA } from './constants/partnerConstants';
import PartnerListHeader from './components/PartnerListHeader';
import SearchBar from './components/SearchBar';

// Figma UI에 필요한 Partner 타입
interface UIPartner {
  id: string;
  name: string;
  logo: string;
  rating: number;
  reviewCount: number;
  tags: string[];
  description: string;
  services: string[];
  region: string[];
  isNew: boolean;
  isCertified: boolean;
  isHot: boolean;
  isTopRated: boolean;
  image: string | null;
}

// 백엔드 PartnerResponse를 UI Partner로 변환
function convertToUIPartner(partner: PartnerResponse): UIPartner {
  // 로고 이모지 매핑 (서비스 종류에 따라)
  const getLogo = (services: string[]) => {
    if (services.includes('프리미엄')) return '⭐';
    if (services.includes('포장이사')) return '📦';
    if (services.includes('사무실이사')) return '🏢';
    if (services.includes('보관이사')) return '🏭';
    return '🚚'; // 기본
  };

  // 임시: 백엔드에서 태그/배지 정보가 없으므로 평점 기반으로 추론
  const rating = partner.rating;
  const reviewCount = partner.reviewCount;
  const isCertified = rating >= 4.8; // 평점 4.8 이상은 인증
  const isHot = reviewCount >= 500; // 리뷰 500개 이상은 HOT
  const isTopRated = rating >= 4.9; // 평점 4.9 이상은 TOP

  return {
    id: partner.id,
    name: partner.name,
    logo: getLogo(partner.services),
    rating: partner.rating,
    reviewCount: partner.reviewCount,
    tags: [],
    description: partner.description,
    services: partner.services,
    region: [partner.region], // 단일 string을 배열로 변환
    isNew: false, // 백엔드에서 정보 없음 (백엔드에서 createdAt 필드 추가 후 사용 가능)
    isCertified,
    isHot,
    isTopRated,
    image: partner.profileImageUrl || null,
  };
}

export default function PartnerList() {
  const router = useRouter();
  // 백엔드 데이터 상태
  const [partners, setPartners] = useState<UIPartner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0); // 전체 파트너 수

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('전체');
  const [selectedSubRegion, setSelectedSubRegion] = useState('전체');
  const [tempSelectedRegion, setTempSelectedRegion] = useState('전체');
  const [tempSelectedSubRegion, setTempSelectedSubRegion] = useState('전체');
  const [regionSearchQuery, setRegionSearchQuery] = useState('');
  const [selectedService, setSelectedService] = useState('전체');
  const [sortBy, setSortBy] = useState<'recommended' | 'rating' | 'reviews' | 'latest'>('recommended');
  const [showRegionFilter, setShowRegionFilter] = useState(false);
  const [showServiceFilter, setShowServiceFilter] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8; // 2줄 * 4개 = 8개
  const [visibleCount, setVisibleCount] = useState(5); // 모바일용: 처음 보여줄 카드 수
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // 백엔드 API에서 파트너 데이터 가져오기
  useEffect(() => {
    const fetchPartners = async () => {
      setIsLoading(true);
      try {
        const params: { [key: string]: any } = {
          page: currentPage - 1, // 백엔드는 0부터 시작
          size: itemsPerPage,
        };

        if (selectedService !== '전체') {
          params.category = selectedService;
        }
        if (selectedRegion !== '전체') {
          params.region = selectedRegion; // 시/도만
          if (selectedSubRegion !== '전체') {
            params.region = `${selectedRegion} ${selectedSubRegion}`; // 시/도 구/시
          }
        }
        if (searchQuery) {
          params.search = searchQuery;
        }

        // 정렬 기준 매핑
        let backendSortKey = '';
        let sortDirection = 'desc'; // 기본 내림차순
        if (sortBy === 'rating') {
          backendSortKey = 'rating';
        } else if (sortBy === 'reviews') {
          backendSortKey = 'reviewCount';
        } else if (sortBy === 'latest') {
          backendSortKey = 'createdAt'; // 백엔드에 createdAt 필드 추가 필요
        }
        // recommended는 프론트엔드에서 처리 (또는 백엔드에서 복합 로직 구현)
        if (backendSortKey) {
          params.sortKey = backendSortKey;
          params.sortDirection = sortDirection;
        }

        const response = await getFilteredPartners(params);
        const uiPartners = response.partners.map(convertToUIPartner);

        if (isMobile && currentPage > 1) {
          setPartners(prevPartners => [...prevPartners, ...uiPartners]);
        } else {
          setPartners(uiPartners);
        }
        
        setTotalElements(response.totalElements);
      } catch (error) {
        console.error('파트너 목록 조회 실패:', error);
        setPartners([]);
        setTotalElements(0);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPartners();
  }, [currentPage, itemsPerPage, selectedService, selectedRegion, selectedSubRegion, searchQuery, sortBy, isMobile]);

  // 지역별 TOP 업체 계산 (시/도 기준)
  const getTopPartnersByRegion = () => {
    const topPartnerIds = new Set<string>();
    
    // 지역별 TOP 개수 설정
    const topCountByRegion: { [key: string]: number } = {
      '서울': 5,
      '경기': 5,
      '산': 3,
      '인천': 3,
      '대구': 3,
      '대전': 3,
      '광주': 3,
      '울산': 3,
      '세종': 2,
      '강원': 3,
      '충북': 3,
      '충남': 3,
      '전북': 3,
      '전남': 3,
      '경북': 3,
      '경남': 3,
      '제주': 3,
    };

    // 각 시/도별로 TOP N 선정
    Object.keys(topCountByRegion).forEach(province => {
      const provincePartners = partners
        .filter(partner => partner.region.some(r => r.startsWith(province)))
        .sort((a, b) => {
          // 평점 우선, 같으면 리뷰 수로 정렬
          if (b.rating !== a.rating) return b.rating - a.rating;
          return b.reviewCount - a.reviewCount;
        })
        .slice(0, topCountByRegion[province]);

      provincePartners.forEach(partner => topPartnerIds.add(partner.id));
    });

    return topPartnerIds;
  };

  const topPartnerIds = getTopPartnersByRegion();

  // 필터링 및 정렬 로직 (프론트엔드 필터링은 백엔드 API로 대체)
  // 이제 partners 상태는 이미 필터링되고 정렬된 백엔드 응답을 담고 있음
  const displayedPartners = partners;

  // 지역 필터 적용 핸들러
  const handleApplyRegionFilter = () => {
    setSelectedRegion(tempSelectedRegion);
    setSelectedSubRegion(tempSelectedSubRegion);
    setShowRegionFilter(false);
    setCurrentPage(1); // 필터 변경 시 1페이지로
  };

  // 지역 필터 초기화 핸들러
  const handleResetRegionFilter = () => {
    setTempSelectedRegion('전체');
    setTempSelectedSubRegion('전체');
    setRegionSearchQuery('');
  };

  // 지역 필터 검색 필터링
  const filteredRegionData = Object.entries(REGION_DATA).filter(([province, data]) => {
    const searchLower = regionSearchQuery.toLowerCase();
    const provinceMatch = province.toLowerCase().includes(searchLower);
    const subRegionMatch = data.subRegions.some(sub => sub.toLowerCase().includes(searchLower));
    return provinceMatch || subRegionMatch;
  });

  // 정렬 변경 시 전환 애니메이션
  const handleSortChange = (newSort: 'recommended' | 'rating' | 'reviews' | 'latest') => {
    if (newSort !== sortBy) {
      setIsTransitioning(true);
      setTimeout(() => {
        setSortBy(newSort);
        setCurrentPage(1); // 정렬 변경 시 1페이지로
        setTimeout(() => setIsTransitioning(false), 30);
      }, 120);
    }
  };

  // 필터 초기화 (전체 카드 리렌더링)
  const handleFilterReset = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setSelectedRegion('전체');
      setSelectedSubRegion('전체');
      setSelectedService('전체');
      setSearchQuery('');
      setCurrentPage(1); // 필터 초기화 시 1페이지로
      setTimeout(() => setIsTransitioning(false), 30);
    }, 120);
  };

  // 페이징 로직 (데스크톱)
  const totalPages = Math.ceil(totalElements / itemsPerPage); // totalElements 사용
  const currentPartners = partners; // partners 상태가 이미 현재 페이지 데이터

  // 모바일 더보기 로직
  const mobilePartners = partners; // partners 상태가 이미 현재 페이지 데이터
  const hasMore = (currentPage * itemsPerPage) < totalElements; // totalElements 사용

  // 더보기 핸들러 (모바일)
  const handleLoadMore = () => {
    if (hasMore) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentPage(prev => prev + 1); // 다음 페이지 로드
        setTimeout(() => setIsTransitioning(false), 30);
      }, 120);
    }
  };

  // 페이지 변경 핸들러
  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => setIsTransitioning(false), 30);
    }, 120);
  };

  // 필터나 검색 변경 시 첫 페이지로 & 모바일 visible count 초기화
  React.useEffect(() => {
    setCurrentPage(1);
    // 모바일 visibleCount는 더보기 버튼으로 제어되므로 여기서는 초기화하지 않음
  }, [searchQuery, selectedRegion, selectedSubRegion, selectedService, sortBy]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header + 검색/필터 섹션 전체를 sticky로 */}
      <div className="sticky top-0 z-20 bg-background">
        {/* Header */}
        <PartnerListHeader />

        {/* 검색바 + 필터 섹션 */}
        <div className="bg-background border-b border-border/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            {/* 검색바 */}
            <SearchBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            {/* 필터 및 정렬 */}
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between min-h-[44px]">
              {/* 좌측: 필터 버튼들 */}
              <div className="flex flex-wrap gap-2 items-center min-h-[44px]">
                {/* 지역 필터 */}
                <div className="relative">
                  <SSoKButton
                    variant={selectedRegion !== '전체' || selectedSubRegion !== '전체' ? 'primary' : 'ghost'}
                    onClick={() => setShowRegionFilter(!showRegionFilter)}
                    className="text-sm"
                  >
                    <MapPin className="w-4 h-4 mr-1.5" />
                    {selectedRegion === '전체' ? '지역' : `${selectedRegion} ${selectedSubRegion !== '전체' ? selectedSubRegion : ''}`}
                    <ChevronDown className="w-4 h-4 ml-1.5" />
                  </SSoKButton>
                  
                  {showRegionFilter && (
                    <>
                      <div 
                        className="fixed inset-0 z-10 bg-black/30" 
                        onClick={() => setShowRegionFilter(false)}
                      />
                      
                      {/* 모바일: 바텀시트, 데스크톱: 드롭다운 */}
                      <div className="fixed sm:absolute bottom-0 sm:bottom-auto sm:top-full left-0 right-0 sm:right-auto sm:mt-2 bg-card border-t sm:border border-border/30 rounded-t-2xl sm:rounded-xl shadow-2xl sm:shadow-lg w-full sm:w-[480px] h-[60vh] sm:h-[400px] z-20 animate-in slide-in-from-bottom sm:slide-in-from-top-2 fade-in duration-300 sm:duration-200 flex flex-col">
                        {/* 모바일 전용: 드래그 핸들 */}
                        <div className="sm:hidden flex justify-center pt-2 pb-1 flex-shrink-0">
                          <div className="w-10 h-1 bg-border/50 rounded-full" />
                        </div>

                        {/* 헤더: 검색 입력창 */}
                        <div className="p-4 sm:p-4 border-b border-border/30 flex-shrink-0">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-foreground">지역</h3>
                            <button 
                              onClick={() => setShowRegionFilter(false)}
                              className="sm:hidden w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors"
                            >
                              <X className="w-5 h-5 text-muted" />
                            </button>
                          </div>
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted" />
                            <input
                              type="text"
                              placeholder="지역 검색"
                              value={regionSearchQuery}
                              onChange={(e) => setRegionSearchQuery(e.target.value)}
                              className="w-full pl-10 pr-4 py-2.5 bg-background border border-border/30 rounded-xl text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-sm"
                            />
                          </div>
                        </div>

                        {/* 바디: 시/도 목록 + 하위 지역 (고정 높이) */}
                        <div className="flex flex-1 overflow-hidden min-h-0">
                          {/* 왼쪽: 시/도 목록 */}
                          <div className="w-2/5 sm:w-1/2 border-r border-border/30 overflow-y-auto">
                            <button
                              onClick={() => {
                                setTempSelectedRegion('전체');
                                setTempSelectedSubRegion('전체');
                              }}
                              className={`w-full text-left px-3 sm:px-4 py-2.5 sm:py-3 hover:bg-accent transition-colors flex items-center gap-2 ${
                                tempSelectedRegion === '전체' ? 'bg-accent' : ''
                              }`}
                            >
                              <span className="text-lg sm:text-xl">🌏</span>
                              <span className="text-foreground text-sm sm:text-base">전체</span>
                            </button>
                            {filteredRegionData.map(([province, data]) => (
                              <button
                                key={province}
                                onClick={() => {
                                  setTempSelectedRegion(province);
                                  setTempSelectedSubRegion('전체');
                                }}
                                className={`w-full text-left px-3 sm:px-4 py-2.5 sm:py-3 hover:bg-accent transition-colors flex items-center gap-2 ${
                                  tempSelectedRegion === province ? 'bg-accent' : ''
                                }`}
                              >
                                <span className="text-lg sm:text-xl">{data.emoji}</span>
                                <span className="text-foreground text-sm sm:text-base">{province}</span>
                              </button>
                            ))}
                          </div>

                          {/* 오른쪽: 하위 지역 */}
                          <div className="w-3/5 sm:w-1/2 p-3 overflow-y-auto">
                            {tempSelectedRegion === '전체' ? (
                              <div className="text-center text-muted py-8 text-sm">
                                시/도를 선택해주세요
                              </div>
                            ) : (
                              <div className="space-y-1.5">
                                <button
                                  onClick={() => setTempSelectedSubRegion('전체')}
                                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                                    tempSelectedSubRegion === '전체'
                                      ? 'bg-primary text-white'
                                      : 'bg-accent text-foreground hover:bg-accent/80'
                                  }`}
                                >
                                  전체
                                </button>
                                {REGION_DATA[tempSelectedRegion as keyof typeof REGION_DATA]?.subRegions
                                  .filter(sub => 
                                    regionSearchQuery === '' || 
                                    sub.toLowerCase().includes(regionSearchQuery.toLowerCase())
                                  )
                                  .map((subRegion) => (
                                    <button
                                      key={subRegion}
                                      onClick={() => setTempSelectedSubRegion(subRegion)}
                                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                                        tempSelectedSubRegion === subRegion
                                          ? 'bg-primary text-white'
                                          : 'bg-accent text-foreground hover:bg-accent/80'
                                      }`}
                                    >
                                      {subRegion}
                                    </button>
                                  ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* 하단: 버튼들 */}
                        <div className="p-4 sm:p-3 border-t border-border/30 flex justify-between gap-3 flex-shrink-0 bg-card">
                          <SSoKButton
                            variant="ghost"
                            onClick={handleResetRegionFilter}
                            className="text-sm text-muted flex-1"
                          >
                            초기화
                          </SSoKButton>
                          <SSoKButton
                            variant="primary"
                            onClick={handleApplyRegionFilter}
                            className="text-sm flex-1"
                          >
                            적용
                          </SSoKButton>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* 서비스 종류 필터 */}
                <div className="relative">
                  <SSoKButton
                    variant={selectedService !== '전체' ? 'primary' : 'ghost'}
                    onClick={() => setShowServiceFilter(!showServiceFilter)}
                    className="text-sm"
                  >
                    <Package className="w-4 h-4 mr-1.5" />
                    {selectedService}
                    <ChevronDown className="w-4 h-4 ml-1.5" />
                  </SSoKButton>
                  
                  {showServiceFilter && (
                    <>
                      <div 
                        className="fixed inset-0 z-10 bg-black/30" 
                        onClick={() => setShowServiceFilter(false)}
                      />
                      
                      {/* 모바일: 바텀시트, 데스크톱: 드롭다운 */}
                      <div className="fixed sm:absolute bottom-0 sm:bottom-auto sm:top-full left-0 right-0 sm:right-auto sm:mt-2 bg-card border-t sm:border border-border/30 rounded-t-2xl sm:rounded-xl shadow-2xl sm:shadow-lg w-full sm:w-[360px] max-h-[60vh] sm:max-h-[400px] z-20 animate-in slide-in-from-bottom sm:slide-in-from-top-2 fade-in duration-300 sm:duration-200 flex flex-col">
                        {/* 모바일 전용: 드래그 핸들 */}
                        <div className="sm:hidden flex justify-center pt-2 pb-1 flex-shrink-0">
                          <div className="w-10 h-1 bg-border/50 rounded-full" />
                        </div>

                        {/* 헤더 */}
                        <div className="p-4 sm:p-4 border-b border-border/30 flex-shrink-0">
                          <div className="flex items-center justify-between">
                            <h3 className="text-foreground">이사 종류</h3>
                            <button 
                              onClick={() => setShowServiceFilter(false)}
                              className="sm:hidden w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors"
                            >
                              <X className="w-5 h-5 text-muted" />
                            </button>
                          </div>
                        </div>

                        {/* 바디: 서비스 목록 */}
                        <div className="flex-1 overflow-y-auto p-3">
                          <div className="space-y-2">
                            {SERVICE_TYPES.map((service) => (
                              <button
                                key={service}
                                onClick={() => {
                                  setSelectedService(service);
                                  setShowServiceFilter(false);
                                }}
                                className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-200 flex items-center gap-3 ${
                                  selectedService === service
                                    ? 'bg-primary text-white shadow-md'
                                    : 'bg-accent text-foreground hover:bg-accent/80'
                                }`}
                              >
                                <span className="text-2xl">{SERVICE_DATA[service as keyof typeof SERVICE_DATA].emoji}</span>
                                <div className="flex-1">
                                  <div className="text-sm">{service}</div>
                                  <div className={`text-xs mt-0.5 ${
                                    selectedService === service ? 'text-white/80' : 'text-muted'
                                  }`}>
                                    {SERVICE_DATA[service as keyof typeof SERVICE_DATA].description}
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* 활성 필터 초기화 */}
                {(selectedRegion !== '전체' || selectedSubRegion !== '전체' || selectedService !== '전체' || searchQuery) && (
                  <SSoKButton
                    variant="ghost"
                    onClick={handleFilterReset}
                    className="text-sm text-muted"
                  >
                    <X className="w-4 h-4 mr-1" />
                    필터 초기화
                  </SSoKButton>
                )}

                <span className="text-muted text-sm">
                  총 <span className="text-primary">{totalElements}</span>개의 업체
                </span>
              </div>

              {/* 우측: 정렬 */}
              <div className="flex flex-wrap gap-2">
                <SSoKButton
                  variant={sortBy === 'recommended' ? 'primary' : 'ghost'}
                  onClick={() => handleSortChange('recommended')}
                  className="text-sm"
                >
                  <TrendingUp className="w-4 h-4 mr-1.5" />
                  추천순
                </SSoKButton>
                <SSoKButton
                  variant={sortBy === 'rating' ? 'primary' : 'ghost'}
                  onClick={() => handleSortChange('rating')}
                  className="text-sm"
                >
                  <Star className="w-4 h-4 mr-1.5" />
                  평점순
                </SSoKButton>
                <SSoKButton
                  variant={sortBy === 'reviews' ? 'primary' : 'ghost'}
                  onClick={() => handleSortChange('reviews')}
                  className="text-sm"
                >
                  <Award className="w-4 h-4 mr-1.5" />
                  리뷰순
                </SSoKButton>
                <SSoKButton
                  variant={sortBy === 'latest' ? 'primary' : 'ghost'}
                  onClick={() => handleSortChange('latest')}
                  className="text-sm"
                >
                  <Flame className="w-4 h-4 mr-1.5" />
                  최신순
                </SSoKButton>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* 파트너 카드 리스트 */}
        <div 
          className={`grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 transition-opacity duration-100 ${
            isTransitioning ? 'opacity-0' : 'opacity-100'
          }`}
          style={{ transitionTimingFunction: 'ease-in-out' }}
        >
          {/* 모바일: mobilePartners, 데스크톱: currentPartners */}
          {(isMobile ? mobilePartners : currentPartners).map((partner) => (
            <div
              key={partner.id}
              className="group cursor-pointer hover:scale-[1.02] lg:hover:scale-105 transition-all duration-300"
              onClick={() => router.push(`/partner_detail/${partner.id}`)}
            >
              <SSoKCard className="h-full hover:shadow-xl hover:ring-2 hover:ring-primary/20 transition-all duration-300">
                {/* 모바일: 가로형 레이아웃, 데스크톱: 세로형 레이아웃 */}
                <div className="flex lg:flex-col gap-3 lg:gap-0">
                  {/* 업체 로고/이미지 */}
                  <div className="w-24 h-24 lg:w-full lg:h-36 rounded-xl bg-accent flex items-center justify-center text-4xl lg:text-4xl flex-shrink-0 lg:mb-3 transition-transform duration-300 overflow-hidden">
                    {partner.logo}
                  </div>
                  
                  {/* 업체 정보 */}
                  <div className="flex-1 lg:flex-none">
                    {/* 업체명 + 인증배지 */}
                    <div className="flex items-center gap-1.5 mb-1.5 lg:mb-2">
                      <h3 className="text-foreground truncate">{partner.name}</h3>
                      {partner.isCertified && (
                        <SSoKBadge variant="primary" className="text-xs flex-shrink-0">
                          <Shield className="w-2.5 h-2.5" />
                        </SSoKBadge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1.5 mb-1.5 lg:mb-2">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 flex-shrink-0" />
                      <span className="text-foreground text-sm">{partner.rating}</span>
                      <span className="text-muted text-xs">({partner.reviewCount})</span>
                    </div>

                    {/* 태그/배지 */}
                    <div className="flex flex-wrap gap-1 mb-1.5 lg:mb-2">
                      {partner.isHot && (
                        <SSoKBadge variant="warning" className="text-xs">
                          <Flame className="w-2.5 h-2.5 mr-0.5" />
                          HOT
                        </SSoKBadge>
                      )}
                      {topPartnerIds.has(partner.id) && (
                        <SSoKBadge variant="info" className="text-xs">
                          <Trophy className="w-2.5 h-2.5 mr-0.5" />
                          TOP
                        </SSoKBadge>
                      )}
                    </div>

                    {/* 한줄 소개 */}
                    <p className="text-muted text-xs mb-2 lg:mb-3 line-clamp-2">
                      {partner.description}
                    </p>

                    {/* 활동 지 */}
                    <div className="lg:pt-2 lg:border-t lg:border-border/30">
                      <div className="flex items-start gap-1">
                        <MapPin className="w-3 h-3 text-muted flex-shrink-0 mt-0.5" />
                        <p className="text-foreground text-xs line-clamp-1">
                          {partner.region[0]}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </SSoKCard>
            </div>
          ))}
        </div>

        {/* 모바일: 더보기 버튼 */}
        {hasMore && (
          <div className="lg:hidden flex justify-center mt-6">
            <button
              onClick={handleLoadMore}
              className="text-muted text-sm hover:text-foreground transition-colors"
            >
              더보기 ({partners.length} / {totalElements})
            </button>
          </div>
        )}

        {/* 데스크톱: 페이지네이션 */}
        {totalPages > 1 && (
          <div className="hidden lg:flex items-center justify-center gap-2 mt-8">
            {/* 이전 버튼 */}
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                currentPage === 1
                  ? 'bg-accent text-muted cursor-not-allowed'
                  : 'bg-card border border-border/30 text-foreground hover:bg-accent hover:border-primary/30 hover:scale-105'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* 페이지 번호 버튼들 */}
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                // 페이지가 많을 때 일부만 표시
                const showPage = 
                  page === 1 || 
                  page === totalPages || 
                  (page >= currentPage - 1 && page <= currentPage + 1);
                
                const showDots = 
                  (page === currentPage - 2 && currentPage > 3) ||
                  (page === currentPage + 2 && currentPage < totalPages - 2);

                if (showDots) {
                  return (
                    <span key={page} className="px-2 text-muted">
                      ⋯
                    </span>
                  );
                }

                if (!showPage) return null;

                return (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`min-w-[40px] h-10 px-3 rounded-xl transition-all duration-200 ${
                      currentPage === page
                        ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-105'
                        : 'bg-card border border-border/30 text-foreground hover:bg-accent hover:border-primary/30 hover:scale-105'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>

            {/* 다음 버튼 */}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                currentPage === totalPages
                  ? 'bg-accent text-muted cursor-not-allowed'
                  : 'bg-card border border-border/30 text-foreground hover:bg-accent hover:border-primary/30 hover:scale-105'
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* 검색 결과 없음 */}
        {totalElements === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-xl bg-accent flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-muted" />
            </div>
            <h3 className="text-foreground mb-2">검색 결과가 없습니다</h3>
            <p className="text-muted mb-4">다른 검색어나 필터를 시도해보세요</p>
            <SSoKButton
              variant="ghost"
              onClick={() => {
                setSearchQuery('');
                setSelectedRegion('전체');
                setSelectedService('전체');
              }}
            >
              필터 초기화
            </SSoKButton>
          </div>
        )}
      </main>
    </div>
  );
}
