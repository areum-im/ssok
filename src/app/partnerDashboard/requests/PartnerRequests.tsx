"use client";
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  Package,
  Clock,
  FileText as FileTextIcon,
  ChevronDown,
  Eye,
  Users,
  UserCheck,
  TrendingUp,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import QuoteFormModal from '../components/partner/QuoteFormModal';
import FloorPlanModal from '../components/partner/FloorPlanModal';
import { useState, useEffect } from 'react';
import { PartnerEstimateDisplayData } from '@/types';
import { maskName } from '@/utils/maskName';

interface PartnerRequestsProps {
  onNavigateToQuotes?: () => void;
}

export default function PartnerRequests({ onNavigateToQuotes }: PartnerRequestsProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'auction' | 'direct'>('all');

  // 새로 추가: API 데이터 state
  const [apiRequests, setApiRequests] = useState<PartnerEstimateDisplayData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // getAuthToken utils 임포트 필요 또는 직접 수정
  // 여기서는 간단하게 키 이름 수정 

  // 새로 추가: API 데이터 가져오기
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setIsLoading(true);
        // 토큰 가져오기 (키 이름 수정: token -> jwtToken)
        const token = localStorage.getItem('jwtToken');
        if (!token) {
          console.warn('토큰이 없습니다. 로그인해주세요.');
          setApiRequests([]);
          // 필요 시 로그인 페이지로 리다이렉트 로직 추가
          // window.location.href = '/login';
          return;
        }

        const response = await fetch('/api/v1/vendors/estimates', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        // 응답이 성공인지 확인 (404나 에러면 JSON 파싱하지 않음)
        if (!response.ok) {
          console.warn(`API returned ${response.status}: Using empty data`);
          setApiRequests([]);
          return;
        }
        const data = await response.json();
        console.log('API 응답 데이터:', data);

        // API 응답(VendorEstimateListResponse)을 UI 타입(PartnerEstimateDisplayData)으로 변환
        const formattedData: PartnerEstimateDisplayData[] = data.map((item: any) => ({
          ...item,
          // requestedAt -> requestDate 변환 (날짜만 - UI 표시용)
          requestDate: item.requestedAt ? item.requestedAt.split('T')[0] : new Date().toISOString().split('T')[0],
          // ✅ 원본 requestedAt 저장 (날짜+시간 - 정렬용)
          requestedAt: item.requestedAt || new Date().toISOString(),
          // UI에서 사용하는 design 필드가 없다면 layoutName을 사용
          design: item.layoutName || '도면 정보 없음',
          // customerPhone이 없으면 기본값
          customerPhone: item.customerPhone || '번호 정보 없음',
          // 고객명 마스킹 처리
          customerName: maskName(item.customerName || ''),
        }));

        // 최신순 정렬 (requestedAt 기준 내림차순 - 날짜+시간)
        const sortedData = formattedData.sort((a, b) => {
          const dateA = new Date(a.requestedAt || a.requestDate || new Date()).getTime();
          const dateB = new Date(b.requestedAt || b.requestDate || new Date()).getTime();
          return dateB - dateA; // 최신이 먼저
        });
        setApiRequests(sortedData);
      } catch (error) {
        console.error('API 호출 실패:', error);
        setApiRequests([]); // 실패 시 빈 배열
      } finally {
        setIsLoading(false);
      }
    };
    fetchRequests();
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedMoveType, setSelectedMoveType] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFloorPlanModalOpen, setIsFloorPlanModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<PartnerEstimateDisplayData | null>(null);
  const itemsPerPage = 6;

  // 파트너 업체 정보 (실제로는 로그인한 업체 정보에서 가져옴)
  const partnerInfo = {
    companyName: '믿음이사',
    serviceRegions: [
      '서울시 강남구',
      '서울시 서초구',
      '서울시 송파구',
      '서울시 강동구',
      '서울시 마포구',
      '서울시 용산구'
    ]
  };

  // 역경매 방식 견적 요청 (모든 업체에게 공개)
  const auctionRequests = [
    {
      id: 1,
      type: 'auction' as const,
      customer: '김*수',
      floorPlanName: '강남 신혼집 배치도',
      location: '서울시 강남구 역삼동 → 서울시 송파구 잠실동',
      moveDate: '2025.01.20',
      requestDate: '2024.12.15',
      moveType: '주택 이사',
      size: '34평',
      furniture: 15,
      status: 'new' as const,
      statusLabel: '신규',
      deadline: '오늘',
      createdAt: '2시간 전',
      pdfUrl: '#',
      description: '침대, 소파, 식탁 등 대형 가구 다수 포함',
      competingCompanies: 5,
      region: '서울시 강남구',
      aiDifficulty: 'high' as 'high' | 'medium' | 'low'
    },
    {
      id: 2,
      type: 'auction' as const,
      customer: '이*영',
      floorPlanName: '분당 원룸 이사',
      location: '서울시 서초구 반포동 → 경기도 성남시 분당구',
      moveDate: '2025.01.18',
      requestDate: '2024.12.12',
      moveType: '원룸 이사',
      size: '20평',
      furniture: 8,
      status: 'new' as const,
      statusLabel: '신규',
      deadline: '오늘',
      createdAt: '5시간 전',
      pdfUrl: '#',
      description: '소형 이사, 짐 적은 편',
      competingCompanies: 3,
      region: '서울시 서초구',
      aiDifficulty: 'low' as 'high' | 'medium' | 'low'
    },
    {
      id: 3,
      type: 'auction' as const,
      customer: '박*민',
      floorPlanName: '화곡동 오피스텔',
      location: '서울시 마포구 상암동 → 서울시 강서구 화곡동',
      moveDate: '2025.01.22',
      requestDate: '2024.12.10',
      moveType: '오피스텔 이사',
      size: '25평',
      furniture: 12,
      status: 'reviewing' as const,
      statusLabel: '검토중',
      deadline: '1일 남음',
      createdAt: '1일 전',
      pdfUrl: '#',
      description: '냉장고, 세탁기 등 가전 포함',
      competingCompanies: 7,
      region: '서울시 마포구',
      aiDifficulty: 'medium' as 'high' | 'medium' | 'low'
    },
    {
      id: 11,
      type: 'auction' as const,
      customer: '한*준',
      floorPlanName: '판교 신축 아파트',
      location: '서울시 강남구 삼성동 → 경기도 성남시 판교',
      moveDate: '2025.01.23',
      requestDate: '2024.12.08',
      moveType: '주택 이사',
      size: '45평',
      furniture: 22,
      status: 'new' as const,
      statusLabel: '신규',
      deadline: '오늘',
      createdAt: '3시간 전',
      pdfUrl: '#',
      description: '고급 가구 다수, 신축 아파트 입주',
      competingCompanies: 8,
      region: '서울시 강남구',
      aiDifficulty: 'high' as 'high' | 'medium' | 'low'
    },
    {
      id: 12,
      type: 'auction' as const,
      customer: '윤*서',
      floorPlanName: '홍대 원룸',
      location: '서울시 용산구 이태원 → 서울시 마포구 홍대',
      moveDate: '2025.01.19',
      requestDate: '2024.12.05',
      moveType: '원룸 이사',
      size: '18평',
      furniture: 6,
      status: 'new' as const,
      statusLabel: '신규',
      deadline: '오늘',
      createdAt: '1시간 전',
      pdfUrl: '#',
      description: '학생 원룸, 짐 적음',
      competingCompanies: 4,
      region: '서울시 용산구',
      aiDifficulty: 'low' as 'high' | 'medium' | 'low'
    },
    {
      id: 13,
      type: 'auction' as const,
      customer: '강*희',
      floorPlanName: '수원 영통구 빌라',
      location: '경기도 수원시 장안구 → 수원시 영통구',
      moveDate: '2025.01.24',
      requestDate: '2024.12.20',
      moveType: '빌라 이사',
      size: '28평',
      furniture: 14,
      status: 'reviewing' as const,
      statusLabel: '검토중',
      deadline: '2일 남음',
      createdAt: '6시간 전',
      pdfUrl: '#',
      description: '빌라 3층, 계단 작업 필요',
      competingCompanies: 6,
      region: '경기도 수원시',
      aiDifficulty: 'medium' as 'high' | 'medium' | 'low'
    },
    {
      id: 14,
      type: 'auction' as const,
      customer: '조*현',
      floorPlanName: '일산 신도시 아파트',
      location: '서울시 은평구 응암동 → 경기도 고양시 일산',
      moveDate: '2025.01.26',
      requestDate: '2024.12.03',
      moveType: '주택 이사',
      size: '38평',
      furniture: 18,
      status: 'new' as const,
      statusLabel: '신규',
      deadline: '1일 남음',
      createdAt: '4시간 전',
      pdfUrl: '#',
      description: '대형 가전, 가구 포함',
      competingCompanies: 9,
      region: '서울시 은평구',
      aiDifficulty: 'high' as 'high' | 'medium' | 'low'
    },
    {
      id: 15,
      type: 'auction' as const,
      customer: '임*진',
      floorPlanName: '관악구 투룸',
      location: '서울시 관악구 신림동 → 관악구 봉천동',
      moveDate: '2025.01.21',
      requestDate: '2024.12.01',
      moveType: '투룸 이사',
      size: '22평',
      furniture: 9,
      status: 'reviewing' as const,
      statusLabel: '검토중',
      deadline: '오늘',
      createdAt: '7시간 전',
      pdfUrl: '#',
      description: '같은 구 내 단거리 이동',
      competingCompanies: 5,
      region: '서울시 관악구',
      aiDifficulty: 'low' as 'high' | 'medium' | 'low'
    },
  ];

  // 직접선택 방식 견적 요청 (나에게만 온 지정 요청)
  const directRequests = [
    {
      id: 4,
      type: 'direct' as const,
      customer: '최*호',
      floorPlanName: '송도 신축 배치도',
      location: '서울시 강동구 천호동 → 인천시 연수구 송도동',
      moveDate: '2025.01.25',
      requestDate: '2024.12.07',
      moveType: '주택 이사',
      size: '42평',
      furniture: 20,
      status: 'new' as const,
      statusLabel: '신규',
      deadline: '2일 남음',
      createdAt: '1시간 전',
      pdfUrl: '#',
      description: '피아노, 대형 장롱 등 고가 가구 포함',
      reason: '이전 이사 만족도가 높아서 재지정',
      region: '서울시 강동구',
      aiDifficulty: 'high' as 'high' | 'medium' | 'low'
    },
    {
      id: 5,
      type: 'direct' as const,
      customer: '정*아',
      floorPlanName: '불광동 투룸',
      location: '경기도 고양시 일산동구 → 서울시 은평구 불광동',
      moveDate: '2025.01.19',
      requestDate: '2024.12.02',
      moveType: '투룸 이사',
      size: '23평',
      furniture: 10,
      status: 'reviewing' as const,
      statusLabel: '검토중',
      deadline: '1일 남음',
      createdAt: '3시간 전',
      pdfUrl: '#',
      description: '일반 가정용 가구',
      reason: '지인 추천',
      region: '경기도',
      aiDifficulty: 'medium' as 'high' | 'medium' | 'low'
    },
  ];

  // Mock 데이터를 API 타입으로 변환하는 함수
  const convertMockToApiFormat = (mockData: any): PartnerEstimateDisplayData => {
    const [fromAddr, toAddr] = mockData.location.split('→').map((s: string) => s.trim());

    return {
      id: mockData.id.toString(),
      customerName: mockData.customer,
      design: mockData.floorPlanName,
      moveType: mockData.moveType,
      fromAddress: fromAddr,
      toAddress: toAddr,
      moveDate: mockData.moveDate,
      requestDate: mockData.requestDate || new Date().toISOString().split('T')[0],
      status: mockData.status === 'new' ? 'REQUESTED' : 'IN_PROGRESS',
      customerPhone: '010-1234-5678', // Mock 데이터
      quotesReceived: mockData.competingCompanies,

      // 추가 필드들
      fromBuildingInfo: {
        floor: 5,
        isElevatorAvailable: true,
        isParkingAvailable: true,
        requiredStairsWork: false
      },
      toBuildingInfo: {
        floor: 8,
        isElevatorAvailable: true,
        isParkingAvailable: false,
        requiredStairsWork: false
      },
      totalVolume: mockData.furniture / 5, // 대략적인 계산
      additionalRequests: mockData.description,
    };
  };

  // Mock 데이터를 API 형식으로 변환
  const convertedAuctionMocks = auctionRequests.map(convertMockToApiFormat);
  const convertedDirectMocks = directRequests.map(convertMockToApiFormat);

  // API 데이터 분류
  // requestMethod 우선 사용, 없으면 quotesReceived로 추측
  const apiAuctionRequests = apiRequests.filter(req =>
    req.requestMethod === 'AUCTION' ||
    (!req.requestMethod && req.quotesReceived !== undefined && req.quotesReceived >= 0)
  );
  const apiDirectRequests = apiRequests.filter(req =>
    req.requestMethod === 'DIRECT' ||
    (!req.requestMethod && req.quotesReceived === undefined)
  );

  // Mock 데이터 + API 데이터 합치기
  const allAuctionRequests = [...apiAuctionRequests, ...convertedAuctionMocks];
  const allDirectRequests = [...apiDirectRequests, ...convertedDirectMocks];

  // 최종 데이터 (Mock + API 합친 후 다시 최신순 정렬 - 시간 포함)
  const allRequests = [...allAuctionRequests, ...allDirectRequests].sort((a, b) => {
    // API 데이터는 requestedAt(시간 포함), Mock은 requestDate(날짜만) 사용
    const dateA = new Date(a.requestedAt || a.requestDate || new Date()).getTime();
    const dateB = new Date(b.requestedAt || b.requestDate || new Date()).getTime();
    return dateB - dateA; // 최신이 먼저 (날짜+시간)
  });

  const filterOptions = [
    { id: 'all', label: '전체', count: allRequests.length },
    { id: 'auction', label: '역경매', count: allAuctionRequests.length, icon: Users },
    { id: 'direct', label: '직접선택', count: allDirectRequests.length, icon: UserCheck },
  ];

  // 지역 필터 옵션 - 실제 데이터에서 추출
  const extractedRegions = new Set<string>();
  allRequests.forEach(request => {
    // 출발지 주소에서 시/구 추출
    const fromMatch = request.fromAddress.match(/(서울시|경기도|인천시)\s*([가-힣]+구|[가-힣]+시)/);
    if (fromMatch) {
      extractedRegions.add(`${fromMatch[1]} ${fromMatch[2]}`);
    }
    // 도착지 주소에서 시/구 추출
    const toMatch = request.toAddress.match(/(서울시|경기도|인천시)\s*([가-힣]+구|[가-힣]+시)/);
    if (toMatch) {
      extractedRegions.add(`${toMatch[1]} ${toMatch[2]}`);
    }
  });

  const regionOptions = [
    { value: 'all', label: '전체 지역' },
    ...Array.from(extractedRegions).sort().map(region => ({
      value: region,
      label: region
    }))
  ];

  // 이사 유형 필터 옵션 - 실제 데이터에서 추출
  const extractedMoveTypes = new Set<string>();
  allRequests.forEach(request => {
    if (request.moveType) {
      extractedMoveTypes.add(request.moveType);
    }
  });

  const moveTypeOptions = [
    { value: 'all', label: '전체 유형' },
    ...Array.from(extractedMoveTypes).sort().map(type => ({
      value: type,
      label: type.replace(' 이사', '')
    }))
  ];

  const filteredRequests = allRequests.filter(request => {
    // 탭 필터링: requestMethod 또는 quotesReceived로 판단
    if (activeTab === 'auction') {
      // 역경매: requestMethod가 'AUCTION'이거나, quotesReceived가 있는 경우
      const isAuction = request.requestMethod === 'AUCTION' ||
        (!request.requestMethod && request.quotesReceived !== undefined && request.quotesReceived >= 0);
      if (!isAuction) return false;
    }

    if (activeTab === 'direct') {
      // 직접선택: requestMethod가 'DIRECT'이거나, quotesReceived가 없는 경우
      const isDirect = request.requestMethod === 'DIRECT' ||
        (!request.requestMethod && request.quotesReceived === undefined);
      if (!isDirect) return false;
    }

    // 지역 필터 적용
    if (selectedRegion !== 'all' &&
      !request.fromAddress.includes(selectedRegion) &&
      !request.toAddress.includes(selectedRegion)) return false;

    // 이사 유형 필터 적용
    if (selectedMoveType !== 'all' && request.moveType !== selectedMoveType) return false;

    // 검색어 적용
    if (searchQuery &&
      !request.customerName.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !request.design.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !request.fromAddress.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !request.toAddress.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    return true;
  });

  // 페이지네이션 계산
  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedRequests = filteredRequests.slice(startIndex, endIndex);

  // 페이지 변경 핸들러
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // 탭 변경 시 각 탭의 페이지 유지
  const handleTabChange = (tab: 'auction' | 'direct' | 'all') => {
    setActiveTab(tab);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return '#6366F1';
      case 'reviewing':
        return '#F59E0B';
      default:
        return '#64748B';
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header - 더 컴팩트하게 */}
        <div className="mb-5">
          <h1
            className="text-[#1E293B] text-2xl md:text-3xl mb-2"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            받은 견적
          </h1>
          <p className="text-[#64748B] text-sm md:text-base">
            역경매와 직접선택 방식으로 받은 견적 요청을 확인하고 견적서를 제출하세요.
          </p>
        </div>

        {/* Info Cards - 더 작고 간결하게 */}
        <div className="grid md:grid-cols-2 gap-3 mb-5">

          {/* 역경매 안내 */}
          <div className="bg-gradient-to-br from-[#6366F1]/10 to-[#6366F1]/5 rounded-xl p-4 border border-[#6366F1]/20">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-[#6366F1] rounded-lg">
                <Users className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <h3
                  className="text-[#1E293B] text-sm md:text-base mb-0.5"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  역경매 방식
                </h3>
                <p className="text-[#64748B] text-xs leading-relaxed">
                  지역 내 모든 업체 공개 요청 · 경쟁 견적
                </p>
              </div>
            </div>
          </div>

          {/* 직접선택 안내 */}
          <div className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 rounded-xl p-4 border border-emerald-500/20">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-500 rounded-lg">
                <UserCheck className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <h3
                  className="text-[#1E293B] text-sm md:text-base mb-0.5"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  직접선택 방식
                </h3>
                <p className="text-[#64748B] text-xs leading-relaxed">
                  고객 직접 지정 요청 · 1:1 맞춤 견적
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters & Search - 더 컴팩트하게 */}
        <div className="mb-5">

          <div className="bg-white rounded-xl p-4 shadow-lg border border-[#E2E8F0] space-y-3">
            {/* 첫 번째 줄: 탭 필터 */}
            <div className="flex gap-2 flex-wrap">
              {filterOptions.map((option) => (
                <motion.button
                  key={option.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleTabChange(option.id as any)}
                  className={`
                    px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 text-sm
                    ${activeTab === option.id
                      ? 'bg-[#6366F1] text-white shadow-lg shadow-[#6366F1]/30'
                      : 'bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]'
                    }
                  `}
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {option.icon && <option.icon className="w-3.5 h-3.5" />}
                  <span>{option.label}</span>
                  <span className={`
                    px-1.5 py-0.5 rounded-full text-xs
                    ${activeTab === option.id
                      ? 'bg-white/20'
                      : 'bg-[#E2E8F0]'
                    }
                  `}>
                    {option.count}
                  </span>
                </motion.button>
              ))}
            </div>

            {/* 두 번째 줄: 상세 필터 + 검색 */}
            <div className="flex flex-col md:flex-row gap-3">
              {/* 지역 필터 */}
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] pointer-events-none z-10" />
                <select
                  value={selectedRegion}
                  onChange={(e) => {
                    setSelectedRegion(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none pl-10 pr-10 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 transition-all cursor-pointer min-w-[160px]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {regionOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] pointer-events-none" />
              </div>

              {/* 이사 유형 필터 */}
              <div className="relative">
                <Package className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] pointer-events-none z-10" />
                <select
                  value={selectedMoveType}
                  onChange={(e) => {
                    setSelectedMoveType(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none pl-10 pr-10 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 transition-all cursor-pointer min-w-[150px]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {moveTypeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] pointer-events-none" />
              </div>

              {/* 검색바 */}
              <div className="relative w-full md:w-auto md:min-w-[280px] md:max-w-[400px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                <input
                  type="text"
                  placeholder="고객명, 도면이름으로 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] text-sm placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 transition-all"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                />
              </div>
            </div>

            {/* 선택된 필터 표시 */}
            {(selectedRegion !== 'all' || selectedMoveType !== 'all') && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  적용된 필터:
                </span>
                {selectedRegion !== 'all' && (
                  <div className="px-3 py-1.5 bg-[#6366F1]/10 text-[#6366F1] rounded-full text-xs flex items-center gap-1.5"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    <MapPin className="w-3 h-3" />
                    <span>{regionOptions.find(o => o.value === selectedRegion)?.label}</span>
                    <motion.button
                      onClick={() => setSelectedRegion('all')}
                      className="ml-1 hover:bg-[#6366F1]/20 rounded-full p-0.5"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </motion.button>
                  </div>
                )}
                {selectedMoveType !== 'all' && (
                  <div className="px-3 py-1.5 bg-emerald-500/10 text-emerald-600 rounded-full text-xs flex items-center gap-1.5"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    <Package className="w-3 h-3" />
                    <span>{moveTypeOptions.find(o => o.value === selectedMoveType)?.label}</span>
                    <motion.button
                      onClick={() => setSelectedMoveType('all')}
                      className="ml-1 hover:bg-emerald-500/20 rounded-full p-0.5"
                    >
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </motion.button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 로딩 상태 */}
        {isLoading && (
          <div className="text-center py-8">
            <p className="text-[#64748B]">데이터를 불러오는 중...</p>
          </div>
        )}


        {/* Requests List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {paginatedRequests.map((request, index) => (
              <div
                key={request.id}
                className="bg-white rounded-xl p-5 shadow-lg border-2 border-[#E2E8F0] cursor-pointer flex flex-col aspect-square"
              >
                {/* 1. 최상단: 태그들 */}
                <div className="flex items-center gap-2 mb-4 flex-wrap">
                  {/* 요청 방식 태그 */}
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs text-white flex 
                    items-center gap-1 ${(request.requestMethod === 'AUCTION' ||
                        (!request.requestMethod && request.quotesReceived !== undefined && request.quotesReceived >= 0))
                        ? 'bg-[#6366F1]'
                        : 'bg-emerald-500'
                      }`}
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {(request.requestMethod === 'AUCTION' ||
                      (!request.requestMethod && request.quotesReceived !== undefined && request.quotesReceived >= 0))
                      ? (
                        <>
                          <Users className="w-3 h-3" />
                          역경매
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-3 h-3" />
                          직접선택
                        </>
                      )}
                  </span>

                  {/* 상태 태그 */}
                  <span
                    className="px-2.5 py-1 rounded-full text-xs text-white"
                    style={{
                      backgroundColor: getStatusColor(request.status),
                      fontFamily: 'GmarketSans, sans-serif'
                    }}
                  >
                    {request.status === 'REQUESTED' ? '신규' : request.status ===
                      'IN_PROGRESS' ? '검토중' : '완료'}
                  </span>
                </div>

                {/* 2. 제목 (크기 키움) */}
                <h3
                  className="text-[#1E293B] text-lg mb-3 line-clamp-2"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {request.customerName} 고객님의 이사 견적 요청
                </h3>

                {/* 도면 배치도 이름 */}
                {request.design && (
                  <div className="flex items-center gap-1.5 mb-3 px-3 py-2 bg-[#F8FAFC] rounded-lg border border-[#E2E8F0]">
                    <FileTextIcon className="w-3.5 h-3.5 text-[#6366F1]" />
                    <span
                      className="text-xs text-[#64748B]"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      도면: <span className="text-[#1E293B]">{request.design}</span>
                    </span>
                  </div>
                )}


                {/* 3. 역경매/직접선택 경쟁 정보 */}
                {(() => {
                  // 직접선택 여부 판단
                  const isDirect = request.requestMethod === 'DIRECT' ||
                    (!request.requestMethod && request.quotesReceived === undefined);

                  return isDirect ? (
                    <div className="mb-4 p-2.5 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
                      <div className="flex items-start gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-[#64748B] leading-relaxed line-clamp-1">
                          <span className="text-emerald-600" style={{ fontFamily: 'GmarketSans, sans-serif' }}>고객 직접 지정</span>
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mb-4 p-2.5 bg-[#6366F1]/5 rounded-lg border border-[#6366F1]/10">
                      <div className="flex items-start gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5 text-[#6366F1] mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-[#64748B] leading-relaxed">
                          현재 <span className="text-[#6366F1]" style={{
                            fontFamily:
                              'GmarketSans, sans-serif'
                          }}>{request.quotesReceived || 0}개 업체</span>가 경쟁 중
                        </p>
                      </div>
                    </div>
                  );
                })()}

                {/* 4. 중앙: 상세 정보 */}
                <div className="flex-1 flex flex-col justify-center">
                  <div className="space-y-2.5">
                    {/* 출발지와 도착지 분리 표시 */}
                    {(() => {
                      const [origin, destination] = [request.fromAddress, request.toAddress];
                      return (
                        <>
                          <div className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#6366F1] mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                              <p className="text-[#64748B] text-xs mb-0.5">출발지</p>
                              <p className="text-[#1E293B] text-xs">{origin}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                              <p className="text-[#64748B] text-xs mb-0.5">도착지</p>
                              <p className="text-[#1E293B] text-xs">{destination}</p>
                            </div>
                          </div>
                        </>
                      );
                    })()}

                    <div className="flex items-center gap-3 text-[#64748B] text-xs flex-wrap pt-1">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{request.moveDate}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Package className="w-3 h-3" />
                        <span>{request.moveType}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 5. 하단: 응답 기한 + 버튼들 */}
                <div className="mt-auto pt-4">
                  <div className="flex items-center gap-1.5 text-[#6366F1] mb-3">
                    <Clock className="w-3.5 h-3.5" />
                    <span
                      className="text-xs"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      요청일: {request.requestDate}
                    </span>
                  </div>

                  {/* 버튼들 */}
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex-1 px-3 py-2.5 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all flex items-center justify-center gap-1.5 text-xs"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      onClick={() => {
                        setSelectedRequest(request);
                        setIsFloorPlanModalOpen(true);
                      }}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>도면</span>
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex-1 px-3 py-2.5 bg-white text-[#6366F1] rounded-xl border-2 border-[#6366F1] hover:bg-[#6366F1]/5 transition-all text-xs"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      onClick={async () => {
                        // layoutData를 먼저 가져온 후 모달 열기
                        if (request.layoutId) {
                          try {
                            const token = localStorage.getItem('jwtToken');
                            const response = await fetch(`/api/layout/${request.layoutId}`, {
                              headers: {
                                'Authorization': token ? `Bearer ${token}` : '',
                              },
                            });

                            if (response.ok) {
                              const layout = await response.json();

                              // layoutData를 request에 추가
                              const enrichedRequest = {
                                ...request,
                                layoutData: layout.layoutData, // JSON 문자열 또는 객체
                              };

                              setSelectedRequest(enrichedRequest);
                              setIsModalOpen(true);
                            } else {
                              console.warn('레이아웃 데이터 로드 실패, 기본 데이터로 진행');
                              setSelectedRequest(request);
                              setIsModalOpen(true);
                            }
                          } catch (error) {
                            console.error('레이아웃 데이터 로드 에러:', error);
                            setSelectedRequest(request);
                            setIsModalOpen(true);
                          }
                        } else {
                          // layoutId가 없으면 바로 모달 열기
                          setSelectedRequest(request);
                          setIsModalOpen(true);
                        }
                      }}
                    >
                      견적 작성
                    </motion.button>
                  </div>
                </div>
              </div>
            ))}
          </AnimatePresence>
        </div>

        {/* Empty State */}
        {filteredRequests.length === 0 && (
          <div className="bg-white rounded-xl p-16 shadow-lg border border-[#E2E8F0] text-center">
            <FileTextIcon className="w-16 h-16 text-[#64748B] mx-auto mb-4" />
            <h3
              className="text-[#1E293B] text-xl mb-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              견적 요청이 없습니다
            </h3>
            <p className="text-[#64748B]">
              새로운 견적 요청이 들어오면 알려드리겠습니다.
            </p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center mt-8">
            <div className="flex items-center gap-2">
              {/* 이전 버튼 */}
              <motion.button
                whileHover={{ scale: currentPage === 1 ? 1 : 1.05 }}
                whileTap={{ scale: currentPage === 1 ? 1 : 0.95 }}
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`p-2 rounded-xl transition-all flex items-center justify-center ${currentPage === 1
                  ? 'bg-[#F8FAFC] text-[#64748B] cursor-not-allowed'
                  : 'bg-[#6366F1] text-white shadow-md hover:bg-[#5558E3]'
                  }`}
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <ChevronLeft className="w-5 h-5" />
              </motion.button>

              {/* 페이지 번호들 */}
              <div className="flex items-center gap-2 px-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <motion.button
                    key={page}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center ${page === currentPage
                      ? 'bg-[#6366F1] text-white shadow-lg shadow-[#6366F1]/30'
                      : 'bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]'
                      }`}
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {page}
                  </motion.button>
                ))}
              </div>

              {/* 다음 버튼 */}
              <motion.button
                whileHover={{ scale: currentPage === totalPages ? 1 : 1.05 }}
                whileTap={{ scale: currentPage === totalPages ? 1 : 0.95 }}
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`p-2 rounded-xl transition-all flex items-center justify-center ${currentPage === totalPages
                  ? 'bg-[#F8FAFC] text-[#64748B] cursor-not-allowed'
                  : 'bg-[#6366F1] text-white shadow-md hover:bg-[#5558E3]'
                  }`}
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        )}
      </div>
      {isModalOpen && selectedRequest && (
        <QuoteFormModal
          isOpen={isModalOpen}
          request={selectedRequest}
          onClose={() => setIsModalOpen(false)}
          onSubmitSuccess={() => {
            setIsModalOpen(false);
            if (onNavigateToQuotes) {
              onNavigateToQuotes();
            }
          }}
        />
      )}
      {isFloorPlanModalOpen && selectedRequest && (
        <FloorPlanModal
          isOpen={isFloorPlanModalOpen}
          request={selectedRequest}
          onClose={() => setIsFloorPlanModalOpen(false)}
          onOpenQuoteForm={() => {
            setIsFloorPlanModalOpen(false);
            setIsModalOpen(true);
          }}
        />
      )}
    </div>
  );
}