'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  ChevronLeft, 
  Sparkles, 
  ChevronRight,
  MapPin,
  Package,
  Globe,
  Building2,
  Mountain,
  Waves,
  Search,
  X
} from 'lucide-react';
import { ReviewCardNew } from './components/ReviewCardNew';
import { ReviewFilterBar } from './components/ReviewFilterBar';
import { ReviewFormModal } from './components/ReviewFormModal';
import { getAllReviews, toggleHelpfulStatus, createReview, getTopKeywords, KeywordStat } from '@/app/api/reviewService';
import { ReviewResponse, ReviewSaveRequest } from '@/types';

type SortType = 'recommend' | 'rating' | 'recent';

export default function ReviewPage() {
  // State
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [topKeywords, setTopKeywords] = useState<KeywordStat[]>([]);

  const [selectedSort, setSelectedSort] = useState<SortType>('recent');
  const [selectedKeyword, setSelectedKeyword] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedServiceType, setSelectedServiceType] = useState<string | null>(null);
  const [selectedPartnerName, setSelectedPartnerName] = useState<string | null>(null);


  const [currentPage, setCurrentPage] = useState(1);
  const [visibleCount, setVisibleCount] = useState(5);
  const [isMobile, setIsMobile] = useState(false);

  const [isRegionModalOpen, setIsRegionModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<ReviewResponse | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const [helpfulClickedSet, setHelpfulClickedSet] = useState<Set<string>>(new Set());
  
  // Filter Modal State
  const [tempSelectedCity, setTempSelectedCity] = useState<string>('전체');
  const [tempSelectedDistrict, setTempSelectedDistrict] = useState<string | null>(null);
  const [regionSearchQuery, setRegionSearchQuery] = useState('');

  // Data for filters
  const regionData: Record<string, string[]> = {
    '전체': [],
    '서울': ['전체', '강남구', '강동구', '강북구', '강서구', '관악구', '광진구', '구로구', '금천구', '노원구', '도봉구', '동대문구', '동작구', '마포구', '서대문구', '서초구', '성동구', '성북구', '송파구', '양천구', '영등포구', '용산구', '은평구', '종로구', '중구', '중랑구'],
    '경기': ['전체', '수원시', '성남시', '고양시', '용인시', '부천시', '안산시', '안양시', '남양주시', '화성시', '평택시', '의정부시', '시흥시', '파주시', '광명시', '김포시', '군포시', '이천시', '양주시', '오산시', '구리시', '안성시', '포천시', '의왕시', '하남시', '여주시', '동두천시', '과천시', '가평군', '양평군', '연천군'],
    '인천': ['전체', '중구', '동구', '미추홀구', '연수구', '남동구', '부평구', '계양구', '서구', '강화군', '옹진군'],
    '부산': ['전체', '중구', '서구', '동구', '영도구', '부산진구', '동래구', '남구', '북구', '해운대구', '사하구', '금정구', '강서구', '연제구', '수영구', '사상구', '기장군'],
    '대구': ['전체', '중구', '동구', '서구', '남구', '북구', '수성구', '달서구', '달성군'],
    '광주': ['전체', '동구', '서구', '남구', '북구', '광산구'],
    '대전': ['전체', '동구', '중구', '서구', '유성구', '대덕구'],
    '울산': ['전체', '중구', '남구', '동구', '북구', '울주군'],
    '세종': ['전체'],
    '강원': ['전체', '춘천시', '원주시', '강릉시', '동해시', '태백시', '속초시', '삼척시', '홍천군', '횡성군', '영월군', '평창군', '정선군', '철원군', '화천군', '양구군', '인제군', '고성군', '양양군'],
    '충북': ['전체', '청주시', '충주시', '제천시', '보은군', '옥천군', '영동군', '증평군', '진천군', '괴산군', '음성군', '단양군'],
    '충남': ['전체', '천안시', '공주시', '보령시', '아산시', '서산시', '논산시', '계룡시', '당진시', '금산군', '부여군', '서천군', '청양군', '홍성군', '예산군', '태안군'],
    '전북': ['전체', '전주시', '군산시', '익산시', '정읍시', '남원시', '김제시', '완주군', '진안군', '무주군', '장수군', '임실군', '순창군', '고창군', '부안군'],
    '전남': ['전체', '목포시', '여수시', '순천시', '나주시', '광양시', '담양군', '곡성군', '구례군', '고흥군', '보성군', '화순군', '장흥군', '강진군', '해남군', '영암군', '무안군', '함평군', '영광군', '장성군', '완도군', '진도군', '신안군'],
    '경북': ['전체', '포항시', '경주시', '김천시', '안동시', '구미시', '영주시', '영천시', '상주시', '문경시', '경산시', '군위군', '의성군', '청송군', '영양군', '영덕군', '청도군', '고령군', '성주군', '칠곡군', '예천군', '봉화군', '울진군', '울릉군'],
    '경남': ['전체', '창원시', '진주시', '통영시', '사천시', '김해시', '밀양시', '거제시', '양산시', '의령군', '함안군', '창녕군', '고성군', '남해군', '하동군', '산청군', '함양군', '거창군', '합천군'],
    '제주': ['전체', '제주시', '서귀포시']
  };

  const serviceTypeDetails: Record<string, { icon: React.ReactNode; description: string }> = {
    '포장이사': { icon: <Package className="w-6 h-6" />, description: '짐 포장부터 정리까지 전문가가' },
    '일반이사': { icon: <Package className="w-6 h-6" />, description: '기본 이사 서비스' },
    '원룸이사': { icon: <Building2 className="w-6 h-6" />, description: '원룸, 오피스텔 이사' },
    '사무실이사': { icon: <Building2 className="w-6 h-6" />, description: '사무실, 상업 공간 이사' },
    '보관이사': { icon: <Package className="w-6 h-6" />, description: '보관 서비스 포함' }
  };

  // 화면 크기 감지
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 리뷰 데이터 로드
  useEffect(() => {
    loadReviews();
    loadKeywords();
  }, []);

  const loadReviews = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getAllReviews();
      setReviews(data);
    } catch (err) {
      setError((err as Error).message);
      console.error('리뷰 로딩 실패:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadKeywords = async () => {
    try {
      const data = await getTopKeywords(6);
      setTopKeywords(data);
    } catch (err) {
      console.error('키워드 통계 로딩 실패:', err);
      // 키워드는 실패해도 페이지는 동작하도록 에러 무시
    }
  };

  const itemsPerPage = 6;

  // 필터링된 리뷰
  const filteredReviews = useMemo(() => reviews.filter((review) => {
    if (selectedKeyword && (!review.keywords || !review.keywords.includes(selectedKeyword))) {
      return false;
    }
    if (selectedRegion && review.region && !review.region.startsWith(selectedRegion)) {
        return false;
    }
    if (selectedServiceType && review.serviceType !== selectedServiceType) {
      return false;
    }
    if (selectedPartnerName && review.partnerName !== selectedPartnerName) {
      return false;
    }
    return true;
  }), [reviews, selectedKeyword, selectedRegion, selectedServiceType, selectedPartnerName]);

  // 정렬된 리뷰
  const sortedReviews = useMemo(() => [...filteredReviews].sort((a, b) => {
    if (selectedSort === 'recommend') {
      return (b.helpfulCount || 0) - (a.helpfulCount || 0);
    } else if (selectedSort === 'rating') {
      return b.rating - a.rating;
    } else if (selectedSort === 'recent') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    return 0;
  }), [filteredReviews, selectedSort]);

  const totalPages = Math.ceil(sortedReviews.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  const visibleReviews = isMobile
    ? sortedReviews.slice(0, visibleCount)
    : sortedReviews.slice(startIndex, endIndex);

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 5);
  };

  const hasMore = visibleCount < sortedReviews.length;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearFilters = () => {
    setSelectedKeyword(null);
    setSelectedRegion(null);
    setSelectedServiceType(null);
    setSelectedPartnerName(null);
    setCurrentPage(1);
    setVisibleCount(5);
  };

  const handleKeywordClick = (keyword: string) => {
    setSelectedKeyword(keyword);
    setCurrentPage(1);
    setVisibleCount(5);
  };

  const handlePartnerNameClick = (partnerName: string) => {
    setSelectedPartnerName(partnerName);
    setCurrentPage(1);
    setVisibleCount(5);
  };

  const handleServiceTypeClick = (serviceType: string) => {
    setSelectedServiceType(serviceType);
    setCurrentPage(1);
    setVisibleCount(5);
  };

  const handleRegionClick = (region: string) => {
    setSelectedRegion(region);
    setCurrentPage(1);
    setVisibleCount(5);
  };

  const isAllFilterActive = !selectedKeyword && !selectedRegion && !selectedServiceType && !selectedPartnerName;

  const handleHelpfulClick = async (reviewId: string) => {
    try {
      const response = await toggleHelpfulStatus(reviewId);

      setHelpfulClickedSet((prev) => {
        const newSet = new Set(prev);
        if (response.isHelpfulClicked) {
          newSet.add(reviewId);
        } else {
          newSet.delete(reviewId);
        }
        return newSet;
      });

      setReviews((prevReviews) =>
        prevReviews.map((review) =>
          review.reviewId === reviewId
            ? {
                ...review,
                helpfulCount: response.helpfulCount,
              }
            : review
        )
      );
    } catch (error) {
      console.error("도움돼요 상태 업데이트 실패:", error);
      // Optionally, show an error message to the user
    }
  };

  const handleReviewSubmit = async (reviewData: ReviewSaveRequest) => {
    try {
      const newReview = await createReview(reviewData);
      setReviews(prevReviews => [newReview, ...prevReviews]);
      setIsReviewModalOpen(false);
    } catch (error) {
      console.error("리뷰 작성 실패:", error);
      alert(`리뷰 작성에 실패했습니다: ${(error as Error).message}`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* AppBar */}
      <header className="sticky top-0 z-20 bg-card shadow-sm border-b border-border/30">
        <div className="max-w-7xl mx-auto px-4 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <button
                onClick={() => window.history.back()}
                className="w-10 h-10 rounded-xl hover:bg-accent flex items-center justify-center transition-colors flex-shrink-0"
              >
                <ChevronLeft className="w-6 h-6 text-foreground" />
              </button>
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-foreground truncate">이용 후기</h2>
                <span className="text-muted whitespace-nowrap flex-shrink-0">
                  | {reviews.length.toLocaleString()}개
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsReviewModalOpen(true)}
              className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition-colors flex-shrink-0"
            >
              리뷰 작성
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* 인기 키워드 TOP 6 */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-primary" />
            <h3 className="text-foreground">인기 키워드 TOP 6</h3>
          </div>
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
            {topKeywords.map((item, idx) => (
              <button
                key={item.keyword}
                onClick={() => {
                  setSelectedKeyword(selectedKeyword === item.keyword ? null : item.keyword);
                  setCurrentPage(1);
                  setVisibleCount(5);
                }}
                className={`group px-3 sm:px-4 py-2 sm:py-2.5 border rounded-xl text-xs sm:text-sm transition-all duration-200 cursor-pointer flex items-center gap-1.5 sm:gap-2 flex-shrink-0 hover:scale-105 shadow-sm ${
                  selectedKeyword === item.keyword
                    ? 'bg-primary text-white border-primary'
                    : 'bg-card border-border/30 text-foreground hover:bg-primary hover:border-primary hover:text-white'
                }`}
              >
                <span className={selectedKeyword === item.keyword ? 'text-white' : 'text-primary group-hover:text-white'}>#{idx + 1}</span>
                <span>{item.keyword}</span>
                <span className="text-xs opacity-70">{item.count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 필터 & 정렬 바 */}
        <ReviewFilterBar
          selectedSort={selectedSort}
          setSelectedSort={setSelectedSort}
          selectedRegion={selectedRegion}
          selectedServiceType={selectedServiceType}
          isAllFilterActive={isAllFilterActive}
          handleClearFilters={handleClearFilters}
          setIsRegionModalOpen={setIsRegionModalOpen}
          setIsServiceModalOpen={setIsServiceModalOpen}
          isRegionModalOpen={isRegionModalOpen}
          isServiceModalOpen={isServiceModalOpen}
          isMobile={isMobile}
        />

        {/* 활성 필터 표시 */}
        {!isAllFilterActive && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {selectedKeyword && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs">
                <span>키워드: {selectedKeyword}</span>
                <button onClick={() => setSelectedKeyword(null)} className="w-4 h-4 rounded-full hover:bg-primary/20 flex items-center justify-center">
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            {selectedRegion && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs">
                <span>지역: {selectedRegion}</span>
                <button onClick={() => setSelectedRegion(null)} className="w-4 h-4 rounded-full hover:bg-primary/20 flex items-center justify-center">
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            {selectedServiceType && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs">
                <span>이사종류: {selectedServiceType}</span>
                <button onClick={() => setSelectedServiceType(null)} className="w-4 h-4 rounded-full hover:bg-primary/20 flex items-center justify-center">
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            {selectedPartnerName && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs">
                <span>업체명: {selectedPartnerName}</span>
                <button onClick={() => setSelectedPartnerName(null)} className="w-4 h-4 rounded-full hover:bg-primary/20 flex items-center justify-center">
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* 로딩 상태 */}
        {isLoading && (
          <div className="py-12 text-center">
            <p className="text-muted">리뷰를 불러오는 중...</p>
          </div>
        )}

        {/* 에러 상태 */}
        {error && (
          <div className="rounded-lg bg-red-50 p-6 dark:bg-red-900/20">
            <p className="text-red-600 dark:text-red-400">오류: {error}</p>
            <button
              onClick={loadReviews}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-white hover:opacity-80"
            >
              다시 시도
            </button>
          </div>
        )}

        {/* 리뷰 카드 피드 */}
        {!isLoading && !error && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleReviews.map((review, idx) => (
                <ReviewCardNew
                  key={review.reviewId}
                  review={review}
                  onClick={() => setSelectedReview(review)}
                  animationDelay={idx * 0.05}
                  isHelpfulClicked={helpfulClickedSet.has(review.reviewId)}
                  onHelpfulClick={() => handleHelpfulClick(review.reviewId)}
                  onKeywordClick={handleKeywordClick}
                  onPartnerNameClick={handlePartnerNameClick}
                  onServiceTypeClick={handleServiceTypeClick}
                  onRegionClick={handleRegionClick}
                />
              ))}
            </div>

            {/* 리뷰 없음 */}
            {visibleReviews.length === 0 && (
              <div className="py-12 text-center">
                <p className="text-muted">필터 조건에 맞는 리뷰가 없습니다.</p>
              </div>
            )}

            {/* 페이지네이션 (데스크톱) */}
            {!isMobile && totalPages > 1 && (() => {
              const currentGroup = Math.ceil(currentPage / 3);
              const startPage = (currentGroup - 1) * 3 + 1;
              const endPage = Math.min(startPage + 2, totalPages);
              const pages = [];

              for (let i = startPage; i <= endPage; i++) {
                pages.push(i);
              }

              return (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                      currentPage === 1
                        ? 'bg-accent text-muted cursor-not-allowed'
                        : 'bg-card border border-border/30 text-foreground hover:bg-[#6366F1] hover:text-white hover:border-[#6366F1] hover:scale-105'
                    }`}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <div className="flex items-center gap-2">
                    {pages.map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all text-sm ${
                          currentPage === page
                            ? 'bg-[#6366F1] text-white scale-105 shadow-md border border-[#6366F1]'
                            : 'bg-card border border-border/30 text-foreground hover:bg-[#6366F1] hover:text-white hover:border-[#6366F1] hover:scale-105'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all rotate-180 ${
                      currentPage === totalPages
                        ? 'bg-accent text-muted cursor-not-allowed'
                        : 'bg-card border border-border/30 text-foreground hover:bg-[#6366F1] hover:text-white hover:border-[#6366F1] hover:scale-105'
                    }`}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                </div>
              );
            })()}

            {/* 모바일: 더보기 버튼 */}
            {isMobile && hasMore && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={handleLoadMore}
                  className="px-8 py-3 rounded-xl bg-card border border-border/30 text-foreground hover:bg-[#6366F1] hover:text-white hover:border-[#6366F1] transition-all hover:scale-105 shadow-sm"
                >
                  더보기 ({visibleCount} / {filteredReviews.length})
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <ReviewFormModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmit={handleReviewSubmit}
      />

      {/* 지역 필터 드롭다운 */}
      {isRegionModalOpen && (
        <>
          <div 
            className="fixed inset-0 bg-foreground/40 z-40" 
            onClick={() => setIsRegionModalOpen(false)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <div 
              className="w-full max-w-md bg-card rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[500px] pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-border/30 flex items-center justify-between">
                <h4 className="text-foreground">지역</h4>
                <button onClick={() => setIsRegionModalOpen(false)} className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors">
                  <X className="w-5 h-5 text-muted" />
                </button>
              </div>
              <div className="px-5 py-3 border-b border-border/30">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                  <input
                    type="text"
                    placeholder="지역 검색"
                    value={regionSearchQuery}
                    onChange={(e) => setRegionSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-accent border border-border/30 rounded-lg text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-hidden flex">
                <div className="w-1/3 border-r border-border/30 overflow-y-auto">
                  {Object.keys(regionData).map((city) => {
                    let icon = <MapPin className="w-4 h-4" />;
                    if (city === '전체') icon = <Globe className="w-4 h-4" />;
                    else if (city === '서울') icon = <Building2 className="w-4 h-4" />;
                    else if (city === '경기') icon = <Mountain className="w-4 h-4" />;
                    else if (city === '인천') icon = <Waves className="w-4 h-4" />;
                    
                    return (
                      <button
                        key={city}
                        onClick={() => setTempSelectedCity(city)}
                        className={`w-full px-3 py-2.5 text-left transition-colors flex items-center gap-2 ${
                          tempSelectedCity === city ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-accent'
                        }`}
                      >
                        {icon}
                        <span className="text-xs">{city}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex-1 overflow-y-auto">
                  {regionData[tempSelectedCity].length === 0 ? (
                    <div className="p-4 text-center text-muted text-xs">
                      전체 지역이 선택됩니다
                    </div>
                  ) : (
                    regionData[tempSelectedCity].map((district) => (
                      <button
                        key={district}
                        onClick={() => setTempSelectedDistrict(district)}
                        className={`w-full px-4 py-2.5 text-left text-xs transition-colors ${
                          tempSelectedDistrict === district ? 'bg-primary text-white' : 'text-foreground hover:bg-accent'
                        }`}
                      >
                        {district}
                      </button>
                    ))
                  )}
                </div>
              </div>
              <div className="px-5 py-4 border-t border-border/30 flex gap-2">
                <button
                  onClick={() => {
                    setTempSelectedCity('전체');
                    setTempSelectedDistrict(null);
                    setSelectedRegion(null);
                    setIsRegionModalOpen(false);
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-border/30 text-sm text-foreground hover:bg-accent transition-colors"
                >
                  초기화
                </button>
                <button
                  onClick={() => {
                    if (tempSelectedCity === '전체') {
                      setSelectedRegion(null);
                    } else {
                      const region = tempSelectedDistrict && tempSelectedDistrict !== '전체' 
                        ? `${tempSelectedCity} ${tempSelectedDistrict}`
                        : tempSelectedCity;
                      setSelectedRegion(region);
                    }
                    setIsRegionModalOpen(false);
                    setCurrentPage(1);
                    setVisibleCount(5);
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors text-sm"
                >
                  적용
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 이사종류 필터 드롭다운 */}
      {isServiceModalOpen && (
        <>
          <div 
            className="fixed inset-0 bg-foreground/40 z-40" 
            onClick={() => setIsServiceModalOpen(false)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <div 
              className="w-full max-w-sm bg-card rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[500px] pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-border/30 flex items-center justify-between">
                <h4 className="text-foreground">이사 종류</h4>
                <button onClick={() => setIsServiceModalOpen(false)} className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors">
                  <X className="w-5 h-5 text-muted" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <button
                  onClick={() => {
                    setSelectedServiceType(null);
                    setIsServiceModalOpen(false);
                    setCurrentPage(1);
                    setVisibleCount(5);
                  }}
                  className={`w-full mb-3 p-4 rounded-xl border transition-all flex items-center gap-3 ${
                    selectedServiceType === null
                      ? 'bg-primary text-white border-primary'
                      : 'bg-card border-border/30 hover:bg-accent'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    selectedServiceType === null ? 'bg-white/20' : 'bg-primary/10'
                  }`}>
                    <Globe className={`w-5 h-5 ${selectedServiceType === null ? 'text-white' : 'text-primary'}`} />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-sm mb-0.5">전체</div>
                    <div className={`text-xs ${selectedServiceType === null ? 'text-white/80' : 'text-muted'}`}>
                      모든 이사 서비스
                    </div>
                  </div>
                </button>
                {Object.entries(serviceTypeDetails).map(([type, details]) => (
                  <button
                    key={type}
                    onClick={() => {
                      setSelectedServiceType(type);
                      setIsServiceModalOpen(false);
                      setCurrentPage(1);
                      setVisibleCount(5);
                    }}
                    className={`w-full mb-3 p-4 rounded-xl border transition-all flex items-center gap-3 ${
                      selectedServiceType === type
                        ? 'bg-primary text-white border-primary'
                        : 'bg-card border-border/30 hover:bg-accent'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      selectedServiceType === type ? 'bg-white/20' : 'bg-primary/10'
                    }`}>
                      <div className={selectedServiceType === type ? 'text-white' : 'text-primary'}>
                        {details.icon}
                      </div>
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-sm mb-0.5">{type}</div>
                      <div className={`text-xs ${selectedServiceType === type ? 'text-white/80' : 'text-muted'}`}>
                        {details.description}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* CSS 애니메이션 */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
