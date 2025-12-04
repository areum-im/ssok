'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Package,
  Truck,
  FileText,
  CheckCircle2,
  Info,
  Home,
  Building2,
  Sofa,
  Box,
  Bed,
  Monitor,
  UtensilsCrossed,
  Armchair,
  Lamp,
  ChevronRight,
  ChevronLeft,
  Weight,
  Sparkles,
  Target,
  Check,
  Layout,
  Clock,
  Search,
  X,
  Star,
  User,
  Phone,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { SSoKProgressBar } from '../components/common/SSoKProgressBar';
import { FloorPlanModal } from '../components/FloorPlanModal';
import { Step1FloorPlanSelection } from '../components/Step1FloorPlanSelection';
import { CompanySelectModal } from '../components/CompanySelectModal';
import { Pagination } from '../components/common/Pagination';

// Mock data - FloorPlanEditor에서 전달받을 데이터
const MOCK_FLOOR_PLANS = [
  {
    id: 'FP-2024-001',
    name: '반포자이 34평',
    createdAt: '2024-12-01 14:30',
    totalWeight: 3.9,
    itemCount: 8,
    thumbnail: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop',
  },
  {
    id: 'FP-2024-002',
    name: '강남 오피스텔',
    createdAt: '2024-11-28 10:15',
    totalWeight: 2.1,
    itemCount: 5,
    thumbnail: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=300&fit=crop',
  },
  {
    id: 'FP-2024-003',
    name: '노원 투룸',
    createdAt: '2024-11-25 16:45',
    totalWeight: 5.2,
    itemCount: 12,
    thumbnail: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&h=300&fit=crop',
  },
  {
    id: 'FP-2024-004',
    name: '잠실 래미안',
    createdAt: '2024-11-20 09:30',
    totalWeight: 4.5,
    itemCount: 10,
    thumbnail: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&h=300&fit=crop',
  },
  {
    id: 'FP-2024-005',
    name: '판교 원룸',
    createdAt: '2024-11-18 15:20',
    totalWeight: 1.8,
    itemCount: 6,
    thumbnail: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=400&h=300&fit=crop',
  },
  {
    id: 'FP-2024-006',
    name: '여의도 아파트',
    createdAt: '2024-11-15 11:45',
    totalWeight: 6.3,
    itemCount: 15,
    thumbnail: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=400&h=300&fit=crop',
  },
  {
    id: 'FP-2024-007',
    name: '분당 쓰리룸',
    createdAt: '2024-11-10 13:50',
    totalWeight: 4.2,
    itemCount: 11,
    thumbnail: 'https://images.unsplash.com/photo-1600563438938-a9a27216b4f5?w=400&h=300&fit=crop',
  },
  {
    id: 'FP-2024-008',
    name: '대치동 오피스텔',
    createdAt: '2024-11-05 16:10',
    totalWeight: 2.7,
    itemCount: 7,
    thumbnail: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=400&h=300&fit=crop',
  },
  {
    id: 'FP-2024-009',
    name: '송도 아파트',
    createdAt: '2024-10-28 10:20',
    totalWeight: 5.8,
    itemCount: 14,
    thumbnail: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=400&h=300&fit=crop',
  },
  {
    id: 'FP-2024-010',
    name: '목동 빌라',
    createdAt: '2024-10-22 14:35',
    totalWeight: 3.5,
    itemCount: 9,
    thumbnail: 'https://images.unsplash.com/photo-1600047509358-9dc75507daeb?w=400&h=300&fit=crop',
  },
];

const SAVED_FLOOR_PLAN = {
  id: 'FP-2024-001',
  name: '반포자이 34평',
  createdAt: '2024-12-01 14:30',
  inventory: [
    { id: '1', name: '퀸 침대', category: '침실', icon: Bed, color: '#EC4899', size: '1.2', status: 'take', placed: true },
    { id: '2', name: '3인 소파', category: '거실', icon: Sofa, color: '#3B82F6', size: '0.8', status: 'take', placed: true },
    { id: '3', name: 'TV 55인치', category: '거실', icon: Monitor, color: '#8B5CF6', size: '0.3', status: 'take', placed: true },
    { id: '4', name: '식탁 (4인용)', category: '주방', icon: UtensilsCrossed, color: '#14B8A6', size: '0.6', status: 'take', placed: true },
    { id: '5', name: '낡은 장롱', category: '침실', icon: Box, color: '#64748B', size: '1.5', status: 'disposed', placed: false },
    { id: '6', name: '책상', category: '서재', icon: Box, color: '#6366F1', size: '0.4', status: 'take', placed: true },
    { id: '7', name: '의자 2개', category: '서재', icon: Armchair, color: '#F59E0B', size: '0.2', status: 'take', placed: true },
    { id: '8', name: '스탠드', category: '침실', icon: Lamp, color: '#F59E0B', size: '0.1', status: 'take', placed: true },
  ],
};

const MOCK_COMPANIES = [
  {
    id: 'COM-001',
    name: '서울빠른이사',
    rating: 4.8,
    reviewCount: 523,
    location: '서울 강남구',
    experience: '10년 경력',
    completedMoves: 1240,
    specialties: ['원룸특화', '포장이사'],
    thumbnail: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=400&h=300&fit=crop',
  },
  {
    id: 'COM-002',
    name: '믿음이사센터',
    rating: 4.9,
    reviewCount: 892,
    location: '서울 송파구',
    experience: '15년 경력',
    completedMoves: 2100,
    specialties: ['아파트특화', '장거리이사'],
    thumbnail: 'https://images.unsplash.com/photo-1464082354059-27db6ce50048?w=400&h=300&fit=crop',
  },
  {
    id: 'COM-003',
    name: '프로이삿짐센터',
    rating: 4.7,
    reviewCount: 356,
    location: '경기 성남시',
    experience: '8년 경력',
    completedMoves: 890,
    specialties: ['투룸특화', '반포장이사'],
    thumbnail: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop',
  },
  {
    id: 'COM-004',
    name: '안심이사플러스',
    rating: 4.6,
    reviewCount: 478,
    location: '서울 마포구',
    experience: '12년 경력',
    completedMoves: 1450,
    specialties: ['오피스텔', '소형이사'],
    thumbnail: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=300&fit=crop',
  },
  {
    id: 'COM-005',
    name: '24시이사전문',
    rating: 4.5,
    reviewCount: 234,
    location: '경기 고양시',
    experience: '6년 경력',
    completedMoves: 670,
    specialties: ['긴급이사', '야간이사'],
    thumbnail: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=300&fit=crop',
  },
  {
    id: 'COM-006',
    name: '정직이사서비스',
    rating: 4.9,
    reviewCount: 645,
    location: '서울 강서구',
    experience: '13년 경력',
    completedMoves: 1780,
    specialties: ['가구배치', '보관이사'],
    thumbnail: 'https://images.unsplash.com/photo-1512918580421-e3e0e0e0c7c5?w=400&h=300&fit=crop',
  },
  {
    id: 'COM-007',
    name: '한강이사물류',
    rating: 4.7,
    reviewCount: 412,
    location: '서울 용산구',
    experience: '9년 경력',
    completedMoves: 980,
    specialties: ['대형이사', '고급가구'],
    thumbnail: 'https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?w=400&h=300&fit=crop',
  },
  {
    id: 'COM-008',
    name: '강북이사전문',
    rating: 4.4,
    reviewCount: 289,
    location: '서울 노원구',
    experience: '7년 경력',
    completedMoves: 750,
    specialties: ['빌라이사', '계단이사'],
    thumbnail: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=400&h=300&fit=crop',
  },
  {
    id: 'COM-009',
    name: '일산이사센터',
    rating: 4.8,
    reviewCount: 567,
    location: '경기 일산시',
    experience: '11년 경력',
    completedMoves: 1320,
    specialties: ['신도시', '포장이사'],
    thumbnail: 'https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?w=400&h=300&fit=crop',
  },
  {
    id: 'COM-010',
    name: '수원이사플러스',
    rating: 4.6,
    reviewCount: 398,
    location: '경기 수원시',
    experience: '8년 경력',
    completedMoves: 890,
    specialties: ['경기권', '장거리'],
    thumbnail: 'https://images.unsplash.com/photo-1464082354059-27db6ce50048?w=400&h=300&fit=crop',
  },
  {
    id: 'COM-011',
    name: '인천이사전문점',
    rating: 4.5,
    reviewCount: 324,
    location: '인천 연수구',
    experience: '10년 경력',
    completedMoves: 1150,
    specialties: ['항만이사', '해외이사'],
    thumbnail: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop',
  },
  {
    id: 'COM-012',
    name: '부천퀵이사',
    rating: 4.3,
    reviewCount: 267,
    location: '경기 부천시',
    experience: '6년 경력',
    completedMoves: 620,
    specialties: ['원룸특화', '학생이사'],
    thumbnail: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=300&fit=crop',
  },
];

const steps = [
  { label: '배치도 선택', description: '도면 선택' },
  { label: '이사 정보 입력', description: '기본 정보' },
  { label: '짐 목록 확인', description: '무게 검토' },
  { label: '견적 방식 선택', description: '역경매/직접선택' },
  { label: '최종 확인', description: '요청 완료' },
];

export default function QuoteRequest() {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedFloorPlan, setSelectedFloorPlan] = useState<string>('');
  const [isFloorPlanModalOpen, setIsFloorPlanModalOpen] = useState(false);
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [requestMethod, setRequestMethod] = useState<'reverse_auction' | 'direct_select' | ''>('');
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [showTakingItems, setShowTakingItems] = useState(false);
  const [showDisposedItems, setShowDisposedItems] = useState(false);
  const [takingItemsPage, setTakingItemsPage] = useState(1);
  const [disposedItemsPage, setDisposedItemsPage] = useState(1);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [selectedCompaniesPage, setSelectedCompaniesPage] = useState(1);
  const [hoveredCompanyId, setHoveredCompanyId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    moveType: '',
    name: '',
    phone: '',
    fromAddress: '',
    fromDetailAddress: '',
    fromFloor: '',
    toAddress: '',
    toDetailAddress: '',
    toFloor: '',
    moveDate: '',
    preferredTime: '',
    additionalRequests: '',
  });

  // Step 변경 시 페이지 최상단으로 스크롤
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentStep]);

  // 전화번호 포맷 함수 - 자동 하이픈 추가
  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/[^\d]/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 7) return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    if (numbers.length <= 11) return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7)}`;
    return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
  };

  // 전화번호 변경 핸들러
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setFormData({ ...formData, phone: formatted });
  };

  // 선택한 업체 제거 핸들러
  const handleRemoveCompany = (companyId: string) => {
    setSelectedCompanies(selectedCompanies.filter((id) => id !== companyId));
    // 페이지 조정: 현재 페이지에 아이템이 없으면 이전 페이지로
    const itemsPerPage = 2;
    const remainingItems = selectedCompanies.length - 1;
    const totalPages = Math.ceil(remainingItems / itemsPerPage);
    if (selectedCompaniesPage > totalPages && totalPages > 0) {
      setSelectedCompaniesPage(totalPages);
    }
  };

  // 층수 포맷 함수 - "층"이 없으면 추가
  const formatFloor = (floor: string) => {
    if (!floor) return '';
    const trimmed = floor.trim();
    if (trimmed.endsWith('층')) return trimmed;
    return `${trimmed}층`;
  };

  // 짐 무게 계산
  const totalWeight = SAVED_FLOOR_PLAN.inventory
    .filter((item) => item.status === 'take' && item.placed)
    .reduce((sum, item) => sum + parseFloat(item.size), 0);

  const disposedItems = SAVED_FLOOR_PLAN.inventory.filter((item) => item.status === 'disposed');
  const takingItems = SAVED_FLOOR_PLAN.inventory.filter((item) => item.status === 'take' && item.placed);

  // 페이지네이션 설정
  const ITEMS_PER_PAGE = 5;
  const takingItemsTotalPages = Math.ceil(takingItems.length / ITEMS_PER_PAGE);
  const disposedItemsTotalPages = Math.ceil(disposedItems.length / ITEMS_PER_PAGE);
  
  const paginatedTakingItems = takingItems.slice(
    (takingItemsPage - 1) * ITEMS_PER_PAGE,
    takingItemsPage * ITEMS_PER_PAGE
  );
  
  const paginatedDisposedItems = disposedItems.slice(
    (disposedItemsPage - 1) * ITEMS_PER_PAGE,
    disposedItemsPage * ITEMS_PER_PAGE
  );

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    // 견적 요청 제출
    console.log('견적 요청 제출:', { ...formData, floorPlan: SAVED_FLOOR_PLAN });
    // 완료 모달 표시
    setIsCompleteModalOpen(true);
  };

  const handleConfirmComplete = () => {
    // 마이페이지로 이동
    window.location.href = '/mypage';
  };

  const isStep2Complete = formData.name && formData.phone && formData.moveType && formData.fromAddress && formData.toAddress && formData.moveDate;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header />

      {/* 배치도 선택 모달 */}
      <FloorPlanModal
        isOpen={isFloorPlanModalOpen}
        onClose={() => setIsFloorPlanModalOpen(false)}
        floorPlans={MOCK_FLOOR_PLANS}
        selectedId={selectedFloorPlan}
        onSelect={(id) => setSelectedFloorPlan(id)}
      />

      {/* 업체 선택 모달 */}
      <CompanySelectModal
        isOpen={isCompanyModalOpen}
        onClose={() => setIsCompanyModalOpen(false)}
        companies={MOCK_COMPANIES}
        selectedIds={selectedCompanies}
        onToggleSelect={(id) => {
          if (selectedCompanies.includes(id)) {
            setSelectedCompanies(selectedCompanies.filter((c) => c !== id));
          } else {
            setSelectedCompanies([...selectedCompanies, id]);
          }
        }}
      />

      <div className="max-w-6xl mx-auto px-6 py-12 mt-16">
        {/* Progress Bar */}
        <div className="mb-12">
          <SSoKProgressBar steps={steps} currentStep={currentStep} />
        </div>

        {/* Step 1: 배치도 선택 */}
        {currentStep === 1 && (
          <div key="step1">
              <Step1FloorPlanSelection
                selectedFloorPlan={selectedFloorPlan}
                floorPlans={MOCK_FLOOR_PLANS}
                onOpenModal={() => setIsFloorPlanModalOpen(true)}
                onNext={handleNext}
                onBack={onBack}
              />
            </div>
        )}

        {/* Step 2: 이사 정보 입력 */}
        {currentStep === 2 && (
            <div
              key="step2"
              className="space-y-6"
            >
              {/* 헤더 */}
              <div className="text-center mb-8">
                <h1
                  className="text-[#1E293B] mb-3"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  이사 정보를 입력해주세요
                </h1>
                <p
                  className="text-[#64748B]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  정확한 정보를 입력하면 더 정확한 견적을 받을 수 있습니다
                </p>
              </div>

              {/* 연락처 정보 */}
              <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                <label
                  className="block text-[#1E293B] mb-4"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <User className="w-5 h-5 inline mr-2 text-[#6366F1]" />
                  연락처 정보
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="이름"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  />
                  <input
                    type="tel"
                    placeholder="연락처 (예: 01012345678)"
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    maxLength={13}
                    className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  />
                </div>
              </div>

              {/* 이사 유형 */}
              <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                <label
                  className="block text-[#1E293B] mb-4"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <Home className="w-5 h-5 inline mr-2 text-[#6366F1]" />
                  이사 유형
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {['원룸', '오피스텔', '아파트', '투룸 이상'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setFormData({ ...formData, moveType: type })}
                      className={`py-4 px-6 rounded-xl border-2 transition-all ${
                        formData.moveType === type
                          ? 'bg-[#6366F1] border-[#6366F1] text-white'
                          : 'bg-white border-[#E2E8F0] text-[#1E293B] hover:border-[#6366F1]'
                      }`}
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* 출발지 */}
              <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                <label
                  className="block text-[#1E293B] mb-4"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <MapPin className="w-5 h-5 inline mr-2 text-[#6366F1]" />
                  출발지
                </label>
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      placeholder="주소를 입력하세요"
                      value={formData.fromAddress}
                      onChange={(e) => setFormData({ ...formData, fromAddress: e.target.value })}
                      className="flex-1 px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    />
                    <button
                      type="button"
                      className="px-6 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all flex items-center gap-2 whitespace-nowrap"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      <Search className="w-4 h-4" />
                      주소 검색
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="상세 주소를 입력하세요"
                      value={formData.fromDetailAddress}
                      onChange={(e) => setFormData({ ...formData, fromDetailAddress: e.target.value })}
                      className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    />
                    <input
                      type="text"
                      placeholder="층수"
                      value={formData.fromFloor}
                      onChange={(e) => setFormData({ ...formData, fromFloor: e.target.value })}
                      className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    />
                  </div>
                </div>
              </div>

              {/* 도착지 */}
              <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                <label
                  className="block text-[#1E293B] mb-4"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <Building2 className="w-5 h-5 inline mr-2 text-[#6366F1]" />
                  도착지
                </label>
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      placeholder="주소를 입력하세요"
                      value={formData.toAddress}
                      onChange={(e) => setFormData({ ...formData, toAddress: e.target.value })}
                      className="flex-1 px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    />
                    <button
                      type="button"
                      className="px-6 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all flex items-center gap-2 whitespace-nowrap"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      <Search className="w-4 h-4" />
                      주소 검색
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="상세 주소를 입력하세요"
                      value={formData.toDetailAddress}
                      onChange={(e) => setFormData({ ...formData, toDetailAddress: e.target.value })}
                      className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    />
                    <input
                      type="text"
                      placeholder="층수"
                      value={formData.toFloor}
                      onChange={(e) => setFormData({ ...formData, toFloor: e.target.value })}
                      className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    />
                  </div>
                </div>
              </div>

              {/* 이사 날짜 및 시간 */}
              <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                <label
                  className="block text-[#1E293B] mb-4"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <Calendar className="w-5 h-5 inline mr-2 text-[#6366F1]" />
                  이사 날짜 및 희망 시간
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="date"
                    value={formData.moveDate}
                    onChange={(e) => setFormData({ ...formData, moveDate: e.target.value })}
                    className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  />
                  <input
                    type="text"
                    placeholder="예: 오전 9시"
                    value={formData.preferredTime}
                    onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                    className="px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  />
                </div>
              </div>

              {/* 추가 요청사항 */}
              <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                <label
                  className="block text-[#1E293B] mb-4"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <FileText className="w-5 h-5 inline mr-2 text-[#6366F1]" />
                  추가 요청사항 (선택)
                </label>
                <textarea
                  placeholder="특별히 요청하실 사항이 있으면 입력해주세요"
                  value={formData.additionalRequests}
                  onChange={(e) => setFormData({ ...formData, additionalRequests: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors resize-none"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                />
              </div>

              {/* 버튼 */}
              <div className="flex justify-between pt-6">
                <button
                  onClick={handlePrev}
                  className="px-6 py-3 bg-white text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:border-[#6366F1] transition-all"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <ArrowLeft className="w-5 h-5 inline mr-2" />
                  이전
                </button>
                <button
                  onClick={handleNext}
                  disabled={!isStep2Complete}
                  className={`px-8 py-3 rounded-xl transition-all ${
                    isStep2Complete
                      ? 'bg-[#6366F1] text-white hover:bg-[#5558E3] shadow-lg'
                      : 'bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                  }`}
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  다음
                  <ChevronRight className="w-5 h-5 inline ml-2" />
                </button>
              </div>
            </div>
        )}

        {/* Step 3: 짐 목록 확인 */}
        {currentStep === 3 && (
            <div
              key="step3"
              className="space-y-6"
            >
              {/* 헤더 */}
              <div className="text-center mb-8">
                <h1
                  className="text-[#1E293B] mb-3"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  짐 목록을 확인해주세요
                </h1>
                <p
                  className="text-[#64748B]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {SAVED_FLOOR_PLAN.name}에서 저장한 짐 목록입니다
                </p>
              </div>

              {/* 총 무게 요약 */}
              <div className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/80 mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                       이삿짐 무게
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {totalWeight.toFixed(1)}
                      </span>
                      <span className="text-xl" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        CBM
                      </span>
                    </div>
                  </div>
                  <div className="w-20 h-20 rounded-xl bg-white/20 flex items-center justify-center">
                    <Weight className="w-10 h-10" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/20">
                  <div>
                    <p className="text-white/80 text-sm mb-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      가져갈 짐
                    </p>
                    <p className="text-2xl" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      {takingItems.length}개
                    </p>
                  </div>
                  <div>
                    <p className="text-white/80 text-sm mb-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      폐기할 짐
                    </p>
                    <p className="text-2xl" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      {disposedItems.length}개
                    </p>
                  </div>
                </div>
              </div>

              {/* 가져갈 짐 목록 */}
              <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                <h2
                  className="text-[#1E293B] mb-4 flex items-center gap-2"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <Truck className="w-6 h-6 text-[#6366F1]" />
                  가져갈 짐 ({takingItems.length}개)
                </h2>
                <div className="space-y-3">
                  {takingItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center"
                            style={{ backgroundColor: `${item.color}20`, border: `2px solid ${item.color}` }}
                          >
                            <Icon className="w-6 h-6" style={{ color: item.color }} />
                          </div>
                          <div>
                            <p className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                              {item.name}
                            </p>
                            <p className="text-[#64748B] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                              {item.category}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            {item.size} CBM
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 폐기할 짐 목�� */}
              {disposedItems.length > 0 && (
                <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                  <h2
                    className="text-[#1E293B] mb-4 flex items-center gap-2"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    <Package className="w-6 h-6 text-[#64748B]" />
                    폐기할 짐 ({disposedItems.length}개)
                  </h2>
                  <div className="space-y-3">
                    {disposedItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] opacity-60"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-[#64748B]/20 border-2 border-[#64748B] flex items-center justify-center">
                              <Icon className="w-6 h-6 text-[#64748B]" />
                            </div>
                            <div>
                              <p className="text-[#64748B] line-through" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                {item.name}
                              </p>
                              <p className="text-[#94A3B8] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                {item.category}
                              </p>
                            </div>
                          </div>
                          <div className="px-3 py-1 bg-[#64748B]/10 rounded-lg">
                            <p className="text-[#64748B] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                              폐기
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 안내 */}
              <div className="bg-[#6366F1]/5 border border-[#6366F1]/20 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-[#6366F1] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      💡 확인해주세요
                    </p>
                    <ul className="text-[#64748B] text-sm space-y-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      <li>• 무게는 CBM(입방미터) 단위로 계산됩니다</li>
                      <li>• 폐기할 짐은 견적에 포함되지 않습니다</li>
                      <li>• 정확한 무게는 업체 방문 시 최종 확정됩니다</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* 버튼 */}
              <div className="flex justify-between pt-6">
                <button
                  onClick={handlePrev}
                  className="px-6 py-3 bg-white text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:border-[#6366F1] transition-all"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <ArrowLeft className="w-5 h-5 inline mr-2" />
                  이전
                </button>
                <button
                  onClick={handleNext}
                  className="px-8 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all shadow-lg"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  다음
                  <ChevronRight className="w-5 h-5 inline ml-2" />
                </button>
              </div>
            </div>
        )}

        {/* Step 4: 견적 방식 선택 */}
          {currentStep === 4 && (
            <div
              key="step4"
              className="space-y-6"
            >
              {/* 헤더 */}
              <div className="text-center mb-8">
                <h1
                  className="text-[#1E293B] mb-3"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  견적 방식을 선택해주세요
                </h1>
                <p
                  className="text-[#64748B]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  역경매와 직접선택, 두 가지 방법 중 원하는 방식으로 이용하세요
                </p>
              </div>

              {/* Twin Cards */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* 역경매 카드 */}
                <motion.button
                  onClick={() => setRequestMethod('reverse_auction')}
                  whileHover={{ y: -8 }}
                  className={`group relative bg-white rounded-xl shadow-lg overflow-hidden transition-all ${
                    requestMethod === 'reverse_auction' ? 'ring-2 ring-[#6366F1]' : ''
                  }`}
                >
                  {/* Gradient Border Effect */}
                  {requestMethod === 'reverse_auction' && (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1] to-[#818CF8] opacity-100 p-[2px] rounded-xl">
                      <div className="absolute inset-[2px] bg-white rounded-xl" />
                    </div>
                  )}

                  <div className="relative p-8">
                    {/* Icon */}
                    <div className="w-16 h-16 bg-gradient-to-br from-[#6366F1] to-[#818CF8] rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                      <Sparkles className="w-8 h-8 text-white" strokeWidth={2} />
                    </div>

                    {/* Badge */}
                    <div className="inline-block px-4 py-1 bg-[#6366F1]/10 rounded-xl mb-4">
                      <span
                        className="text-sm text-[#6366F1]"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        추천
                      </span>
                    </div>

                    {/* Title */}
                    <h3
                      className="text-2xl text-[#1E293B] mb-4 text-left"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      역경매 방식
                    </h3>

                    {/* Description */}
                    <p className="text-[#64748B] mb-6 leading-relaxed text-left">
                      여러 업체로부터 견적을 받아 비교하고 선택하세요. 
                      경쟁을 통해 더 좋은 조건을 찾을 수 있습니다.
                    </p>

                    {/* Features */}
                    <ul className="space-y-3 text-left">
                      {[
                        '다수 업체 견적 비교',
                        '최저가 찾기 가능',
                        '투명한 가격 경쟁',
                      ].map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-3">
                          <div className="w-5 h-5 rounded-full bg-[#6366F1]/10 flex items-center justify-center flex-shrink-0">
                            <Check className="w-3 h-3 text-[#6366F1]" strokeWidth={3} />
                          </div>
                          <span className="text-[#64748B] text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.button>

                {/* 직접선택 카드 */}
                <motion.button
                  onClick={() => setRequestMethod('direct_select')}
                  whileHover={{ y: -8 }}
                  className={`group relative bg-white rounded-xl shadow-lg overflow-hidden transition-all ${
                    requestMethod === 'direct_select' ? 'ring-2 ring-[#6366F1]' : ''
                  }`}
                >
                  {/* Gradient Border Effect */}
                  {requestMethod === 'direct_select' && (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1] to-[#818CF8] opacity-100 p-[2px] rounded-xl">
                      <div className="absolute inset-[2px] bg-white rounded-xl" />
                    </div>
                  )}

                  <div className="relative p-8">
                    {/* Icon */}
                    <div className="w-16 h-16 bg-gradient-to-br from-[#10B981] to-[#14B8A6] rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                      <Target className="w-8 h-8 text-white" strokeWidth={2} />
                    </div>

                    {/* Spacer for alignment */}
                    <div className="h-8 mb-4" />

                    {/* Title */}
                    <h3
                      className="text-2xl text-[#1E293B] mb-4 text-left"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      직접 선택 방식
                    </h3>

                    {/* Description */}
                    <p className="text-[#64748B] mb-6 leading-relaxed text-left">
                      원하는 특정 업체를 선택해 견적을 요청하세요. 
                      신뢰하는 업체와 빠르게 거래할 수 있습니다.
                    </p>

                    {/* Features */}
                    <ul className="space-y-3 text-left">
                      {[
                        '원하는 업체 직접 선택',
                        '빠른 진행 가능',
                        '신뢰 기반 거래',
                      ].map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-3">
                          <div className="w-5 h-5 rounded-full bg-[#10B981]/10 flex items-center justify-center flex-shrink-0">
                            <Check className="w-3 h-3 text-[#10B981]" strokeWidth={3} />
                          </div>
                          <span className="text-[#64748B] text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.button>
              </div>

              {/* 직접 선택 방식일 때 업체 선택 UI */}
              {requestMethod === 'direct_select' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]"
                >
                  {/* 헤더 */}
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      원하는 업체 선택 (최소 1개)
                    </h3>
                    <button
                      onClick={() => setIsCompanyModalOpen(true)}
                      className="px-4 py-2 bg-white text-[#6366F1] rounded-xl border-2 border-[#6366F1] hover:bg-[#6366F1] hover:text-white transition-all flex items-center gap-2"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      <Building2 className="w-4 h-4" />
                      업체 선택하기
                    </button>
                  </div>

                  {/* 선택된 업체 표시 또는 빈 상태 */}
                  {selectedCompanies.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      {MOCK_COMPANIES.filter((c) => selectedCompanies.includes(c.id)).map((company) => (
                        <div
                          key={company.id}
                          className={`relative p-4 bg-[#F8FAFC] rounded-xl border-2 group transition-colors ${
                            hoveredCompanyId === company.id ? 'border-red-500' : 'border-[#6366F1]'
                          }`}
                          onMouseEnter={() => setHoveredCompanyId(company.id)}
                          onMouseLeave={() => setHoveredCompanyId(null)}
                        >
                          {/* 선택 체크 표시 - 호버 시 숨김 */}
                          {hoveredCompanyId !== company.id && (
                            <div className="absolute top-3 right-3 w-6 h-6 bg-[#6366F1] rounded-full flex items-center justify-center">
                              <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                            </div>
                          )}

                          {/* X 버튼 - 호버 시 표시 */}
                          {hoveredCompanyId === company.id && (
                            <motion.button
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              onClick={() => handleRemoveCompany(company.id)}
                              className="absolute top-3 right-3 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors shadow-lg z-10"
                            >
                              <X className="w-3.5 h-3.5" />
                            </motion.button>
                          )}

                          <div className="flex items-start gap-3">
                            <img
                              src={company.thumbnail}
                              alt={company.name}
                              className="w-12 h-12 rounded-xl object-cover"
                            />
                            <div className="flex-1 pr-6">
                              <p className="text-[#1E293B] mb-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                {company.name}
                              </p>
                              <div className="flex items-center gap-1.5 mb-1">
                                <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                                <span className="text-sm text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                  {company.rating} ({company.reviewCount})
                                </span>
                              </div>
                              <p className="text-xs text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                {company.location}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-[#F8FAFC] rounded-xl border-2 border-dashed border-[#E2E8F0]">
                      <div className="w-16 h-16 rounded-xl bg-white border-2 border-[#E2E8F0] flex items-center justify-center mx-auto mb-4">
                        <Building2 className="w-8 h-8 text-[#64748B]" />
                      </div>
                      <p className="text-[#64748B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        아직 선택된 업체가 없습니다
                      </p>
                      <p className="text-[#94A3B8] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        업체 선택하기 버튼을 눌러 원하는 업체를 선택하세요
                      </p>
                    </div>
                  )}

                  {/* 경고 메시지 */}
                  {selectedCompanies.length > 0 && (
                    <div className="bg-[#F59E0B]/5 border border-[#F59E0B]/20 rounded-xl p-4">
                      <div className="flex items-start gap-3">
                        <Info className="w-5 h-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
                        <p className="text-[#92400E] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                          업체를 선택하면 선택된 업체에게만 견적 요청이 전송됩니다.
                        </p>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* 버튼 */}
              <div className="flex justify-between pt-6">
                <button
                  onClick={handlePrev}
                  className="px-6 py-3 bg-white text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:border-[#6366F1] transition-all"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <ArrowLeft className="w-5 h-5 inline mr-2" />
                  이전
                </button>
                <button
                  onClick={handleNext}
                  disabled={!requestMethod}
                  className={`px-8 py-3 rounded-xl transition-all ${
                    requestMethod
                      ? 'bg-[#6366F1] text-white hover:bg-[#5558E3] shadow-lg'
                      : 'bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                  }`}
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  다음
                  <ChevronRight className="w-5 h-5 inline ml-2" />
                </button>
              </div>
            </div>
        )}

        {/* Step 5: 최종 확인 */}
          {currentStep === 5 && (
            <div
              key="step5"
              className="space-y-6"
            >
              {/* 헤더 */}
              <div className="text-center mb-8">
                <div className="w-20 h-20 rounded-xl bg-[#6366F1]/10 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-10 h-10 text-[#6366F1]" />
                </div>
                <h1
                  className="text-[#1E293B] mb-3"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  견적 요청 내용을 확인해주세요
                </h1>
                <p
                  className="text-[#64748B]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  모든 정보가 정확한지 최종 확인 후 요청을 전송하세요
                </p>
              </div>

              {/* 이사 정보 & 짐 정보 (상단) */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* 이사 정보 */}
                <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                  <h2
                    className="text-[#1E293B] mb-4 flex items-center gap-2"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    <Truck className="w-6 h-6 text-[#6366F1]" />
                    이사 정보
                  </h2>
                  <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
                      <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        이름
                      </span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {formData.name}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
                      <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        연락처
                      </span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {formData.phone}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
                      <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        이사 유형
                      </span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {formData.moveType}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
                      <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        이사 날짜
                      </span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {formData.moveDate}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
                      <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        희망 시간
                      </span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {formData.preferredTime || '협의'}
                      </span>
                    </div>
                    
                    {/* 출발지/도착지 개선 */}
                    <div className="pt-3 space-y-4">
                      {/* 출발지 */}
                      <div className="bg-[#F8FAFC] rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="w-5 h-5 text-[#6366F1]" />
                          <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            출발지
                          </span>
                        </div>
                        <p className="text-[#1E293B] ml-7" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                          {formData.fromAddress}
                        </p>
                        {formData.fromDetailAddress && (
                          <p className="text-[#64748B] text-sm ml-7 mt-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            {formData.fromDetailAddress}
                          </p>
                        )}
                        {formData.fromFloor && (
                          <p className="text-[#64748B] text-sm ml-7 mt-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            {formatFloor(formData.fromFloor)}
                          </p>
                        )}
                      </div>
                      
                      {/* 도착지 */}
                      <div className="bg-[#F8FAFC] rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="w-5 h-5 text-[#6366F1]" />
                          <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            도착지
                          </span>
                        </div>
                        <p className="text-[#1E293B] ml-7" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                          {formData.toAddress}
                        </p>
                        {formData.toDetailAddress && (
                          <p className="text-[#64748B] text-sm ml-7 mt-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            {formData.toDetailAddress}
                          </p>
                        )}
                        {formData.toFloor && (
                          <p className="text-[#64748B] text-sm ml-7 mt-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            {formatFloor(formData.toFloor)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 짐 정보 */}
                <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                  <h2
                    className="text-[#1E293B] mb-4 flex items-center gap-2"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    <Package className="w-6 h-6 text-[#6366F1]" />
                    짐 정보
                  </h2>
                  <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b border-[#E2E8F0]">
                      <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        총 무게
                      </span>
                      <span className="text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {totalWeight.toFixed(1)} CBM
                      </span>
                    </div>

                    {/* 가져갈 짐 드롭다운 */}
                    <div className="border-b border-[#E2E8F0]">
                      <button
                        onClick={() => {
                          setShowTakingItems(!showTakingItems);
                          if (!showTakingItems) setTakingItemsPage(1);
                        }}
                        className="w-full flex justify-between items-center py-2 hover:bg-[#F8FAFC] transition-colors rounded-lg px-2"
                      >
                        <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                          가져갈 짐
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            {takingItems.length}개
                          </span>
                          {showTakingItems ? (
                            <ChevronUp className="w-4 h-4 text-[#64748B]" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-[#64748B]" />
                          )}
                        </div>
                      </button>
                      
                      {showTakingItems && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="pl-4 pr-2 pb-3"
                        >
                          <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                            {takingItems.map((item) => {
                              const Icon = item.icon;
                              return (
                                <div
                                  key={item.id}
                                  className="flex items-center justify-between p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                                >
                                  <div className="flex items-center gap-3">
                                    <div
                                      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                                      style={{ backgroundColor: `${item.color}20`, border: `2px solid ${item.color}` }}
                                    >
                                      <Icon className="w-4 h-4" style={{ color: item.color }} />
                                    </div>
                                    <div>
                                      <p className="text-sm text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                        {item.name}
                                      </p>
                                      <p className="text-xs text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                        {item.category}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="text-sm text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                    {item.size} CBM
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </div>

                    {/* 폐기할 짐 드롭다운 */}
                    <div className="border-b border-[#E2E8F0]">
                      <button
                        onClick={() => {
                          setShowDisposedItems(!showDisposedItems);
                          if (!showDisposedItems) setDisposedItemsPage(1);
                        }}
                        className="w-full flex justify-between items-center py-2 hover:bg-[#F8FAFC] transition-colors rounded-lg px-2"
                      >
                        <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                          폐기할 짐
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            {disposedItems.length}개
                          </span>
                          {showDisposedItems ? (
                            <ChevronUp className="w-4 h-4 text-[#64748B]" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-[#64748B]" />
                          )}
                        </div>
                      </button>
                      
                      {showDisposedItems && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="pl-4 pr-2 pb-3"
                        >
                          <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                            {disposedItems.map((item) => {
                              const Icon = item.icon;
                              return (
                                <div
                                  key={item.id}
                                  className="flex items-center justify-between p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] opacity-60"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-[#64748B]/20 border-2 border-[#64748B] flex items-center justify-center flex-shrink-0">
                                      <Icon className="w-4 h-4 text-[#64748B]" />
                                    </div>
                                    <div>
                                      <p className="text-sm text-[#64748B] line-through" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                        {item.name}
                                      </p>
                                      <p className="text-xs text-[#94A3B8]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                        {item.category}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="px-2 py-1 bg-[#64748B]/10 rounded text-xs text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                    폐기
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </div>

                    <div className="flex justify-between py-2">
                      <span className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        도면 이름
                      </span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {SAVED_FLOOR_PLAN.name}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 견적 방식 & 추가 요청사항 (하단) */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* 견적 방식 */}
                <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                  <h2
                    className="text-[#1E293B] mb-4 flex items-center gap-2"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    <FileText className="w-6 h-6 text-[#6366F1]" />
                    견적 방식
                  </h2>
                  <div className="flex items-center gap-3">
                    <div className="px-4 py-2 bg-[#6366F1]/10 rounded-lg border border-[#6366F1]/20">
                      <span className="text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {requestMethod === 'reverse_auction' ? '🎯 역경매 방식' : '👥 직접 선택 방식'}
                      </span>
                    </div>
                    {requestMethod === 'direct_select' && selectedCompanies.length > 0 && (
                      <span className="text-[#64748B] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {selectedCompanies.length}개 업체 선택됨
                      </span>
                    )}
                  </div>
                  
                  {/* 직접 선택 시 선택한 업체 목록 with 화살표 네비게이션 */}
                  {requestMethod === 'direct_select' && selectedCompanies.length > 0 && (() => {
                    const itemsPerPage = 2;
                    const totalPages = Math.ceil(selectedCompanies.length / itemsPerPage);
                    const startIndex = (selectedCompaniesPage - 1) * itemsPerPage;
                    const endIndex = startIndex + itemsPerPage;
                    const currentCompanies = selectedCompanies.slice(startIndex, endIndex);
                    
                    return (
                      <div className="mt-4 relative flex items-center gap-3">
                        {/* 왼쪽 화살표 */}
                        {totalPages > 1 && (
                          <button
                            onClick={() => setSelectedCompaniesPage(prev => Math.max(1, prev - 1))}
                            disabled={selectedCompaniesPage === 1}
                            className={`flex-shrink-0 p-2 rounded-full transition-all ${
                              selectedCompaniesPage === 1
                                ? 'bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed opacity-50'
                                : 'bg-[#E2E8F0] text-[#64748B] hover:bg-[#6366F1] hover:text-white hover:scale-110'
                            }`}
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                        )}
                        
                        {/* 업체 카드 그리드 */}
                        <div className="flex-1 grid grid-cols-2 gap-3">
                          {currentCompanies.map((companyId) => {
                            const company = MOCK_COMPANIES.find(c => c.id === companyId);
                            if (!company) return null;
                            return (
                              <div
                                key={company.id}
                                className={`relative p-3 bg-[#F8FAFC] rounded-lg border flex items-center gap-2 group transition-colors ${
                                  hoveredCompanyId === company.id ? 'border-red-500' : 'border-[#E2E8F0]'
                                }`}
                                onMouseEnter={() => setHoveredCompanyId(company.id)}
                                onMouseLeave={() => setHoveredCompanyId(null)}
                              >
                                <Building2 className="w-4 h-4 text-[#6366F1] flex-shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-sm text-[#1E293B] truncate" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                    {company.name}
                                  </p>
                                  <p className="text-xs text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                    ⭐ {company.rating}
                                  </p>
                                </div>
                                {/* X 버튼 - 호버 시 표시 */}
                                {hoveredCompanyId === company.id && (
                                  <motion.button
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    onClick={() => handleRemoveCompany(company.id)}
                                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors shadow-lg z-10"
                                  >
                                    <X className="w-3 h-3" />
                                  </motion.button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        
                        {/* 오른쪽 화살표 */}
                        {totalPages > 1 && (
                          <button
                            onClick={() => setSelectedCompaniesPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={selectedCompaniesPage === totalPages}
                            className={`flex-shrink-0 p-2 rounded-full transition-all ${
                              selectedCompaniesPage === totalPages
                                ? 'bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed opacity-50'
                                : 'bg-[#E2E8F0] text-[#64748B] hover:bg-[#6366F1] hover:text-white hover:scale-110'
                            }`}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })()}
                </div>

                {/* 추가 요청사항 */}
                <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                  <h2
                    className="text-[#1E293B] mb-4 flex items-center gap-2"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    <FileText className="w-5 h-5 text-[#6366F1]" />
                    추가 요청사항
                  </h2>
                  {formData.additionalRequests ? (
                    <p className="text-[#64748B] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      {formData.additionalRequests}
                    </p>
                  ) : (
                    <p className="text-[#94A3B8] text-sm italic" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      작성된 추가 요청사항이 없습니다.
                    </p>
                  )}
                </div>
              </div>

              {/* 안내 */}
              <div className="bg-[#6366F1]/5 border border-[#6366F1]/20 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-[#6366F1] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      💡 견적 요청 후 안내
                    </p>
                    <ul className="text-[#64748B] text-sm space-y-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                      <li>• 여러 업체에서 24시간 내에 견적을 보내드립니다</li>
                      <li>• 견적이 도착하면 알림을 받으실 수 있습니다</li>
                      <li>• 마이페이지에서 진행 상황을 확인하세요</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* 버튼 */}
              <div className="flex justify-between pt-6">
                <button
                  onClick={handlePrev}
                  className="px-6 py-3 bg-white text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:border-[#6366F1] transition-all"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <ArrowLeft className="w-5 h-5 inline mr-2" />
                  이전
                </button>
                <button
                  onClick={handleSubmit}
                  className="px-8 py-3 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white rounded-xl hover:shadow-xl transition-all shadow-lg"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <CheckCircle2 className="w-5 h-5 inline mr-2" />
                  견적 요청 완료하기
                </button>
              </div>
            </div>
          )}
      </div>

      {currentStep === 5 && <Footer />}

      {/* 견적 요청 완료 모달 */}
      <AnimatePresence>
        {isCompleteModalOpen && (
          <>
            {/* 백드롭 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCompleteModalOpen(false)}
              className="fixed inset-0 bg-black/50 z-50"
            />

            {/* 모달 */}
            <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white rounded-xl p-8 max-w-md w-full shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                {/* 아이콘 */}
                <div className="flex justify-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-12 h-12 text-white" />
                  </div>
                </div>

                {/* 제목 */}
                <h2
                  className="text-center text-[#1E293B] mb-3"
                  style={{ fontFamily: 'GmarketSans, sans-serif', fontSize: '24px' }}
                >
                  요청이 완료되었습니다!
                </h2>

                {/* 설명 */}
                <p
                  className="text-center text-[#64748B] mb-8"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  견적 요청이 성공적으로 제출되었습니다.
                  <br />
                  마이페이지에서 진행 상황을 확인하세요.
                </p>

                {/* 버튼 */}
                <button
                  onClick={handleConfirmComplete}
                  className="w-full py-4 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white rounded-xl hover:shadow-xl transition-all shadow-lg"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  마이페이지로 이동
                </button>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function onBack() {
  // 이전 페이지로 돌아가기
  window.history.back();
}