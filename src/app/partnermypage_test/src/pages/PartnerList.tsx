import React, { useState, useEffect } from 'react';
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
import { SSoKCard } from '../components/SSoKCard';
import { SSoKButton } from '../components/SSoKButton';
import { SSoKBadge } from '../components/SSoKBadge';

// Mock Data
const PARTNERS = [
  {
    id: 'P001',
    name: '안심이사',
    logo: '🏢',
    rating: 4.9,
    reviewCount: 342,
    tags: ['SSoK인증', 'HOT', '지역TOP', '보험가입', '우수업체'],
    description: '20년 경력의 전문 이사팀, 안전하고 빠른 이사 서비스',
    services: ['포장이사', '일반이사', '원룸이사'],
    region: ['서울 강남구', '서울 서초구', '서울 송파구'],
    isNew: false,
    isCertified: true,
    isHot: true,
    isTopRated: true,
    image: null,
  },
  {
    id: 'P002',
    name: '스피드무빙',
    logo: '🚚',
    rating: 4.7,
    reviewCount: 218,
    tags: ['보험가입', '우수업체'],
    description: '빠르고 정확한 이사, 고객 만족도 1위',
    services: ['포장이사', '일반이사', '사무실이사'],
    region: ['서울 전지역', '경기 성남시'],
    isNew: false,
    isCertified: false,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P003',
    name: '프리미엄이사센터',
    logo: '⭐',
    rating: 4.8,
    reviewCount: 456,
    tags: ['SSoK인증', '보험가입', '우수업체'],
    description: '프리미엄 이사 전문, 청소부터 가전 설치까지',
    services: ['프리미엄이사', '포장이사', '일반이사'],
    region: ['서울 강남구', '서울 서초구'],
    isNew: true,
    isCertified: true,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P004',
    name: '믿음이사',
    logo: '🏠',
    rating: 4.6,
    reviewCount: 189,
    tags: ['보험가입'],
    description: '신뢰할 수 있는 이사 파트너',
    services: ['일반이사', '원룸이사'],
    region: ['서울 마포구', '서울 용산구'],
    isNew: false,
    isCertified: false,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P005',
    name: '퀵무브',
    logo: '⚡',
    rating: 4.5,
    reviewCount: 124,
    tags: ['HOT', '보험가입'],
    description: '당일 이사 전문, 긴급 이사 가능',
    services: ['원룸이사', '소형이사'],
    region: ['서울 전지역'],
    isNew: false,
    isCertified: false,
    isHot: true,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P006',
    name: '에이스이사',
    logo: '🎯',
    rating: 4.8,
    reviewCount: 298,
    tags: ['SSoK인증', '지역TOP', '보험가입'],
    description: '고객 중심 서비스, 완벽한 이사를 약속합니다',
    services: ['포장이사', '일반이사', '사무실이사'],
    region: ['경기 성남시', '경기 용인시'],
    isNew: false,
    isCertified: true,
    isHot: false,
    isTopRated: true,
    image: null,
  },
  {
    id: 'P007',
    name: '신속이사',
    logo: '🚀',
    rating: 4.7,
    reviewCount: 267,
    tags: ['HOT', '보험가입', '우수업체'],
    description: '빠른 이사의 정석, 당일 예약 가능',
    services: ['일반이사', '원룸이사', '소형이사'],
    region: ['서울 강동구', '서울 송파구', '경기 하남시'],
    isNew: false,
    isCertified: false,
    isHot: true,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P008',
    name: '베스트무빙',
    logo: '🏆',
    rating: 4.9,
    reviewCount: 512,
    tags: ['SSoK인증', '지역TOP', 'HOT', '보험가입'],
    description: '15년 무사고 기록, 최고의 이사 서비스',
    services: ['포장이사', '프리미엄이사', '사무실이사'],
    region: ['경기 수원시', '경기 화성시'],
    isNew: false,
    isCertified: true,
    isHot: true,
    isTopRated: true,
    image: null,
  },
  {
    id: 'P009',
    name: '클린이사',
    logo: '✨',
    rating: 4.6,
    reviewCount: 178,
    tags: ['보험가입'],
    description: '이사 후 청소 무료 서비스 제공',
    services: ['포장이사', '일반이사'],
    region: ['서울 강서구', '서울 양천구'],
    isNew: true,
    isCertified: false,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P010',
    name: '파워이사',
    logo: '💪',
    rating: 4.5,
    reviewCount: 203,
    tags: ['보험가입', '우수업체'],
    description: '힘있는 이사, 무거운 짐도 OK',
    services: ['일반이사', '사무실이사'],
    region: ['인천 남동구', '인천 연수구'],
    isNew: false,
    isCertified: false,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P011',
    name: '세이프무빙',
    logo: '🛡️',
    rating: 4.8,
    reviewCount: 389,
    tags: ['SSoK인증', '보험가입', '우수업체'],
    description: '안전이 최우선, 파손 보상 100%',
    services: ['포장이사', '일반이사', '프리미엄이사'],
    region: ['서울 강남구', '서울 서초구', '서울 송파구'],
    isNew: false,
    isCertified: true,
    isHot: false,
    isTopRated: true,
    image: null,
  },
  {
    id: 'P012',
    name: '원룸특급',
    logo: '🏃',
    rating: 4.4,
    reviewCount: 156,
    tags: ['HOT'],
    description: '원룸 이사 전문, 저렴한 가격',
    services: ['원룸이사', '소형이사'],
    region: ['서울 관악구', '서울 동작구'],
    isNew: false,
    isCertified: false,
    isHot: true,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P013',
    name: '프로이사',
    logo: '👔',
    rating: 4.7,
    reviewCount: 294,
    tags: ['SSoK인증', '보험가입'],
    description: '전문가들의 완벽한 이사 서비스',
    services: ['포장이사', '사무실이사', '프리미엄이사'],
    region: ['경기 고양시', '경기 파주시'],
    isNew: false,
    isCertified: true,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P014',
    name: '해피무브',
    logo: '😊',
    rating: 4.6,
    reviewCount: 221,
    tags: ['보험가입', '우수업체'],
    description: '행복한 이사를 만들어드립니다',
    services: ['일반이사', '원룸이사', '포장이사'],
    region: ['서울 노원구', '서울 도봉구'],
    isNew: true,
    isCertified: false,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P015',
    name: '스마트이사',
    logo: '📱',
    rating: 4.5,
    reviewCount: 187,
    tags: ['보험가입'],
    description: '앱으로 실시간 이사 현황 확인',
    services: ['포장이사', '일반이사'],
    region: ['부산 해운대구', '부산 수영구'],
    isNew: false,
    isCertified: false,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P016',
    name: '골드이사',
    logo: '🥇',
    rating: 4.9,
    reviewCount: 478,
    tags: ['SSoK인증', '지역TOP', '보험가입', '우수업체'],
    description: '프리미엄 이사의 정석, VIP 서비스',
    services: ['프리미엄이사', '포장이사', '사무실이사'],
    region: ['서울 강남구', '서울 서초구'],
    isNew: false,
    isCertified: true,
    isHot: false,
    isTopRated: true,
    image: null,
  },
  {
    id: 'P017',
    name: '24시이사',
    logo: '🌙',
    rating: 4.4,
    reviewCount: 143,
    tags: ['HOT', '보험가입'],
    description: '24시간 언제든지 이사 가능',
    services: ['일반이사', '원룸이사', '소형이사'],
    region: ['경기 안양시', '경기 군포시'],
    isNew: false,
    isCertified: false,
    isHot: true,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P018',
    name: '케어이사',
    logo: '💝',
    rating: 4.7,
    reviewCount: 312,
    tags: ['SSoK인증', '보험가입', '우수업체'],
    description: '세심한 배려로 소중한 짐을 안전하게',
    services: ['포장이사', '프리미엄이사'],
    region: ['구 수성구', '대구 중구'],
    isNew: false,
    isCertified: true,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P019',
    name: '익스프레스이사',
    logo: '🎁',
    rating: 4.6,
    reviewCount: 245,
    tags: ['보험가입'],
    description: '신속 정확한 이사의 달인',
    services: ['일반이사', '원룸이사'],
    region: ['인천 부평구', '인천 계양구'],
    isNew: true,
    isCertified: false,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P020',
    name: '탑무빙',
    logo: '🔝',
    rating: 4.8,
    reviewCount: 423,
    tags: ['SSoK인증', 'HOT', '지역TOP', '보험가입'],
    description: '최상의 서비스, 최고의 만족도',
    services: ['포장이사', '일반이사', '사무실이사', '프리미엄이사'],
    region: ['경기 성남시', '경기 분당구'],
    isNew: false,
    isCertified: true,
    isHot: true,
    isTopRated: true,
    image: null,
  },
  {
    id: 'P021',
    name: '서울이사',
    logo: '🌆',
    rating: 4.5,
    reviewCount: 198,
    tags: ['보험가입'],
    description: '서울 전 지역 커버, 지역 전문가',
    services: ['일반이사', '포장이사'],
    region: ['서울 전지역'],
    isNew: false,
    isCertified: false,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P022',
    name: '더블유무빙',
    logo: '🔷',
    rating: 4.7,
    reviewCount: 276,
    tags: ['SSoK인증', '보험가입', '우수업체'],
    description: '고품격 이사 서비스의 새로운 기준',
    services: ['프리미엄이사', '포장이사', '사무실이사'],
    region: ['경기 용인시', '경기 수지구'],
    isNew: false,
    isCertified: true,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P023',
    name: '러쉬이사',
    logo: '⏰',
    rating: 4.4,
    reviewCount: 167,
    tags: ['HOT'],
    description: '급하신 분들을 위한 긴급 이사',
    services: ['원룸이사', '소형이사', '일반이사'],
    region: ['광주 서구', '광주 북구'],
    isNew: true,
    isCertified: false,
    isHot: true,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P024',
    name: '트러스트이사',
    logo: '🤝',
    rating: 4.8,
    reviewCount: 356,
    tags: ['SSoK인증', '보험가입', '우수업체'],
    description: '믿음으로 쌓은 10년 전통',
    services: ['포장이사', '일반이사', '사무실이사'],
    region: ['대전 유성구', '대전 서구'],
    isNew: false,
    isCertified: true,
    isHot: false,
    isTopRated: true,
    image: null,
  },
  {
    id: 'P025',
    name: '이지무브',
    logo: '🎈',
    rating: 4.6,
    reviewCount: 234,
    tags: ['보험가입'],
    description: '쉽고 편한 이사의 시작',
    services: ['일반이사', '원룸이사'],
    region: ['울산 남구', '울산 중구'],
    isNew: false,
    isCertified: false,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P026',
    name: '넘버원이사',
    logo: '1️⃣',
    rating: 4.9,
    reviewCount: 534,
    tags: ['SSoK인증', '지역TOP', 'HOT', '보험가입', '우수업체'],
    description: '고객 추천률 1위, 재계약률 1위',
    services: ['프리미엄이사', '포장이사', '일반이사', '사무실이사'],
    region: ['서울 강남구', '서울 서초구', '서울 송파구'],
    isNew: false,
    isCertified: true,
    isHot: true,
    isTopRated: true,
    image: null,
  },
  {
    id: 'P027',
    name: '프레시이사',
    logo: '🍀',
    rating: 4.5,
    reviewCount: 189,
    tags: ['보험가입'],
    description: '새로운 시작을 응원합니다',
    services: ['원룸이사', '일반이사', '포장이사'],
    region: ['경기 평택시', '경기 오산시'],
    isNew: true,
    isCertified: false,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P028',
    name: '플러스이사',
    logo: '➕',
    rating: 4.7,
    reviewCount: 298,
    tags: ['SSoK인증', '보험가입'],
    description: '서비스에 플러스, 만족에 플러스',
    services: ['포장이사', '일반이사', '프리미엄이사'],
    region: ['제주 제주시', '제주 서귀포시'],
    isNew: false,
    isCertified: true,
    isHot: false,
    isTopRated: false,
    image: null,
  },
  {
    id: 'P029',
    name: '로얄이사',
    logo: '👑',
    rating: 4.8,
    reviewCount: 412,
    tags: ['SSoK인증', '지역TOP', '보험가입', '우수업체'],
    description: '최고급 이사 서비스, 로얄 대우',
    services: ['프리미엄이사', '포장이사', '사무실이사'],
    region: ['경기 안산시', '경기 시흥시'],
    isNew: false,
    isCertified: true,
    isHot: false,
    isTopRated: true,
    image: null,
  },
  {
    id: 'P030',
    name: '라이트무빙',
    logo: '💡',
    rating: 4.4,
    reviewCount: 145,
    tags: ['HOT'],
    description: '가볍고 빠른 이사의 정석',
    services: ['원룸이사', '소형이사'],
    region: ['서울 영등포구', '서울 구로구'],
    isNew: true,
    isCertified: false,
    isHot: true,
    isTopRated: false,
    image: null,
  },
];

const REGIONS = ['전체', '서울', '경기', '인천', '부산', '대구', '광주', '대전', '울산', '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'];
const SERVICE_TYPES = ['전체', '포장이사', '일반이사', '원룸이사', '사무실이사', '프리미엄이사', '소형이사'];

// 서비스 종류 데이터 구조
const SERVICE_DATA = {
  '전체': { emoji: '📦', description: '모든 이사 서비스' },
  '포장이사': { emoji: '📦', description: '짐 포장부터 정리까지 전문가가' },
  '일반이사': { emoji: '🚚', description: '기본 이사 서비스' },
  '원룸이사': { emoji: '🏠', description: '원룸, 오피스텔 이사' },
  '사무실이사': { emoji: '🏢', description: '사무실, 상업 공간 이사' },
  '프리미엄이사': { emoji: '⭐', description: '최고급 맞춤 이사 서비스' },
  '소형이사': { emoji: '📦', description: '소량 짐 이사' },
};

// 지역 데이터 구조
const REGION_DATA = {
  '서울': {
    emoji: '🏙️',
    subRegions: ['강남구', '서초구', '송파구', '강동구', '강서구', '양천구', '구로구', '영등포구', '마포구', '용산구', '성동구', '광진구', '동대문구', '중랑구', '성북구', '강북구', '도봉구', '노원구', '은평구', '서대문구', '종로구', '중구', '동작구', '관악구', '금천구']
  },
  '경기': {
    emoji: '🏘️',
    subRegions: ['수원시', '성남시', '용인시', '안양시', '부천시', '광명시', '평택시', '과천시', '고양시', '남양주시', '오산시', '시흥시', '군포시', '의왕시', '하남시', '이천시', '안성시', '김포시', '화성시', '광주시', '여주시', '양평군', '파주시', '의정부시', '동두천시', '구리시', '포천시', '연천군', '가평군', '양주시']
  },
  '인천': {
    emoji: '🌊',
    subRegions: ['중구', '동구', '미추홀구', '연수구', '남동구', '부평구', '계양구', '서구', '강화군', '옹진군']
  },
  '부산': {
    emoji: '🏖️',
    subRegions: ['중구', '서구', '동구', '영도구', '부산진구', '동래구', '남구', '북구', '해운대구', '사하구', '금정구', '강서구', '연제구', '수영구', '사상구', '기장군']
  },
  '대구': {
    emoji: '🌆',
    subRegions: ['중구', '동구', '서구', '남구', '북구', '수성구', '달서구', '달성군']
  },
  '광주': {
    emoji: '🏙️',
    subRegions: ['동구', '서구', '남구', '북구', '광산구']
  },
  '대전': {
    emoji: '🏢',
    subRegions: ['동구', '중구', '서구', '유성구', '대덕구']
  },
  '울산': {
    emoji: '🏭',
    subRegions: ['중구', '남구', '동구', '북구', '울주군']
  },
  '세종': {
    emoji: '🏛️',
    subRegions: ['세종시']
  },
  '강원': {
    emoji: '⛰️',
    subRegions: ['춘천시', '원주시', '강릉시', '동해시', '태백시', '속초시', '삼척시', '홍천군', '횡성군', '영월군', '평창군', '정선군', '철원군', '화천군', '양구군', '인제군', '고성군', '양양군']
  },
  '충북': {
    emoji: '🏔️',
    subRegions: ['청주시', '충주시', '제천시', '보은군', '옥천군', '영동군', '증평군', '진천군', '괴산군', '음성군', '단양군']
  },
  '충남': {
    emoji: '🌾',
    subRegions: ['천안시', '공주시', '보령시', '아산시', '서산시', '논산시', '계룡시', '당진시', '금산군', '부여군', '서천군', '청양군', '홍성군', '예산군', '태안군']
  },
  '전북': {
    emoji: '🌱',
    subRegions: ['전주시', '군산시', '익산시', '정읍시', '남원시', '김제시', '완주군', '진안군', '무주군', '장수군', '임실군', '순창군', '고창군', '부안군']
  },
  '전남': {
    emoji: '🌿',
    subRegions: ['목포시', '여수시', '순천시', '나주시', '광양시', '담양군', '곡성군', '구례군', '고흥군', '보성군', '화순군', '장흥군', '강진군', '해남군', '영암군', '무안군', '함평군', '영광군', '장성군', '완도군', '진도군', '신안군']
  },
  '경북': {
    emoji: '🏞️',
    subRegions: ['포항시', '경주시', '김천시', '안동시', '구미시', '영주시', '영천시', '상주시', '문경시', '경산시', '군위군', '의성군', '청송군', '영양군', '영덕군', '청도군', '고령군', '성주군', '칠곡군', '예천군', '봉화군', '울진군', '울릉군']
  },
  '경남': {
    emoji: '🌄',
    subRegions: ['창원시', '진주시', '통영시', '사천시', '김해시', '밀양시', '거제시', '양산시', '의령군', '함안군', '창녕군', '고성군', '남해군', '하동군', '산청군', '함양군', '거창군', '합천군']
  },
  '제주': {
    emoji: '🏝️',
    subRegions: ['제주시', '서귀포시']
  }
};

export default function PartnerList() {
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
  const itemsPerPage = 12;
  const [visibleCount, setVisibleCount] = useState(5); // 모바일용: 처음 보여줄 카드 수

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
      const provincePartners = PARTNERS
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

  // 필터링 및 정렬 로직
  const filteredPartners = PARTNERS.filter((partner) => {
    const matchSearch = partner.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       partner.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // 지역 필터링 로직 수정: 시/도와 구/시 모두 고려
    let matchRegion = selectedRegion === '전체';
    if (!matchRegion) {
      if (selectedSubRegion === '전체') {
        // 시/도만 선택된 경우
        matchRegion = partner.region.some(r => r.startsWith(selectedRegion));
      } else {
        // 시/도와 구/시 모두 선택된 경우
        matchRegion = partner.region.some(r => r.includes(`${selectedRegion} ${selectedSubRegion}`));
      }
    }
    
    const matchService = selectedService === '전체' || partner.services.includes(selectedService);
    
    return matchSearch && matchRegion && matchService;
  });

  // 지역 필터 적용 핸들러
  const handleApplyRegionFilter = () => {
    setSelectedRegion(tempSelectedRegion);
    setSelectedSubRegion(tempSelectedSubRegion);
    setShowRegionFilter(false);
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

  const sortedPartners = [...filteredPartners].sort((a, b) => {
    if (sortBy === 'recommended') {
      // 추천순: SSoK인증 > HOT > 평점 > 리뷰수
      if (a.isCertified !== b.isCertified) return a.isCertified ? -1 : 1;
      if (a.isHot !== b.isHot) return a.isHot ? -1 : 1;
      if (a.rating !== b.rating) return b.rating - a.rating;
      return b.reviewCount - a.reviewCount;
    } else if (sortBy === 'rating') {
      return b.rating - a.rating;
    } else if (sortBy === 'reviews') {
      return b.reviewCount - a.reviewCount;
    } else {
      // 최신순
      return a.isNew ? -1 : 1;
    }
  });

  // 정렬 변경 시 전환 애니메이션
  const handleSortChange = (newSort: 'recommended' | 'rating' | 'reviews' | 'latest') => {
    if (newSort !== sortBy) {
      setIsTransitioning(true);
      setTimeout(() => {
        setSortBy(newSort);
        setTimeout(() => setIsTransitioning(false), 30);
      }, 120);
    }
  };

  // 필터 초기화 (전체 카드 리렌더링)
  const handleFilterReset = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setSelectedRegion('전체');
      setSelectedService('전체');
      setTimeout(() => setIsTransitioning(false), 30);
    }, 120);
  };

  // 페이징 로직 (데스크톱)
  const totalPages = Math.ceil(sortedPartners.length / itemsPerPage);
  const currentPartners = sortedPartners.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // 모바일 더보기 로직
  const mobilePartners = sortedPartners.slice(0, visibleCount);
  const hasMore = visibleCount < sortedPartners.length;

  // 더보기 핸들러
  const handleLoadMore = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setVisibleCount(prev => Math.min(prev + 5, sortedPartners.length));
      setTimeout(() => setIsTransitioning(false), 30);
    }, 120);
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
    setVisibleCount(5); // 필터 변경 시 모바일 카드도 초기화
  }, [searchQuery, selectedRegion, selectedService, sortBy]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header + 검색/필터 섹션 전체를 sticky로 */}
      <div className="sticky top-0 z-20 bg-background">
        {/* Header */}
        <header className="bg-card border-b border-border/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div>
              <h1 className="text-foreground mb-2">파트너 업체 찾기</h1>
              <p className="text-muted">검증된 이사 전문 업체를 찾아보세요</p>
            </div>
          </div>
        </header>

        {/* 검색바 + 필터 섹션 */}
        <div className="bg-background border-b border-border/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            {/* 검색바 */}
            <div className="mb-3">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted" />
                <input
                  type="text"
                  placeholder="업체명 또는 서비스로 검색하세요"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-card border border-border/30 rounded-xl text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200"
                />
              </div>
            </div>

            {/* 필터 및 정렬 */}
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between min-h-[44px]">
              {/* 좌측: 필터 버튼들 */}
              <div className="flex flex-wrap gap-2 items-center min-h-[44px]">
                {/* 지역 필터 */}
                <div className="relative">
                  <SSoKButton
                    variant={selectedRegion !== '전체' ? 'primary' : 'ghost'}
                    onClick={() => setShowRegionFilter(!showRegionFilter)}
                    className="text-sm"
                  >
                    <MapPin className="w-4 h-4 mr-1.5" />
                    {selectedRegion}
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
                {(selectedRegion !== '전체' || selectedService !== '전체') && (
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
                  총 <span className="text-primary">{sortedPartners.length}</span>개의 업체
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
          {(typeof window !== 'undefined' && window.innerWidth < 1024 ? mobilePartners : currentPartners).map((partner) => (
            <div
              key={partner.id}
              className="group cursor-pointer hover:scale-[1.02] lg:hover:scale-105 transition-all duration-300"
              onClick={() => {
                // 업체 상세 페이지로 이동하는 로직 추가
                console.log('Partner clicked:', partner.id);
              }}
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

                    {/* 활동 지��� */}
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
              더보기 ({visibleCount} / {sortedPartners.length})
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
        {sortedPartners.length === 0 && (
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