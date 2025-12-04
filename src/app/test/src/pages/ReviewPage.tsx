import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Heart,
  User,
  Star,
  ThumbsUp,
  Image as ImageIcon,
  Filter,
  TrendingUp,
  Award,
  Calendar,
  MapPin,
  Package,
  Sparkles,
  Users,
  ThumbsDown,
  Clock,
  CheckCircle2,
  BarChart3,
  ChevronDown,
  Search,
  X,
  Globe,
  Building2,
  Mountain,
  Waves
} from 'lucide-react';
import { SSoKCard } from '../components/SSoKCard';
import { SSoKButton } from '../components/SSoKButton';
import { SSoKBadge } from '../components/SSoKBadge';

// Mock Review Data
const REVIEWS = [
  {
    id: 'R001',
    userName: '김민수',
    userAvatar: '👨',
    partnerId: 'P001',
    partnerName: '안심이사',
    rating: 5,
    date: '2024.11.10',
    serviceType: '포장이사',
    region: '서울 강남구',
    isPhotoReview: true,
    isVerified: true,
    images: ['📦', '🚚', '🏠'],
    content: '정말 친절하고 꼼꼼하게 이사해주셨어요. 짐도 하나 안 잃어버리고 잘 도착했습니다. 특히 가구 배치까지 신경써주셔서 감사했습니다. 다음에도 이용하고 싶어요!',
    likes: 24,
    helpful: 18,
    keywords: ['친절함', '꼼꼼함', '빠른처리']
  },
  {
    id: 'R002',
    userName: '이지은',
    userAvatar: '👩',
    partnerId: 'P002',
    partnerName: '믿음이사센터',
    rating: 4,
    date: '2024.11.08',
    serviceType: '일반이사',
    region: '서울 송파구',
    isPhotoReview: false,
    isVerified: true,
    images: [],
    content: '가격도 합리적이고 서비스도 좋았습니다. 시간 약속도 잘 지키셨어요.',
    likes: 12,
    helpful: 8,
    keywords: ['가성비', '시간엄수']
  },
  {
    id: 'R003',
    userName: '박준형',
    userAvatar: '👨‍💼',
    partnerId: 'P003',
    partnerName: '프리미엄이사',
    rating: 5,
    date: '2024.11.05',
    serviceType: '보관이사',
    region: '서울 마포구',
    isPhotoReview: true,
    isVerified: true,
    images: ['📦', '🏢'],
    content: '장기 보관 서비스 이용했는데 물건 하나 손상 없이 잘 보관해주셨어요. 재이사 때도 완벽했습니다.',
    likes: 31,
    helpful: 22,
    keywords: ['안전성', '전문성', '책임감']
  },
  {
    id: 'R004',
    userName: '최서연',
    userAvatar: '👩‍💻',
    partnerId: 'P001',
    partnerName: '안심이사',
    rating: 5,
    date: '2024.11.03',
    serviceType: '원룸이사',
    region: '서울 강남구',
    isPhotoReview: true,
    isVerified: false,
    images: ['🛋️', '📺', '🪴'],
    content: '원룸이사라 짐이 적었는데도 정성껏 해주셨어요. 젊은 친구들이라 빠르고 효율적이었습니다!',
    likes: 15,
    helpful: 10,
    keywords: ['빠른처리', '효율성']
  },
  {
    id: 'R005',
    userName: '정우진',
    userAvatar: '👨‍🔧',
    partnerId: 'P005',
    partnerName: '스마트무빙',
    rating: 4,
    date: '2024.10.28',
    serviceType: '사무실이사',
    region: '서울 강남구',
    isPhotoReview: false,
    isVerified: true,
    images: [],
    content: '사무실 이사라서 걱정했는데 체계적으로 잘 진행해주셨습니다. 서류 정리도 도와주셔서 감사했어요.',
    likes: 9,
    helpful: 6,
    keywords: ['체계적', '전문성']
  },
  {
    id: 'R006',
    userName: '강하늘',
    userAvatar: '👨‍🎨',
    partnerId: 'P004',
    partnerName: '빠른이사',
    rating: 3,
    date: '2024.10.25',
    serviceType: '포장이사',
    region: '서울 서초구',
    isPhotoReview: false,
    isVerified: true,
    images: [],
    content: '전반적으로 괜찮았는데 시간이 예상보다 좀 오래 걸렸어요. 그래도 친절하셨습니다.',
    likes: 5,
    helpful: 3,
    keywords: ['친절함']
  },
  {
    id: 'R007',
    userName: '윤서아',
    userAvatar: '👩‍🏫',
    partnerId: 'P002',
    partnerName: '믿음이사센터',
    rating: 5,
    date: '2024.10.20',
    serviceType: '포장이사',
    region: '서울 용산구',
    isPhotoReview: true,
    isVerified: true,
    images: ['🏠', '📦', '', '✨'],
    content: '깨지기 쉬운 물건들이 많았는데 하나도 파손 없이 완벽했어요! 포장 실력이 정말 대단하십니다. 강추합니다!',
    likes: 42,
    helpful: 35,
    keywords: ['꼼꼼함', '안전성', '전문성']
  },
  {
    id: 'R008',
    userName: '홍길동',
    userAvatar: '👨‍🌾',
    partnerId: 'P006',
    partnerName: '행복이사',
    rating: 4,
    date: '2024.10.15',
    serviceType: '일반이사',
    region: '서울 관악구',
    isPhotoReview: false,
    isVerified: false,
    images: [],
    content: '가격 대비 만족스러웠습니다. 다음에도 이용할 의향 있어요.',
    likes: 7,
    helpful: 4,
    keywords: ['가성비']
  },
  {
    id: 'R009',
    userName: '조민지',
    userAvatar: '👩‍⚕️',
    partnerId: 'P001',
    partnerName: '안심이사',
    rating: 5,
    date: '2024.10.12',
    serviceType: '포장이사',
    region: '서울 강남구',
    isPhotoReview: true,
    isVerified: true,
    images: ['🏥', '📦', '🚛'],
    content: '병원 이사였는데 정말 전문적으로 처리해주셨어요. 의료장비도 안전하게 운반되었습니다.',
    likes: 28,
    helpful: 21,
    keywords: ['전문성', '안전성', '꼼꼼함']
  },
  {
    id: 'R010',
    userName: '송지훈',
    userAvatar: '👨‍💻',
    partnerId: 'P003',
    partnerName: '프리미엄이사',
    rating: 5,
    date: '2024.10.10',
    serviceType: '원룸이사',
    region: '서울 서초구',
    isPhotoReview: true,
    isVerified: true,
    images: ['💻', '🖥️', '📱', '⌨️'],
    content: 'IT 장비가 많았는데 하나하나 체크하면서 옮겨주셨어요. 정말 감동이었습니다!',
    likes: 19,
    helpful: 14,
    keywords: ['꼼꼼함', '전문성']
  },
  {
    id: 'R011',
    userName: '한수진',
    userAvatar: '👩‍🎓',
    partnerId: 'P002',
    partnerName: '믿음이사센터',
    rating: 4,
    date: '2024.10.08',
    serviceType: '일반이사',
    region: '서울 성북구',
    isPhotoReview: false,
    isVerified: true,
    images: [],
    content: '대학생 이사라 짐이 많지 않았는데 친절하게 도와주셨어요. 감사합니다!',
    likes: 11,
    helpful: 7,
    keywords: ['친절함', '빠른처리']
  },
  {
    id: 'R012',
    userName: '김태현',
    userAvatar: '👨‍🍳',
    partnerId: 'P005',
    partnerName: '스마트무빙',
    rating: 5,
    date: '2024.10.05',
    serviceType: '포장이사',
    region: '서울 강서구',
    isPhotoReview: true,
    isVerified: true,
    images: ['🍳', '🔪', '🍴'],
    content: '식당 주방 이사였는데 모든 주방기기를 완벽하게 옮겨주셨어요. 최고입니다!',
    likes: 35,
    helpful: 27,
    keywords: ['전문성', '안전성', '꼼꼼함']
  },
  {
    id: 'R013',
    userName: '이소영',
    userAvatar: '👩‍🎨',
    partnerId: 'P004',
    partnerName: '빠른이사',
    rating: 4,
    date: '2024.10.01',
    serviceType: '원룸이사',
    region: '서울 마포구',
    isPhotoReview: true,
    isVerified: false,
    images: ['🎨', '🖼️'],
    content: '미술 작품들을 조심스럽게 다뤄주셨어요. 정말 만족스럽습니다!',
    likes: 16,
    helpful: 12,
    keywords: ['꼼꼼함', '안전성']
  },
  {
    id: 'R014',
    userName: '박성우',
    userAvatar: '👨‍⚖️',
    partnerId: 'P001',
    partnerName: '안심이사',
    rating: 5,
    date: '2024.09.28',
    serviceType: '일반이사',
    region: '서울 종로구',
    isPhotoReview: false,
    isVerified: true,
    images: [],
    content: '법률사무소 이사였는데 중요 서류들을 안전하게 운반해주셨습니다. 신뢰할 수 있어요.',
    likes: 22,
    helpful: 17,
    keywords: ['안전성', '전문성', '책임감']
  },
  {
    id: 'R015',
    userName: '최윤아',
    userAvatar: '👩‍💼',
    partnerId: 'P003',
    partnerName: '프리미엄이사',
    rating: 5,
    date: '2024.09.25',
    serviceType: '포장이사',
    region: '서울 강남구',
    isPhotoReview: true,
    isVerified: true,
    images: ['📚', '📖', '📝'],
    content: '책이 정말 많았는데 무거운 짐도 웃으면서 옮겨주셨어요. 진심으로 감사드립니다!',
    likes: 29,
    helpful: 23,
    keywords: ['친절함', '체력', '꼼꼼함']
  },
  {
    id: 'R016',
    userName: '정현우',
    userAvatar: '👨‍🔬',
    partnerId: 'P002',
    partnerName: '믿음이사센터',
    rating: 4,
    date: '2024.09.20',
    serviceType: '보관이사',
    region: '서울 동작구',
    isPhotoReview: false,
    isVerified: true,
    images: [],
    content: '보관 기간 동안 깨끗하게 관리해주셨어요. 재이사도 만족스러웠습니다.',
    likes: 13,
    helpful: 9,
    keywords: ['안전성', '전문성']
  },
  {
    id: 'R017',
    userName: '강민경',
    userAvatar: '👩‍🏫',
    partnerId: 'P005',
    partnerName: '스마트무빙',
    rating: 5,
    date: '2024.09.18',
    serviceType: '원룸이사',
    region: '서울 영등포구',
    isPhotoReview: true,
    isVerified: true,
    images: ['📚', '💻', '🎒'],
    content: '교사라 교재가 많았는데 정리도 도와주시고 정말 친절하셨어요!',
    likes: 18,
    helpful: 13,
    keywords: ['친절함', '꼼꼼함']
  },
  {
    id: 'R018',
    userName: '서준호',
    userAvatar: '👨‍🎤',
    partnerId: 'P004',
    partnerName: '빠른이사',
    rating: 4,
    date: '2024.09.15',
    serviceType: '포장이사',
    region: '서울 광진구',
    isPhotoReview: true,
    isVerified: false,
    images: ['🎸', '🎹', '🥁'],
    content: '악기 이사였는데 조심스럽게 다뤄주셔서 감사했습니다. 만족합니다!',
    likes: 20,
    helpful: 15,
    keywords: ['안전성', '꼼꼼함']
  },
  {
    id: 'R019',
    userName: '임수빈',
    userAvatar: '👩‍⚕️',
    partnerId: 'P001',
    partnerName: '안심이사',
    rating: 5,
    date: '2024.09.12',
    serviceType: '일반이사',
    region: '서울 노원구',
    isPhotoReview: false,
    isVerified: true,
    images: [],
    content: '간호사 3교대 근무라 일정 조율이 어려웠는데 유연하게 대응해주셨어요. 감사합니다!',
    likes: 14,
    helpful: 10,
    keywords: ['친절함', '시간엄수']
  },
  {
    id: 'R020',
    userName: '오세훈',
    userAvatar: '👨‍🚒',
    partnerId: 'P003',
    partnerName: '프리미엄이사',
    rating: 5,
    date: '2024.09.10',
    serviceType: '포장이사',
    region: '서울 중랑구',
    isPhotoReview: true,
    isVerified: true,
    images: ['🏋️', '⚽', '🏀', '🎾'],
    content: '운동기구가 많았는데 전문적으로 분해하고 조립해주셨어요. 최고!',
    likes: 26,
    helpful: 19,
    keywords: ['전문성', '꼼꼼함']
  },
  {
    id: 'R021',
    userName: '안지혜',
    userAvatar: '👩‍🍳',
    partnerId: 'P002',
    partnerName: '믿음이사센터',
    rating: 4,
    date: '2024.09.08',
    serviceType: '원룸이사',
    region: '서울 은평구',
    isPhotoReview: true,
    isVerified: true,
    images: ['🍰', '☕'],
    content: '베이커리 카페 개업 준비로 이사했는데 설비도 잘 옮겨주셨어요!',
    likes: 17,
    helpful: 11,
    keywords: ['전문성', '안전성']
  },
  {
    id: 'R022',
    userName: '유재석',
    userAvatar: '👨‍🏫',
    partnerId: 'P005',
    partnerName: '스마트무빙',
    rating: 5,
    date: '2024.09.05',
    serviceType: '사무실이사',
    region: '서울 성동구',
    isPhotoReview: false,
    isVerified: true,
    images: [],
    content: '학원 이사였는데 책상 배치까지 완벽하게 해주셨어요. 정말 감사합니다!',
    likes: 21,
    helpful: 16,
    keywords: ['전문성', '체계적']
  },
  {
    id: 'R023',
    userName: '신민아',
    userAvatar: '👩‍🎤',
    partnerId: 'P004',
    partnerName: '빠른이사',
    rating: 5,
    date: '2024.09.01',
    serviceType: '포장이사',
    region: '서울 강동구',
    isPhotoReview: true,
    isVerified: true,
    images: ['🎬', '📷', '🎥'],
    content: '촬영 장비가 고가였는데 정말 조심스럽게 다뤄주셨어요. 완벽했습니다!',
    likes: 33,
    helpful: 25,
    keywords: ['안전성', '전문성', '꼼꼼함']
  },
  {
    id: 'R024',
    userName: '배수지',
    userAvatar: '👩‍💼',
    partnerId: 'P001',
    partnerName: '안심이사',
    rating: 4,
    date: '2024.08.28',
    serviceType: '일반이사',
    region: '서울 서대문구',
    isPhotoReview: false,
    isVerified: false,
    images: [],
    content: '직장 때문에 급하게 이사했는데 빠르게 대응해주셔서 감사했어요.',
    likes: 10,
    helpful: 6,
    keywords: ['빠른처리', '친절함']
  },
  {
    id: 'R025',
    userName: '손흥민',
    userAvatar: '👨‍⚽',
    partnerId: 'P003',
    partnerName: '프리미엄이사',
    rating: 5,
    date: '2024.08.25',
    serviceType: '포장이사',
    region: '서울 강남구',
    isPhotoReview: true,
    isVerified: true,
    images: ['', '🏆', '👕'],
    content: '스포츠 용품들을 안전하게 포장해주셨어요. 트로피도 하나 안 다쳤습니다!',
    likes: 45,
    helpful: 38,
    keywords: ['안전성', '전문성', '꼼꼼함']
  },
  {
    id: 'R026',
    userName: '김연아',
    userAvatar: '👩‍🎨',
    partnerId: 'P002',
    partnerName: '믿음이사센터',
    rating: 5,
    date: '2024.08.20',
    serviceType: '원룸이사',
    region: '서울 송파구',
    isPhotoReview: true,
    isVerified: true,
    images: ['🎨', '🖌️', '🖼️'],
    content: '작업실 이사였는데 캔버스와 물감 정리를 너무 잘해주셨어요!',
    likes: 27,
    helpful: 20,
    keywords: ['꼼꼼함', '안전성']
  },
  {
    id: 'R027',
    userName: '이병헌',
    userAvatar: '👨‍💼',
    partnerId: 'P005',
    partnerName: '스마트무빙',
    rating: 4,
    date: '2024.08.18',
    serviceType: '사무실이사',
    region: '서울 강남구',
    isPhotoReview: false,
    isVerified: true,
    images: [],
    content: '회사 이전이었는데 체계적으로 진행해주셔서 업무 지장이 없었어요.',
    likes: 19,
    helpful: 14,
    keywords: ['체계적', '전문성']
  },
  {
    id: 'R028',
    userName: '전지현',
    userAvatar: '👩‍🎬',
    partnerId: 'P004',
    partnerName: '빠른이사',
    rating: 5,
    date: '2024.08.15',
    serviceType: '포장이사',
    region: '서울 용산구',
    isPhotoReview: true,
    isVerified: true,
    images: ['👗', '👠', '💄'],
    content: '옷과 액세서리가 정말 많았는데 하나하나 정성껏 포장해주셨어요. 감동!',
    likes: 38,
    helpful: 30,
    keywords: ['꼼꼼함', '친절함', '전문성']
  },
  {
    id: 'R029',
    userName: '박보검',
    userAvatar: '👨‍🎓',
    partnerId: 'P001',
    partnerName: '안심이사',
    rating: 5,
    date: '2024.08.12',
    serviceType: '일반이사',
    region: '서울 관악구',
    isPhotoReview: false,
    isVerified: true,
    images: [],
    content: '대학원 연구실 이사였는데 논문 자료들을 정말 조심스럽게 다뤄주셨어요.',
    likes: 15,
    helpful: 11,
    keywords: ['안전성', '꼼꼼함']
  },
  {
    id: 'R030',
    userName: '수지',
    userAvatar: '👩‍🎤',
    partnerId: 'P003',
    partnerName: '프리미엄이사',
    rating: 5,
    date: '2024.08.10',
    serviceType: '포장이사',
    region: '서울 강남구',
    isPhotoReview: true,
    isVerified: true,
    images: ['🎤', '🎧', '🎼', '🎹'],
    content: '음악 작업실 이사였는데 장비들을 정말 전문적으로 다뤄주셨어요. 최고입니다!',
    likes: 41,
    helpful: 33,
    keywords: ['전문성', '안전성', '꼼꼼함']
  }
];

// 통계 데이터
const STATS = {
  totalReviews: 1247,
  averageRating: 4.8,
  ratingDistribution: {
    5: 856,
    4: 312,
    3: 58,
    2: 15,
    1: 6
  },
  photoReviewCount: 723,
  verifiedReviewCount: 1105,
  satisfactionRate: 96.8, // 만족도
  recommendRate: 94.2, // 추천율
  reUseRate: 92.5, // 재이용 의향
  responseRate: 98.3, // 응답률
  avgResponseTime: '2.3시간', // 평균 응답 시간
  trendChange: +12.5, // 지난달 대비 리뷰 증가율
  topKeywords: [
    { keyword: '친절함', count: 542 },
    { keyword: '꼼꼼함', count: 487 },
    { keyword: '전문성', count: 423 },
    { keyword: '가성비', count: 398 },
    { keyword: '빠른처리', count: 356 },
    { keyword: '안전성', count: 312 }
  ]
};

type FilterType = 'all' | 'photo' | 'high-rating' | 'verified' | 'recent';

export default function ReviewPage() {
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleCount, setVisibleCount] = useState(5); // 모바일용 더보기
  const [isMobile, setIsMobile] = useState(false);
  const [selectedSort, setSelectedSort] = useState<'recommend' | 'rating' | 'review' | 'recent'>('recent'); // 정렬 옵션
  const [selectedKeyword, setSelectedKeyword] = useState<string | null>(null); // 선택된 키워드
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null); // 선택된 지역
  const [selectedServiceType, setSelectedServiceType] = useState<string | null>(null); // 선택된 이사종류
  
  // 모달 상태
  const [isRegionModalOpen, setIsRegionModalOpen] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<typeof REVIEWS[0] | null>(null); // 선택된 리뷰
  
  // 도움돼요 클릭 상태 관리 (리뷰 ID를 Set으로 관리)
  const [helpfulClickedSet, setHelpfulClickedSet] = useState<Set<string>>(new Set());
  
  // 이미지 확대 state
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  
  // 지역 필터용 임시 state
  const [tempSelectedCity, setTempSelectedCity] = useState<string>('전체');
  const [tempSelectedDistrict, setTempSelectedDistrict] = useState<string | null>(null);
  const [regionSearchQuery, setRegionSearchQuery] = useState('');
  
  // 지역 데이터 구조 (시/도 → 구/군)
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
  
  // 지역 목록 추출 (중복 제거)
  const regions = Array.from(new Set(REVIEWS.map(r => r.region))).sort();
  
  // 이사종류 목록 추출 (중복 제거)
  const serviceTypes = Array.from(new Set(REVIEWS.map(r => r.serviceType))).sort();

  // 이사종류 상세 데이터
  const serviceTypeDetails = {
    '포장이사': {
      icon: <Package className="w-6 h-6" />,
      description: '짐 포장부터 정리까지 전문가가'
    },
    '일반이사': {
      icon: <Package className="w-6 h-6" />,
      description: '기본 이사 서비스'
    },
    '원룸이사': {
      icon: <Building2 className="w-6 h-6" />,
      description: '원룸, 오피스텔 이사'
    },
    '사무실이사': {
      icon: <Building2 className="w-6 h-6" />,
      description: '사무실, 상업 공간 이사'
    },
    '보관이사': {
      icon: <Package className="w-6 h-6" />,
      description: '보관 서비스 포함'
    }
  };
  
  // 화면 크기 감지
  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const itemsPerPage = 6; // 데스크톱용

  // 필터링된 리뷰
  const filteredReviews = REVIEWS.filter((review) => {
    // 키워드 필터링 (우선)
    if (selectedKeyword && !review.keywords.includes(selectedKeyword)) {
      return false;
    }
    
    // 지역 필터링
    if (selectedRegion && review.region !== selectedRegion) {
      return false;
    }
    
    // 이사종류 필터링
    if (selectedServiceType && review.serviceType !== selectedServiceType) {
      return false;
    }
    
    // 일반 필터
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'photo') return review.isPhotoReview;
    if (selectedFilter === 'high-rating') return review.rating >= 4;
    if (selectedFilter === 'verified') return review.isVerified;
    if (selectedFilter === 'recent') return true; // 이미 최신순 정렬
    return true;
  });

  // 정렬된 리뷰
  const sortedReviews = filteredReviews.sort((a, b) => {
    if (selectedSort === 'recommend') {
      return b.likes - a.likes; // 추천수 내림차순
    } else if (selectedSort === 'rating') {
      return b.rating - a.rating; // 평점 내림차순
    } else if (selectedSort === 'recent') {
      return new Date(b.date).getTime() - new Date(a.date).getTime(); // 최신순
    }
    return 0;
  });

  // 데스크톱: 페이지네이션
  const totalPages = Math.ceil(sortedReviews.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  
  // 모바일: 더보기, 데스크톱: 페이지네이션
  const visibleReviews = isMobile 
    ? sortedReviews.slice(0, visibleCount)
    : sortedReviews.slice(startIndex, endIndex);

  // 모바일: 더보기 기능
  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 5);
  };

  const hasMore = visibleCount < sortedReviews.length;

  // 페이지 변경 시 스크롤 최상단으로
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 필터 변경 시 리셋
  const handleFilterChange = (filter: FilterType) => {
    setSelectedFilter(filter);
    setCurrentPage(1);
    setVisibleCount(5);
    // 전체 필터 선택 시 키워드도 해제
    if (filter === 'all') {
      setSelectedKeyword(null);
      setSelectedRegion(null);
      setSelectedServiceType(null);
    }
  };

  // 평점 퍼센트 계산
  const getRatingPercent = (rating: number) => {
    return (STATS.ratingDistribution[rating as keyof typeof STATS.ratingDistribution] / STATS.totalReviews) * 100;
  };

  // 전체 필터 활성화 여부 (다른 필터가 선택되지 않았을 때만 활성화)
  const isAllFilterActive = !selectedKeyword && !selectedRegion && !selectedServiceType && selectedFilter === 'all';

  return (
    <div className="min-h-screen bg-background">
      {/* AppBar */}
      <header className="sticky top-0 z-20 bg-card shadow-sm border-b border-border/30">
        <div className="max-w-7xl mx-auto px-4 py-3.5">
          <div className="flex items-center justify-between gap-3">
            {/* 왼쪽: 뒤로가기 + 타이틀 */}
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
                  | {STATS.totalReviews.toLocaleString()}개
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* ============================================ */}
        {/* Organism 1: 인기 키워드 TOP 6 + 필터/정렬 */}
        {/* ============================================ */}
        
        {/* 인기 키워드 TOP 6 */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-primary" />
            <h3 className="text-foreground">인기 키워드 TOP 6</h3>
          </div>
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
            {STATS.topKeywords.map((item, idx) => (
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
        <div className="mb-6">
          {/* 모바일: 2줄 레이아웃 */}
          <div className="md:hidden space-y-3">
            {/* 1줄: 필터들 */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
              <button
                onClick={() => handleFilterChange('all')}
                className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2 text-sm ${
                  isAllFilterActive
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-card text-foreground border-border/30 hover:bg-accent'
                }`}
              >
                <Filter className="w-4 h-4 flex-shrink-0" />
                <span className="whitespace-nowrap">전체</span>
              </button>
              
              <button
                onClick={() => setIsRegionModalOpen(!isRegionModalOpen)}
                className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2 text-sm ${
                  selectedRegion
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-card text-foreground border-border/30 hover:bg-accent'
                }`}
              >
                <MapPin className="w-4 h-4 flex-shrink-0" />
                <span className="whitespace-nowrap">{selectedRegion || '지역'}</span>
                <ChevronDown className={`w-3 h-3 flex-shrink-0 transition-transform ${isRegionModalOpen ? 'rotate-180' : ''}`} />
              </button>
              
              <button
                onClick={() => setIsServiceModalOpen(!isServiceModalOpen)}
                className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2 text-sm ${
                  selectedServiceType
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-card text-foreground border-border/30 hover:bg-accent'
                }`}
              >
                <Package className="w-4 h-4 flex-shrink-0" />
                <span className="whitespace-nowrap">{selectedServiceType || '이사종류'}</span>
                <ChevronDown className={`w-3 h-3 flex-shrink-0 transition-transform ${isServiceModalOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* 2줄: 정렬 옵션 */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
              <button
                onClick={() => setSelectedSort('recommend')}
                className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 text-xs flex items-center gap-1.5 ${
                  selectedSort === 'recommend'
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-card text-foreground border-border/30 hover:bg-accent'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">추천순</span>
              </button>
              <button
                onClick={() => setSelectedSort('rating')}
                className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 text-xs flex items-center gap-1.5 ${
                  selectedSort === 'rating'
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-card text-foreground border-border/30 hover:bg-accent'
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">평점순</span>
              </button>
              <button
                onClick={() => setSelectedSort('recent')}
                className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 text-xs flex items-center gap-1.5 ${
                  selectedSort === 'recent'
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-card text-foreground border-border/30 hover:bg-accent'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span className="whitespace-nowrap">최신순</span>
              </button>
            </div>
          </div>

          {/* 데스크톱: 1줄 레이아웃 (원래대로) */}
          <div className="hidden md:flex items-center justify-between gap-4 flex-wrap">
            {/* 왼쪽: 필터들 */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide flex-1">
              <button
                onClick={() => handleFilterChange('all')}
                className={`px-4 py-3 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2.5 min-w-[140px] ${
                  isAllFilterActive
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-card text-foreground border-border/30 hover:bg-accent'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  isAllFilterActive ? 'bg-white/20' : 'bg-primary/10'
                }`}>
                  <Filter className={`w-4 h-4 ${isAllFilterActive ? 'text-white' : 'text-primary'}`} />
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-sm">전체</span>
                  <span className={`text-xs ${isAllFilterActive ? 'text-white/80' : 'text-muted'}`}>모든 리뷰</span>
                </div>
              </button>
              
              <button
                onClick={() => setIsRegionModalOpen(!isRegionModalOpen)}
                className={`px-4 py-3 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2.5 min-w-[140px] ${
                  selectedRegion
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-card text-foreground border-border/30 hover:bg-accent'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  selectedRegion ? 'bg-white/20' : 'bg-primary/10'
                }`}>
                  <MapPin className={`w-4 h-4 ${selectedRegion ? 'text-white' : 'text-primary'}`} />
                </div>
                <div className="flex flex-col items-start flex-1">
                  <span className="text-sm">{selectedRegion || '지역'}</span>
                  <span className={`text-xs ${selectedRegion ? 'text-white/80' : 'text-muted'}`}>
                    {selectedRegion ? '선택됨' : '지역 선택'}
                  </span>
                </div>
                <ChevronDown className={`w-4 h-4 ${selectedRegion ? 'text-white' : 'text-muted'} transition-transform ${isRegionModalOpen ? 'rotate-180' : ''}`} />
              </button>
              
              <button
                onClick={() => setIsServiceModalOpen(!isServiceModalOpen)}
                className={`px-4 py-3 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2.5 min-w-[140px] ${
                  selectedServiceType
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-card text-foreground border-border/30 hover:bg-accent'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  selectedServiceType ? 'bg-white/20' : 'bg-primary/10'
                }`}>
                  <Package className={`w-4 h-4 ${selectedServiceType ? 'text-white' : 'text-primary'}`} />
                </div>
                <div className="flex flex-col items-start flex-1">
                  <span className="text-sm">{selectedServiceType || '이사종류'}</span>
                  <span className={`text-xs ${selectedServiceType ? 'text-white/80' : 'text-muted'}`}>
                    {selectedServiceType ? '선택됨' : '종류 선택'}
                  </span>
                </div>
                <ChevronDown className={`w-4 h-4 ${selectedServiceType ? 'text-white' : 'text-muted'} transition-transform ${isServiceModalOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* 오른쪽: 정렬 옵션 */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedSort('recommend')}
                className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 text-sm flex items-center gap-1.5 ${
                  selectedSort === 'recommend'
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-card text-foreground border-border/30 hover:bg-accent'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>추천순</span>
              </button>
              <button
                onClick={() => setSelectedSort('rating')}
                className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 text-sm flex items-center gap-1.5 ${
                  selectedSort === 'rating'
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-card text-foreground border-border/30 hover:bg-accent'
                }`}
              >
                <Star className="w-4 h-4" />
                <span>평점순</span>
              </button>
              <button
                onClick={() => setSelectedSort('recent')}
                className={`px-3 py-2 rounded-xl border transition-all flex-shrink-0 text-sm flex items-center gap-1.5 ${
                  selectedSort === 'recent'
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-card text-foreground border-border/30 hover:bg-accent'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>최신순</span>
              </button>
            </div>
          </div>
        </div>

        {/* ============================================ */}
        {/* Organism 3: 리뷰 카드 피드 */}
        {/* ============================================ */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleReviews.map((review, idx) => (
            <SSoKCard 
              key={review.id} 
              onClick={() => setSelectedReview(review)}
              className="overflow-hidden hover:scale-[1.02] hover:shadow-xl transition-all duration-300 cursor-pointer group flex flex-col"
              style={{
                animation: `fadeInUp 0.4s ease-out ${idx * 0.05}s both`
              }}
            >
              {/* 카드 상단: 사용자 정보 + 업체명/별점 */}
              <div className="p-4 pb-3">
                <div className="flex items-start justify-between gap-3 mb-3">
                  {/* 왼쪽: 사용자 아바타 + 이름 */}
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-xl flex-shrink-0 border-2 border-primary/10">
                      {review.userAvatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-foreground text-sm truncate">{review.userName}</span>
                      </div>
                      <div className="text-muted text-xs">{review.date}</div>
                    </div>
                  </div>

                  {/* 오른쪽: 업체명 + 별점 */}
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <div className="text-foreground text-sm truncate max-w-[120px]">{review.partnerName}</div>
                    <div className="flex items-center gap-1 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 px-2 py-0.5 rounded-lg border border-yellow-500/30">
                      <Star className="w-3 h-3 text-yellow-600 fill-yellow-500" />
                      <span className="text-foreground text-xs">{review.rating}</span>
                    </div>
                  </div>
                </div>

                {/* 서비스 정보 */}
                <div className="flex items-center gap-2 text-xs text-muted mb-3">
                  <span>{review.serviceType}</span>
                  <span>·</span>
                  <span className="truncate">{review.region}</span>
                </div>

                {/* 리뷰 내용 (2줄 제한) */}
                <p className="text-foreground text-sm leading-relaxed line-clamp-2 mb-3">
                  {review.content}
                </p>

                {/* 키워드 태그 (최대 2개) */}
                {review.keywords.length > 0 && (
                  <div className="flex gap-1.5 flex-wrap">
                    {review.keywords.slice(0, 2).map((keyword) => (
                      <span 
                        key={keyword}
                        className="px-2 py-0.5 bg-primary/10 text-primary rounded-full text-xs"
                      >
                        #{keyword}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* 포토 리뷰 이미지 - 메인 1장 + 서브 2장 레이아웃 */}
              {review.isPhotoReview && review.images.length > 0 && (
                <div className="px-4 pb-3">
                  {review.images.length === 1 && (
                    <div className="aspect-[4/3] bg-gradient-to-br from-accent to-accent/50 rounded-lg flex items-center justify-center text-4xl">
                      {review.images[0]}
                    </div>
                  )}
                  
                  {review.images.length === 2 && (
                    <div className="grid grid-cols-2 gap-2">
                      {review.images.map((img, imgIdx) => (
                        <div 
                          key={imgIdx}
                          className="aspect-[4/3] bg-gradient-to-br from-accent to-accent/50 rounded-lg flex items-center justify-center text-3xl"
                        >
                          {img}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {review.images.length >= 3 && (
                    <div className="grid grid-cols-3 gap-2">
                      {/* 메인 이미지 (왼쪽, 2칸 차지) */}
                      <div className="col-span-2 aspect-[4/3] bg-gradient-to-br from-accent to-accent/50 rounded-lg flex items-center justify-center text-4xl">
                        {review.images[0]}
                      </div>
                      
                      {/* 서브 이미지 (오른쪽, 세로 2개) */}
                      <div className="col-span-1 flex flex-col gap-2">
                        <div className="flex-1 bg-gradient-to-br from-accent to-accent/50 rounded-lg flex items-center justify-center text-2xl">
                          {review.images[1]}
                        </div>
                        <div className="flex-1 bg-gradient-to-br from-accent to-accent/50 rounded-lg flex items-center justify-center text-2xl relative group/more">
                          {review.images[2]}
                          {/* 더 많은 이미지가 있을 경우 호버 시 "..." 표시 */}
                          {review.images.length > 3 && (
                            <div className="absolute inset-0 bg-foreground/70 rounded-lg flex items-center justify-center opacity-0 group-hover/more:opacity-100 transition-opacity">
                              <span className="text-white text-xl">+{review.images.length - 3}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 카드 하단: 좋아요 / 도움됨 */}
              <div className="mt-auto p-4 pt-3 flex items-center justify-between border-t border-border/30">
                <button className={`flex items-center gap-1.5 transition-colors text-sm group/btn ${
                  helpfulClickedSet.has(review.id) 
                    ? 'text-primary' 
                    : 'text-muted hover:text-primary'
                }`}>
                  <ThumbsUp className={`w-4 h-4 group-hover/btn:scale-110 transition-transform ${
                    helpfulClickedSet.has(review.id) ? 'fill-primary' : ''
                  }`} />
                  <span className="text-xs">도움돼요 {review.helpful + (helpfulClickedSet.has(review.id) ? 1 : 0)}</span>
                </button>
              </div>
            </SSoKCard>
          ))}
        </div>

        {/* 페이지네이션 */}
        {!isMobile && totalPages > 1 && (() => {
          // 현재 페이지가 속한 그룹 계산 (3개씩 묶음)
          const currentGroup = Math.ceil(currentPage / 3);
          const startPage = (currentGroup - 1) * 3 + 1;
          const endPage = Math.min(startPage + 2, totalPages);
          const pages = [];
          
          for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
          }
          
          return (
            <div className="flex items-center justify-center gap-2 mt-8">
              {/* 이전 버튼 */}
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

              {/* 페이지 번호들 (3개씩 그룹으로만 표시) */}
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

              {/* 다음 버튼 */}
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
      </main>

      {/* 지역 필터 드롭다운 */}
      {isRegionModalOpen && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 bg-foreground/40 z-40" 
            onClick={() => setIsRegionModalOpen(false)}
            style={{ animation: 'fadeIn 0.2s ease-out' }}
          />
          
          {/* 드롭다운 모달 */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <div 
              className="w-full max-w-md bg-card rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[500px] pointer-events-auto"
              style={{ animation: 'slideDown 0.2s ease-out' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* 헤더 */}
              <div className="px-5 py-4 border-b border-border/30 flex items-center justify-between">
                <h4 className="text-foreground">지역</h4>
                <button onClick={() => setIsRegionModalOpen(false)} className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors">
                  <X className="w-5 h-5 text-muted" />
                </button>
              </div>

              {/* 검색바 */}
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

              {/* 2단 레이아웃: 시/도 + 구/군 */}
              <div className="flex-1 overflow-hidden flex">
                {/* 왼쪽: 시/도 목록 */}
                <div className="w-1/3 border-r border-border/30 overflow-y-auto">
                  {Object.keys(regionData).map((city) => {
                    // 아이콘 매핑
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

                {/* 오른쪽: 구/군 목록 */}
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

              {/* 푸터: 초기화 + 적용 버튼 */}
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
          {/* Overlay */}
          <div 
            className="fixed inset-0 bg-foreground/40 z-40" 
            onClick={() => setIsServiceModalOpen(false)}
            style={{ animation: 'fadeIn 0.2s ease-out' }}
          />
          
          {/* 드롭다운 모달 */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <div 
              className="w-full max-w-sm bg-card rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[500px] pointer-events-auto"
              style={{ animation: 'slideDown 0.2s ease-out' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* 헤더 */}
              <div className="px-5 py-4 border-b border-border/30 flex items-center justify-between">
                <h4 className="text-foreground">이사 종류</h4>
                <button onClick={() => setIsServiceModalOpen(false)} className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors">
                  <X className="w-5 h-5 text-muted" />
                </button>
              </div>

              {/* 이사종류 목록 */}
              <div className="flex-1 overflow-y-auto p-4">
                {/* 전체 */}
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

                {/* 각 이사종류 */}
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

      {/* 리뷰 상세 모달 */}
      {selectedReview && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 bg-foreground/40 z-40" 
            onClick={() => setSelectedReview(null)}
            style={{ animation: 'fadeIn 0.2s ease-out' }}
          />
          
          {/* 모달 - 데스크톱: 중앙 모달, 모바일: 하단 드롭다운 */}
          <div className={`fixed z-50 pointer-events-none ${
            isMobile 
              ? 'inset-x-0 bottom-0' 
              : 'inset-0 flex items-center justify-center p-4'
          }`}>
            <div 
              className={`w-full bg-card shadow-2xl overflow-hidden flex flex-col pointer-events-auto ${
                isMobile
                  ? 'rounded-t-2xl max-h-[85vh]'
                  : 'max-w-2xl rounded-2xl max-h-[90vh]'
              }`}
              style={{ animation: isMobile ? 'slideUp 0.3s ease-out' : 'slideDown 0.2s ease-out' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* 모바일 드래그 핸들 */}
              {isMobile && (
                <div className="pt-2 pb-1 flex justify-center">
                  <div className="w-10 h-1 bg-muted rounded-full"></div>
                </div>
              )}

              {/* 헤더 */}
              <div className="px-6 py-4 border-b border-border/30 flex items-center justify-between">
                <h4 className="text-foreground">리뷰 상세</h4>
                <button 
                  onClick={() => setSelectedReview(null)} 
                  className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-muted" />
                </button>
              </div>

              {/* 내용 */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* 사용자 정보 + 업체명 */}
                <div className="flex items-start justify-between gap-4">
                  {/* 왼쪽: 사용자 */}
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-2xl flex-shrink-0 border-2 border-primary/10">
                      {selectedReview.userAvatar}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-foreground">{selectedReview.userName}</span>
                        {selectedReview.isVerified && (
                          <CheckCircle2 className="w-4 h-4 text-primary" />
                        )}
                      </div>
                      <div className="text-muted text-sm">{selectedReview.date}</div>
                    </div>
                  </div>

                  {/* 오른쪽: 업체명 + 별점 */}
                  <div className="text-right">
                    <div className="text-foreground mb-2">{selectedReview.partnerName}</div>
                    <div className="flex items-center gap-1 inline-flex">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-4 h-4 ${
                            i < selectedReview.rating 
                              ? 'text-yellow-600 fill-yellow-500' 
                              : 'text-muted'
                          }`} 
                        />
                      ))}
                      <span className="ml-1 text-foreground text-sm">{selectedReview.rating}</span>
                    </div>
                  </div>
                </div>

                {/* 서비스 정보 - 카드 형태 */}
                <div className="p-4 bg-gradient-to-r from-primary/5 to-primary/10 rounded-xl border border-primary/20">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-primary" />
                      <span className="text-sm text-foreground">{selectedReview.serviceType}</span>
                    </div>
                    <span className="text-muted">·</span>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      <span className="text-sm text-foreground">{selectedReview.region}</span>
                    </div>
                  </div>
                </div>

                {/* 키워드 태그 */}
                {selectedReview.keywords.length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    {selectedReview.keywords.map((keyword) => (
                      <span 
                        key={keyword}
                        className="px-3 py-1.5 bg-primary/10 text-primary rounded-xl text-sm border border-primary/20"
                      >
                        #{keyword}
                      </span>
                    ))}
                  </div>
                )}

                {/* 리뷰 내용 - 카드 형태 */}
                <div className="p-5 bg-accent/50 rounded-xl border border-border/20">
                  <h5 className="text-foreground mb-3 flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-primary" />
                    <span>리뷰 내용</span>
                  </h5>
                  <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                    {selectedReview.content}
                  </p>
                </div>

                {/* 포토 리뷰 이미지 - 카드 형태 */}
                {selectedReview.isPhotoReview && selectedReview.images.length > 0 && (
                  <div className="p-5 bg-accent/50 rounded-xl border border-border/20">
                    <h5 className="text-foreground mb-3 flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-primary" />
                      <span>사진 ({selectedReview.images.length})</span>
                    </h5>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {selectedReview.images.map((img, idx) => (
                        <div 
                          key={idx}
                          onClick={() => setSelectedImageIndex(idx)}
                          className="aspect-square bg-gradient-to-br from-accent to-accent/50 rounded-xl flex items-center justify-center text-5xl border border-border/20 cursor-pointer hover:border-primary/50 hover:shadow-lg transition-all duration-300"
                        >
                          {img}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* 푸터 */}
              <div className="px-6 py-4 border-t border-border/30 flex items-center justify-between gap-3">
                <button
                  onClick={() => setSelectedReview(null)}
                  className="px-6 py-2.5 rounded-xl border border-border/30 text-sm text-foreground hover:bg-accent transition-colors"
                >
                  닫기
                </button>
                <button
                  onClick={() => {
                    const isClicked = helpfulClickedSet.has(selectedReview.id);
                    const newSet = new Set(helpfulClickedSet);
                    if (isClicked) {
                      newSet.delete(selectedReview.id);
                    } else {
                      newSet.add(selectedReview.id);
                    }
                    setHelpfulClickedSet(newSet);
                  }}
                  className={`px-6 py-2.5 rounded-xl text-sm flex items-center gap-2 transition-all duration-300 ${
                    helpfulClickedSet.has(selectedReview.id)
                      ? 'bg-primary text-white shadow-lg shadow-primary/20'
                      : 'border-2 border-border text-foreground hover:bg-accent hover:border-primary/50'
                  }`}
                >
                  <ThumbsUp 
                    className={`w-4 h-4 transition-all duration-300 ${
                      helpfulClickedSet.has(selectedReview.id) ? 'fill-white' : ''
                    }`} 
                  />
                  <span>도움돼요</span>
                  <span className={`${
                    helpfulClickedSet.has(selectedReview.id) 
                      ? 'text-white' 
                      : 'text-muted'
                  }`}>
                    {selectedReview.helpful + (helpfulClickedSet.has(selectedReview.id) ? 1 : 0)}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 이미지 확대 모달 */}
      {selectedReview && selectedImageIndex !== null && (
        <div 
          className="fixed inset-0 z-[60] flex items-center justify-center"
          onClick={() => setSelectedImageIndex(null)}
        >
          {/* 블러 배경 */}
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md"></div>
          
          {/* 확대된 이미지 */}
          <div 
            className="relative z-10 w-full max-w-4xl mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 이미지 컨테이너 */}
            <div className="relative bg-card rounded-xl overflow-hidden shadow-2xl">
              {/* 닫기 버튼 */}
              <button
                onClick={() => setSelectedImageIndex(null)}
                className="absolute top-4 right-4 z-20 w-10 h-10 rounded-xl bg-white/90 hover:bg-white flex items-center justify-center transition-all shadow-lg hover:scale-110"
              >
                <X className="w-5 h-5 text-foreground" />
              </button>

              <div className="aspect-square flex items-center justify-center text-9xl bg-gradient-to-br from-accent to-accent/50">
                {selectedReview.images[selectedImageIndex]}
              </div>

              {/* 이전 버튼 */}
              {selectedReview.images.length > 1 && selectedImageIndex > 0 && (
                <button
                  onClick={() => setSelectedImageIndex(selectedImageIndex - 1)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-xl bg-white/90 hover:bg-white flex items-center justify-center transition-all shadow-lg hover:scale-110"
                >
                  <ChevronLeft className="w-6 h-6 text-foreground" />
                </button>
              )}

              {/* 다음 버튼 */}
              {selectedReview.images.length > 1 && selectedImageIndex < selectedReview.images.length - 1 && (
                <button
                  onClick={() => setSelectedImageIndex(selectedImageIndex + 1)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-xl bg-white/90 hover:bg-white flex items-center justify-center transition-all shadow-lg hover:scale-110"
                >
                  <ChevronRight className="w-6 h-6 text-foreground" />
                </button>
              )}

              {/* 이미지 카운터 */}
              {selectedReview.images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl bg-black/60 backdrop-blur-sm text-white text-sm">
                  {selectedImageIndex + 1} / {selectedReview.images.length}
                </div>
              )}
            </div>
          </div>
        </div>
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
        
        @keyframes slideDown {
          from {
            transform: translateY(-10px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        @keyframes slideUp {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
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
