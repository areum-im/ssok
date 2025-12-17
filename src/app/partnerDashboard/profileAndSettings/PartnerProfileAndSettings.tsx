import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Star,
  Shield,
  MapPin,
  Phone,
  Mail,
  Clock,
  Package,
  Truck,
  Users,
  CheckCircle2,
  Award,
  Settings,
  Edit2,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Bell,
  Lock,
  Smartphone,
  CreditCard,
  Trash2,
  Download,
  Upload,
  FileText,
  Image as ImageIcon,
  Percent,
  AlertTriangle,
  UserX,
  Plus,
  Eye
} from 'lucide-react';
import { SSoKCard } from '@/components/SSoKCard';
import { SSoKButton } from '@/components/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';
import PartnerHeader from '@/components/PartnerHeader';

interface PartnerProfileAndSettingsProps {
  onNavigate: (page: string) => void;
  initialSection?: 'profile' | 'settings';
}

export default function PartnerProfileAndSettings({ onNavigate, initialSection = 'profile' }: PartnerProfileAndSettingsProps) {
  const [activeSection, setActiveSection] = useState<'profile' | 'settings'>(initialSection);
  const [activeTab, setActiveTab] = useState<'info' | 'service'>('info');
  const [activeSettingsTab, setActiveSettingsTab] = useState<'notifications' | 'security' | 'account' | 'payment'>('notifications');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedDocumentType, setSelectedDocumentType] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // 알림 설정 상태
  const [notifications, setNotifications] = useState({
    newQuoteRequest: true,
    quoteAccepted: true,
    quoteRejected: false,
    newMessage: true,
    newReview: true,
    paymentReceived: true,
    systemUpdate: false,
    marketingEmail: false,
    pushNotification: true,
    emailNotification: true,
    smsNotification: false
  });

  // 계정 설정 상태
  const [accountSettings, setAccountSettings] = useState({
    autoResponse: true,
    autoResponseMessage: '견적 요청 감사합니다. 검토 후 빠른 시일 내에 답변드리겠습니다.',
    businessHoursStart: '08:00',
    businessHoursEnd: '20:00',
    weekendHoursStart: '09:00',
    weekendHoursEnd: '18:00',
    closedDays: ['일요일']
  });

  // 요금 정책 설정
  const [pricingSettings, setPricingSettings] = useState({
    minimumCharge: '100000',
    cancellationFee: '20',
    urgentServiceFee: '30',
    weekendSurcharge: '10'
  });

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const weekdays = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'];

  // 서류 업로드 핸들러
  const documentTypes = [
    { value: 'business', label: '사업자등록증' },
    { value: 'transport', label: '화물운송업 허가증' },
    { value: 'insurance', label: '보험가입증명서' },
    { value: 'certification', label: '기타 인증서' }
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleUploadSubmit = () => {
    if (selectedFile && selectedDocumentType) {
      // 실제 업로드 로직 구현
      console.log('Uploading:', selectedFile.name, 'as', selectedDocumentType);
      // 업로드 완료 후 모달 닫기
      setIsUploadModalOpen(false);
      setSelectedFile(null);
      setSelectedDocumentType('');
    }
  };

  // Mock Data
  const partnerData = {
    id: 'P001',
    name: '믿음이사',
    logo: '🏠',
    rating: 4.9,
    reviewCount: 342,
    completedMoves: 1247,
    yearsInBusiness: 20,
    responseRate: 98,
    avgResponseTime: '2시간',
    phone: '02-1234-5678',
    email: 'mideum@moving.com',
    businessHours: '평일 08:00 - 20:00 / 주말 09:00 - 18:00',
    address: '서울특별시 강남구 테헤란로 123',
    businessNumber: '123-45-67890',
    ownerName: '김믿음', // 비공개 - 대표자명
    detailedAddress: '서울특별시 강남구 테헤란로 123, 믿음빌딩 3층', // 비공개 - 상세 주소
    detailedEmail: 'admin@mideum-moving.com', // 비공개 - 상세 이메일
    introduction: '믿음이사는 20년의 노하우로 고객님의 소중한 짐을 안전하게 운반합니다. 전문 포장 자재 사용, 보험 가입, 숙련된 인력으로 믿을 수 있는 이사 서비스를 제공합니다.',
    isCertified: true,
    isHot: true,
    services: ['포장이사', '일반이사', '원룸이사', '사무실이사', '보관이사'],
    additionalServices: ['전문 포장', '청소 서비스', '가전 설치', '폐기물 처리', '보관 서비스', '피아노 운반'], // 추가 서비스
    regionGroups: [
      {
        area: '서울',
        count: 4,
        districts: ['강남구', '서초구', '송파구', '강동구']
      },
      {
        area: '경기',
        count: 3,
        districts: ['성남시', '용인시', '하남시']
      }
    ],
    features: [
      { icon: Shield, title: '손해보험 가입', description: '최대 5,000만원 보상' },
      { icon: Truck, title: '다양한 차량 보유', description: '1톤~5톤 트럭 완비' },
      { icon: Users, title: '숙련된 인력', description: '평균 경력 10년 이상' },
      { icon: Package, title: '전문 포장 자재', description: '친환경 포장 재료 사용' }
    ],
    certificationsWithDate: [
      { name: '손해배상책임보험 가입', date: '2023.01.15', renewal: '매년 갱신' },
      { name: '화물운송업 허가', date: '2020.03.20', renewal: '3년마다 갱신' },
      { name: 'ISO 9001 인증', date: '2021.06.10', renewal: '3년마다 갱신' },
      { name: '우수 이사업체 인증', date: '2024.02.05', renewal: '2년마다 갱신' }
    ],
    vehicles: [
      { type: '1톤 트럭', count: 3 },
      { type: '2.5톤 트럭', count: 5 },
      { type: '5톤 트럭', count: 2 }
    ],
    // 포트폴리오 (완료 사례) - 공개
    portfolio: [
      {
        id: 1,
        title: '강남 아파트 → 송파 아파트',
        type: '포장이사',
        size: '32평',
        date: '2024.12.10',
        rating: 5.0,
        review: '꼼꼼하고 친절한 서비스 감사합니다!',
        imageUrl: 'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=400&h=300&fit=crop'
      },
      {
        id: 2,
        title: '서초 오피스텔 → 분당 아파트',
        type: '일반이사',
        size: '18평',
        date: '2024.12.05',
        rating: 4.8,
        review: '빠르고 안전한 이사였습니다.',
        imageUrl: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&h=300&fit=crop'
      },
      {
        id: 3,
        title: '용산 원룸 → 마포 원룸',
        type: '원룸이사',
        size: '10평',
        date: '2024.11.28',
        rating: 5.0,
        review: '가격도 합리적이고 만족스러웠어요!',
        imageUrl: 'https://images.unsplash.com/photo-1556912173-46c336c7fd55?w=400&h=300&fit=crop'
      }
    ],
    faqs: [
      {
        question: '포장이사와 일반이사의 차이는 무엇인가요?',
        answer: '포장이사는 짐 싸기부터 운반, 정리까지 모두 진행하며, 일반이사는 고객님이 직접 짐을 싸시고 저희가 운반만 담당합니다. 포장이사의 경우 전문 포장 자재를 사용하여 파손 위험을 최소화합니다.'
      },
      {
        question: '견적은 어떻게 받나요?',
        answer: '온라인으로 견적 요청하시거나 전화 상담이 가능합니다. 정확한 견적을 위해 현장 방문 견적을 권장드리며, 방문 견적은 무료로 진행됩니다.'
      },
      {
        question: '주말이나 공휴일에도 이사가 가능한가요?',
        answer: '네, 주말과 공휴일에도 이사 서비스를 제공합니다. 다만 주말의 경우 평일보다 예약이 빠르게 마감되므로 최소 2주 전 예약을 권장드립니다.'
      }
    ],
    // 비공개 - 수수료율
    commissionRate: 8.5,
    // 비공개 - 인증서류
    documents: [
      { name: '사업자등록증', uploadDate: '2023.01.10', status: '승인' },
      { name: '화물운송업 허가증', uploadDate: '2023.01.12', status: '승인' },
      { name: '보험가입증명서', uploadDate: '2023.01.15', status: '승인' }
    ]
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-28">
        {/* 프로필 헤더 (상단 고정) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <SSoKCard>
            <div className="flex flex-col lg:flex-row gap-6">
              {/* 좌측: 로고 및 기본 정보 */}
              <div className="flex flex-col md:flex-row gap-6 flex-1">
                {/* 로고 */}
                <div className="relative">
                  <div className="w-32 h-32 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center text-6xl flex-shrink-0 shadow-lg">
                    {partnerData.logo}
                  </div>
                  <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center text-[#6366F1] hover:bg-[#F8FAFC] transition-colors border border-[#E2E8F0]">
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>

                {/* 업체 정보 */}
                <div className="flex-1 min-w-0">
                  <div className="mb-3">
                    <div className="flex items-center flex-wrap gap-2 mb-3">
                      <h1
                        className="text-[#1E293B] text-2xl"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        {partnerData.name}
                      </h1>
                      {partnerData.isCertified && (
                        <SSoKBadge variant="primary">
                          <Shield className="w-3.5 h-3.5 mr-1" />
                          SSoK인증
                        </SSoKBadge>
                      )}
                      {partnerData.isHot && (
                        <SSoKBadge variant="warning">
                          HOT
                        </SSoKBadge>
                      )}
                    </div>

                    <div className="flex items-center flex-wrap gap-x-4 gap-y-2 mb-3">
                      <div className="flex items-center gap-1">
                        <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                        <span
                          className="text-[#1E293B] text-lg"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {partnerData.rating}
                        </span>
                        <span className="text-[#64748B] text-sm">
                          ({partnerData.reviewCount}개 리뷰)
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-[#64748B] text-sm">
                        <CheckCircle2 className="w-4 h-4 text-[#6366F1]" />
                        <span>완료 {partnerData.completedMoves}건</span>
                      </div>

                      <div className="flex items-center gap-1 text-[#64748B] text-sm">
                        <Award className="w-4 h-4 text-[#6366F1]" />
                        <span>{partnerData.yearsInBusiness}년차</span>
                      </div>
                    </div>
                  </div>

                  {/* 연락처 정보 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-3 border-t border-[#E2E8F0]">
                    <div className="flex items-center gap-2 text-[#64748B] text-sm">
                      <Phone className="w-4 h-4 text-[#6366F1]" />
                      <span>{partnerData.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#64748B] text-sm">
                      <Mail className="w-4 h-4 text-[#6366F1]" />
                      <span>{partnerData.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#64748B] text-sm">
                      <Clock className="w-4 h-4 text-[#6366F1]" />
                      <span>{partnerData.businessHours}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#64748B] text-sm">
                      <MapPin className="w-4 h-4 text-[#6366F1]" />
                      <span>{partnerData.address}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 우측: 통계 카드 */}
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 lg:w-48">
                <div className="p-4 bg-[#F8FAFC] rounded-xl text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <MessageCircle className="w-4 h-4 text-[#6366F1]" />
                    <span className="text-[#64748B] text-sm">응답률</span>
                  </div>
                  <p className="text-[#6366F1] text-2xl" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    {partnerData.responseRate}%
                  </p>
                </div>
                <div className="p-4 bg-[#F8FAFC] rounded-xl text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Clock className="w-4 h-4 text-[#6366F1]" />
                    <span className="text-[#64748B] text-sm">평균 응답</span>
                  </div>
                  <p className="text-[#6366F1] text-2xl" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    {partnerData.avgResponseTime}
                  </p>
                </div>
              </div>
            </div>
          </SSoKCard>
        </motion.div>

        {/* 좌측 사이드바 + 메인 컨텐츠 레이아웃 */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* 좌측 사이드바 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="lg:w-64 flex-shrink-0"
          >
            <SSoKCard className="sticky top-32">
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveSection('profile')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${activeSection === 'profile'
                    ? 'bg-[#6366F1] text-white shadow-lg shadow-[#6366F1]/30'
                    : 'text-[#64748B] hover:bg-[#F8FAFC]'
                    }`}
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <Building2 className="w-5 h-5" />
                  <span>내 정보</span>
                </button>
                <button
                  onClick={() => setActiveSection('settings')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${activeSection === 'settings'
                    ? 'bg-[#6366F1] text-white shadow-lg shadow-[#6366F1]/30'
                    : 'text-[#64748B] hover:bg-[#F8FAFC]'
                    }`}
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <Settings className="w-5 h-5" />
                  <span>설정</span>
                </button>
              </nav>
            </SSoKCard>
          </motion.div>

          {/* 메인 컨텐츠 */}
          <div className="flex-1 min-w-0">
            {/* 내 정보 섹션 */}
            {activeSection === 'profile' && (
              <>
                {/* 탭 메뉴 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                  className="mb-6"
                >
                  <div className="flex gap-2 bg-white rounded-xl p-2 shadow-sm border border-[#E2E8F0]">
                    {[
                      { id: 'info', label: '기본 정보', icon: Building2 },
                      { id: 'service', label: '서비스 정보', icon: Package }
                    ].map(tab => (
                      <motion.button
                        key={tab.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl transition-all ${activeTab === tab.id
                          ? 'bg-[#6366F1] text-white shadow-lg shadow-[#6366F1]/30'
                          : 'text-[#64748B] hover:bg-[#F8FAFC]'
                          }`}
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        <tab.icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>

                {/* 탭 컨텐츠 */}
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* 기본 정보 탭 */}
                  {activeTab === 'info' && (
                    <div className="space-y-6">
                      {/* 업체 소개 & 영업시간 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* 업체 소개 */}
                        <SSoKCard>
                          <div className="flex items-center justify-between mb-4">
                            <h2
                              className="text-[#1E293B] text-xl"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              업체 소개
                            </h2>
                            <SSoKButton variant="ghost">
                              <Edit2 className="w-4 h-4 mr-1.5" />
                              수정
                            </SSoKButton>
                          </div>
                          <p className="text-[#64748B] leading-relaxed mb-6">
                            {partnerData.introduction}
                          </p>

                          {/* 주요 특징 */}
                          <div className="space-y-3">
                            {partnerData.features.map((feature, index) => (
                              <div
                                key={index}
                                className="flex items-start gap-3 p-4 bg-[#F8FAFC] rounded-xl"
                              >
                                <div className="p-2 bg-[#6366F1]/10 rounded-xl">
                                  <feature.icon className="w-5 h-5 text-[#6366F1]" />
                                </div>
                                <div>
                                  <h3
                                    className="text-[#1E293B] mb-1"
                                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                  >
                                    {feature.title}
                                  </h3>
                                  <p className="text-[#64748B] text-sm">{feature.description}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </SSoKCard>

                        {/* 영업시간 */}
                        <SSoKCard>
                          <div className="flex items-center justify-between mb-4">
                            <h2
                              className="text-[#1E293B] text-xl flex items-center gap-2"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              <Clock className="w-5 h-5 text-[#6366F1]" />
                              영업시간
                            </h2>
                            <SSoKButton variant="ghost">
                              <Edit2 className="w-4 h-4 mr-1.5" />
                              수정
                            </SSoKButton>
                          </div>

                          <div className="space-y-4">
                            <div className="p-4 bg-[#F8FAFC] rounded-xl">
                              <div className="flex items-center justify-between mb-3">
                                <span className="text-[#64748B] text-sm">평일 영업시간</span>
                                <SSoKBadge variant="primary">운영중</SSoKBadge>
                              </div>
                              <div
                                className="text-[#1E293B] text-xl"
                                style={{ fontFamily: 'GmarketSans, sans-serif' }}
                              >
                                {accountSettings.businessHoursStart} - {accountSettings.businessHoursEnd}
                              </div>
                            </div>

                            <div className="space-y-3">
                              <div>
                                <label className="block text-[#64748B] text-sm mb-1.5">
                                  시작 시간
                                </label>
                                <input
                                  type="time"
                                  value={accountSettings.businessHoursStart}
                                  onChange={(e) => setAccountSettings(prev => ({ ...prev, businessHoursStart: e.target.value }))}
                                  className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
                                />
                              </div>
                              <div>
                                <label className="block text-[#64748B] text-sm mb-1.5">
                                  종료 시간
                                </label>
                                <input
                                  type="time"
                                  value={accountSettings.businessHoursEnd}
                                  onChange={(e) => setAccountSettings(prev => ({ ...prev, businessHoursEnd: e.target.value }))}
                                  className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
                                />
                              </div>
                            </div>

                            <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
                              <p className="text-[#64748B] text-sm">
                                💡 영업시간은 고객에게 노출되며, 이 시간대에 견적 요청 알림을 받게 됩니다.
                              </p>
                            </div>
                          </div>
                        </SSoKCard>
                      </div>

                      {/* 인증 및 자격, FAQ */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* 인증 및 자격 */}
                        <SSoKCard>
                          <div className="flex items-center justify-between mb-4">
                            <h2
                              className="text-[#1E293B] text-xl flex items-center gap-2"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              <Award className="w-5 h-5 text-[#6366F1]" />
                              인증 및 자격
                            </h2>
                            <SSoKButton variant="ghost">
                              <Edit2 className="w-4 h-4 mr-1.5" />
                              수정
                            </SSoKButton>
                          </div>
                          <div className="space-y-3">
                            {partnerData.certificationsWithDate.map((cert, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between p-4 bg-[#F8FAFC] rounded-xl"
                              >
                                <div className="flex items-center gap-3">
                                  <CheckCircle2 className="w-5 h-5 text-[#6366F1] flex-shrink-0" />
                                  <span className="text-[#1E293B] text-sm">{cert.name}</span>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                  <span className="text-[#64748B] text-xs">취득: {cert.date}</span>
                                  <span className="text-[#64748B] text-xs">{cert.renewal}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </SSoKCard>

                        {/* 자주 묻는 질문 */}
                        <SSoKCard>
                          <div className="flex items-center justify-between mb-4">
                            <h2
                              className="text-[#1E293B] text-xl flex items-center gap-2"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              <HelpCircle className="w-5 h-5 text-[#6366F1]" />
                              자주 묻는 질문
                            </h2>
                            <SSoKButton variant="ghost">
                              <Edit2 className="w-4 h-4 mr-1.5" />
                              관리
                            </SSoKButton>
                          </div>
                          <div className="space-y-2">
                            {partnerData.faqs.map((faq, index) => (
                              <div
                                key={index}
                                className="border border-[#E2E8F0] rounded-xl overflow-hidden"
                              >
                                <button
                                  onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                                  className="w-full flex items-center justify-between p-4 bg-white hover:bg-[#F8FAFC] transition-colors text-left"
                                >
                                  <span
                                    className="text-[#1E293B] pr-2 text-sm"
                                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                  >
                                    {faq.question}
                                  </span>
                                  {openFaqIndex === index ? (
                                    <ChevronUp className="w-5 h-5 text-[#6366F1] flex-shrink-0" />
                                  ) : (
                                    <ChevronDown className="w-5 h-5 text-[#64748B] flex-shrink-0" />
                                  )}
                                </button>
                                <motion.div
                                  initial={false}
                                  animate={{
                                    height: openFaqIndex === index ? 'auto' : 0,
                                    opacity: openFaqIndex === index ? 1 : 0
                                  }}
                                  transition={{ duration: 0.2 }}
                                  className="overflow-hidden"
                                >
                                  <div className="p-4 pt-0 text-[#64748B] leading-relaxed bg-[#F8FAFC] text-sm">
                                    {faq.answer}
                                  </div>
                                </motion.div>
                              </div>
                            ))}
                          </div>
                        </SSoKCard>
                      </div>

                      {/* 포트폴리오 (완료 사례) */}
                      <SSoKCard>
                        <div className="flex items-center justify-between mb-6">
                          <h2
                            className="text-[#1E293B] text-xl flex items-center gap-2"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            <ImageIcon className="w-5 h-5 text-[#6366F1]" />
                            포트폴리오
                          </h2>
                          <SSoKButton
                            variant="ghost"
                            onClick={() => onNavigate('portfolio')}
                          >
                            <Eye className="w-4 h-4 mr-1.5" />
                            전체 관리
                          </SSoKButton>
                        </div>

                        {/* 포트폴리오 통계 */}
                        <div className="grid grid-cols-3 gap-4 mb-6">
                          <div className="text-center p-4 bg-[#F8FAFC] rounded-xl">
                            <div className="text-[#64748B] text-sm mb-1">등록된 포트폴리오</div>
                            <div
                              className="text-[#6366F1] text-2xl"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              {partnerData.portfolio.length}건
                            </div>
                          </div>
                          <div className="text-center p-4 bg-[#F8FAFC] rounded-xl">
                            <div className="text-[#64748B] text-sm mb-1">평균 평점</div>
                            <div
                              className="text-amber-500 text-2xl flex items-center justify-center gap-1"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              <Star className="w-5 h-5 fill-amber-500" />
                              {(partnerData.portfolio.reduce((sum, item) => sum + item.rating, 0) / partnerData.portfolio.length).toFixed(1)}
                            </div>
                          </div>
                          <div className="text-center p-4 bg-[#F8FAFC] rounded-xl">
                            <div className="text-[#64748B] text-sm mb-1">최근 프로젝트</div>
                            <div
                              className="text-[#1E293B] text-2xl"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              {partnerData.portfolio[0]?.date.substring(5)}
                            </div>
                          </div>
                        </div>

                        {/* 대표 포트폴리오 썸네일 미리보기 (최대 3개) */}
                        <div className="mb-6">
                          <div className="text-[#64748B] text-sm mb-3">대표 포트폴리오</div>
                          <div className="grid grid-cols-3 gap-3">
                            {partnerData.portfolio.slice(0, 3).map((item) => (
                              <div
                                key={item.id}
                                className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer border border-[#E2E8F0] hover:border-[#6366F1] transition-all"
                                onClick={() => onNavigate('portfolio')}
                              >
                                <img
                                  src={item.imageUrl}
                                  alt={item.title}
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                                  <div className="text-white text-sm line-clamp-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                    {item.title}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 포트폴리오 페이지로 이동 버튼 */}
                        <SSoKButton
                          variant="ghost"
                          className="w-full"
                          onClick={() => onNavigate('portfolio')}
                        >
                          <ImageIcon className="w-4 h-4 mr-2" />
                          포트폴리오 전체 보기 및 관리
                          <span className="ml-auto text-[#64748B]">→</span>
                        </SSoKButton>
                      </SSoKCard>
                    </div>
                  )}

                  {/* 서비스 정보 탭 */}
                  {activeTab === 'service' && (
                    <div className="space-y-6">
                      {/* 서비스 지역, 제공 서비스, 보유 차량 */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* 서비스 지역 */}
                        <SSoKCard>
                          <div className="flex items-center justify-between mb-4">
                            <h2
                              className="text-[#1E293B] text-xl flex items-center gap-2"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              <MapPin className="w-5 h-5 text-[#6366F1]" />
                              서비스 지역
                            </h2>
                            <SSoKButton variant="ghost">
                              <Edit2 className="w-4 h-4" />
                            </SSoKButton>
                          </div>
                          <div className="space-y-4">
                            {partnerData.regionGroups.map((group, groupIndex) => (
                              <div key={groupIndex}>
                                <div
                                  className="text-[#1E293B] mb-2.5"
                                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                >
                                  {group.area} <span className="text-[#64748B]">{group.count}개 지역</span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {group.districts.map((district, districtIndex) => (
                                    <div
                                      key={districtIndex}
                                      className="px-3.5 py-2 bg-[#E2E8F0] text-[#64748B] rounded-xl text-sm"
                                    >
                                      {district}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </SSoKCard>

                        {/* 제공 서비스 */}
                        <SSoKCard>
                          <div className="flex items-center justify-between mb-4">
                            <h2
                              className="text-[#1E293B] text-xl flex items-center gap-2"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              <Package className="w-5 h-5 text-[#6366F1]" />
                              제공 서비스
                            </h2>
                            <SSoKButton variant="ghost">
                              <Edit2 className="w-4 h-4" />
                            </SSoKButton>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {partnerData.services.map((service, index) => (
                              <div
                                key={index}
                                className="px-4 py-2 bg-[#6366F1]/10 text-[#6366F1] rounded-xl"
                                style={{ fontFamily: 'GmarketSans, sans-serif' }}
                              >
                                {service}
                              </div>
                            ))}
                          </div>
                        </SSoKCard>

                        {/* 보유 차량 */}
                        <SSoKCard>
                          <div className="flex items-center justify-between mb-4">
                            <h2
                              className="text-[#1E293B] text-xl flex items-center gap-2"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              <Truck className="w-5 h-5 text-[#6366F1]" />
                              보유 차량
                            </h2>
                            <SSoKButton variant="ghost">
                              <Edit2 className="w-4 h-4" />
                            </SSoKButton>
                          </div>
                          <div className="space-y-3">
                            {partnerData.vehicles.map((vehicle, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between p-3 bg-[#F8FAFC] rounded-xl"
                              >
                                <span
                                  className="text-[#1E293B]"
                                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                >
                                  {vehicle.type}
                                </span>
                                <span className="text-[#6366F1] text-xl" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                  {vehicle.count}대
                                </span>
                              </div>
                            ))}
                          </div>
                        </SSoKCard>
                      </div>

                      {/* 추가 서비스 */}
                      <SSoKCard>
                        <div className="flex items-center justify-between mb-4">
                          <h2
                            className="text-[#1E293B] text-xl flex items-center gap-2"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            <CheckCircle2 className="w-5 h-5 text-[#6366F1]" />
                            추가 서비스
                          </h2>
                          <SSoKButton variant="ghost">
                            <Edit2 className="w-4 h-4 mr-1.5" />
                            수정
                          </SSoKButton>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {partnerData.additionalServices.map((service, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-2 p-3 bg-[#F8FAFC] rounded-xl"
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#6366F1] flex-shrink-0" />
                              <span className="text-[#1E293B] text-sm">{service}</span>
                            </div>
                          ))}
                        </div>
                      </SSoKCard>
                    </div>
                  )}
                </motion.div>
              </>
            )}

            {/* 설정 섹션 */}
            {activeSection === 'settings' && (
              <>
                {/* 탭 메뉴 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                  className="mb-6"
                >
                  <div className="flex gap-2 bg-white rounded-xl p-2 shadow-sm border border-[#E2E8F0] overflow-x-auto">
                    {[
                      { id: 'notifications', label: '알림', icon: Bell },
                      { id: 'security', label: '보안', icon: Lock },
                      { id: 'account', label: '계정', icon: Users },
                      { id: 'payment', label: '결제', icon: CreditCard }
                    ].map(tab => (
                      <motion.button
                        key={tab.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setActiveSettingsTab(tab.id as any)}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl transition-all whitespace-nowrap ${activeSettingsTab === tab.id
                          ? 'bg-[#6366F1] text-white shadow-lg shadow-[#6366F1]/30'
                          : 'text-[#64748B] hover:bg-[#F8FAFC]'
                          }`}
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        <tab.icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>

                {/* 탭 컨텐츠 */}
                <motion.div
                  key={activeSettingsTab}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* 알림 설정 탭 */}
                  {activeSettingsTab === 'notifications' && (
                    <div className="space-y-4">
                      <SSoKCard>
                        <h2
                          className="text-[#1E293B] text-xl mb-4"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          알림 설정
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {[
                            { key: 'newQuoteRequest', label: '새 견적 요청', icon: Bell },
                            { key: 'quoteAccepted', label: '견적 수락', icon: CheckCircle2 },
                            { key: 'quoteRejected', label: '견적 거절', icon: Trash2 },
                            { key: 'newMessage', label: '새 메시지', icon: MessageCircle },
                            { key: 'newReview', label: '새 리뷰', icon: Star },
                            { key: 'paymentReceived', label: '결제 수령', icon: CreditCard }
                          ].map((item) => (
                            <div
                              key={item.key}
                              className="flex items-center justify-between gap-3 p-4 bg-[#F8FAFC] rounded-xl"
                            >
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-white rounded-lg">
                                  <item.icon className="w-5 h-5 text-[#6366F1]" />
                                </div>
                                <span className="text-[#1E293B]">{item.label}</span>
                              </div>
                              <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={notifications[item.key as keyof typeof notifications]}
                                  onChange={() => toggleNotification(item.key as keyof typeof notifications)}
                                  className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-[#E2E8F0] peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#6366F1]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#6366F1]"></div>
                              </label>
                            </div>
                          ))}
                        </div>
                      </SSoKCard>
                    </div>
                  )}

                  {/* 보안 설정 탭 */}
                  {activeSettingsTab === 'security' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <SSoKCard className="flex flex-col">
                        <h2
                          className="text-[#1E293B] text-xl mb-3"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          비밀번호 변경
                        </h2>
                        <div className="space-y-3 flex-1 flex flex-col">
                          <div>
                            <label className="block text-[#64748B] text-sm mb-1.5">
                              현재 비밀번호
                            </label>
                            <input
                              type="password"
                              placeholder="현재 비밀번호를 입력하세요"
                              className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
                            />
                          </div>
                          <div>
                            <label className="block text-[#64748B] text-sm mb-1.5">
                              새 비밀번호
                            </label>
                            <input
                              type="password"
                              placeholder="새 비밀번호를 입력하세요"
                              className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
                            />
                          </div>
                          <div className="mt-auto pt-3">
                            <SSoKButton variant="primary" className="w-full">
                              <Lock className="w-4 h-4 mr-2" />
                              비밀번호 변경
                            </SSoKButton>
                          </div>
                        </div>
                      </SSoKCard>

                      <SSoKCard className="flex flex-col">
                        <div className="flex items-start justify-between mb-3">
                          <h2
                            className="text-[#1E293B] text-xl"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            2단계 인증
                          </h2>
                          <SSoKBadge variant="default">비활성</SSoKBadge>
                        </div>
                        <div className="flex-1 flex flex-col space-y-3">
                          <div>
                            <p className="text-[#64748B] text-sm">
                              계정 보안을 강화하세요
                            </p>
                          </div>
                          <div className="mt-auto pt-3">
                            <SSoKButton variant="primary" className="w-full">
                              <Shield className="w-4 h-4 mr-2" />
                              2단계 인증 설정
                            </SSoKButton>
                          </div>
                        </div>
                      </SSoKCard>
                    </div>
                  )}

                  {/* 계정 설정 탭 */}
                  {activeSettingsTab === 'account' && (
                    <div className="space-y-4">
                      <SSoKCard>
                        <div className="flex items-center justify-between mb-3">
                          <h2
                            className="text-[#1E293B] text-xl"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            자동 응답 메시지
                          </h2>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={accountSettings.autoResponse}
                              onChange={(e) => setAccountSettings(prev => ({ ...prev, autoResponse: e.target.checked }))}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-[#E2E8F0] peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#6366F1]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#6366F1]"></div>
                          </label>
                        </div>
                        <textarea
                          value={accountSettings.autoResponseMessage}
                          onChange={(e) => setAccountSettings(prev => ({ ...prev, autoResponseMessage: e.target.value }))}
                          disabled={!accountSettings.autoResponse}
                          rows={3}
                          placeholder="견적 요청 후 빠른 시일 내에 답변드리겠습니다"
                          className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all disabled:opacity-50 disabled:cursor-not-allowed resize-none"
                        />
                      </SSoKCard>

                      {/* 사업자 정보 & 인증서류 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* 사업자 정보 (비공개) */}
                        <SSoKCard>
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <h2
                                className="text-[#1E293B] text-xl mb-1"
                                style={{ fontFamily: 'GmarketSans, sans-serif' }}
                              >
                                사업자 정보
                              </h2>
                              <p className="text-[#64748B] text-sm">
                                관리 목적으로만 사용되며, 개인 사용자에게 공개되지 않습니다
                              </p>
                            </div>
                            <SSoKBadge variant="default">비공개</SSoKBadge>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <label className="block text-[#64748B] text-sm mb-1.5">
                                사업자등록번호
                              </label>
                              <input
                                type="text"
                                value={partnerData.businessNumber}
                                readOnly
                                className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[#64748B] text-sm mb-1.5">
                                대표자명
                              </label>
                              <input
                                type="text"
                                value={partnerData.ownerName}
                                readOnly
                                className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[#64748B] text-sm mb-1.5">
                                상세 이메일 주소
                              </label>
                              <input
                                type="email"
                                defaultValue={partnerData.detailedEmail}
                                className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
                              />
                            </div>
                            <div>
                              <label className="block text-[#64748B] text-sm mb-1.5">
                                사업장 상세 주소
                              </label>
                              <input
                                type="text"
                                defaultValue={partnerData.detailedAddress}
                                className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
                              />
                            </div>
                          </div>
                        </SSoKCard>

                        {/* 인증서류 관리 (비공개) */}
                        <SSoKCard>
                          <div className="flex items-start justify-between mb-5">
                            <div className="flex-1 pr-4">
                              <h2
                                className="text-[#1E293B] text-xl mb-1.5"
                                style={{ fontFamily: 'GmarketSans, sans-serif' }}
                              >
                                인증서류 관리
                              </h2>
                              <p className="text-[#64748B] text-sm leading-relaxed">
                                사업자등록증 및 각종 인증서류 원본을 관리합니다
                              </p>
                            </div>
                            <SSoKButton
                              variant="primary"
                              onClick={() => setIsUploadModalOpen(true)}
                              className="flex-shrink-0"
                            >
                              <Upload className="w-4 h-4 mr-1.5" />
                              업로드
                            </SSoKButton>
                          </div>
                          <div className="space-y-2">
                            {partnerData.documents.map((doc, index) => (
                              <div
                                key={index}
                                className="flex items-center gap-2.5 p-4 bg-[#F8FAFC] rounded-xl"
                              >
                                <div className="p-1.5 bg-white rounded-lg">
                                  <FileText className="w-4 h-4 text-[#6366F1]" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p
                                    className="text-[#1E293B] mb-0.5"
                                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                  >
                                    {doc.name}
                                  </p>
                                  <p className="text-[#64748B] text-sm">
                                    업로드: {doc.uploadDate}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <SSoKBadge variant="success">{doc.status}</SSoKBadge>
                                  <button className="p-1.5 hover:bg-white rounded-lg transition-colors">
                                    <Download className="w-4 h-4 text-[#64748B]" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </SSoKCard>
                      </div>

                      {/* 회원 탈퇴 */}
                      <SSoKCard>
                        <div className="flex items-start gap-3">
                          <div className="p-2.5 bg-red-50 rounded-xl">
                            <AlertTriangle className="w-5 h-5 text-red-500" />
                          </div>
                          <div className="flex-1">
                            <h2
                              className="text-[#1E293B] text-xl mb-1"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              회원 탈퇴
                            </h2>
                            <p className="text-[#64748B] text-sm mb-3 leading-relaxed">
                              회원 탈퇴 시 모든 데이터가 삭제되며 복구할 수 없습니다.
                              진행 중인 견적이 있는 경우 탈퇴가 제한될 수 있습니다.
                            </p>
                            <SSoKButton variant="ghost" className="text-red-500 hover:bg-red-50">
                              <UserX className="w-4 h-4 mr-2" />
                              회원 탈퇴 신청
                            </SSoKButton>
                          </div>
                        </div>
                      </SSoKCard>
                    </div>
                  )}

                  {/* 결제 설정 탭 */}
                  {activeSettingsTab === 'payment' && (
                    <div className="space-y-4">
                      {/* 수수료율 정보 (비공개) */}
                      <SSoKCard>
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h2
                              className="text-[#1E293B] text-xl mb-1"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              수수료 정책
                            </h2>
                            <p className="text-[#64748B] text-sm">
                              SSoK 플랫폼 이용 수수료율 (견적 금액 기준)
                            </p>
                          </div>
                          <SSoKBadge variant="default">비공개</SSoKBadge>
                        </div>
                        <div className="p-4 bg-gradient-to-br from-[#6366F1]/10 to-[#8B5CF6]/10 rounded-xl border-2 border-[#6366F1]/20">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {/* 좌측: 현재 적용 수수료율 */}
                            <div className="flex items-center gap-3">
                              <div className="p-2.5 bg-white rounded-xl shadow-sm">
                                <Percent className="w-5 h-5 text-[#6366F1]" />
                              </div>
                              <div>
                                <p className="text-[#64748B] text-sm mb-0.5">현재 적용 수수료율</p>
                                <p
                                  className="text-[#6366F1] text-3xl"
                                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                >
                                  {partnerData.commissionRate}%
                                </p>
                              </div>
                            </div>

                            {/* 우측: 월 평균 수수료 & 누적 수수료 */}
                            <div className="space-y-2">
                              <div className="p-2.5 bg-white/60 rounded-lg flex items-center justify-between">
                                <p className="text-[#64748B] text-sm">월 평균 수수료</p>
                                <p
                                  className="text-[#1E293B]"
                                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                >
                                  ₩240,500
                                </p>
                              </div>
                              <div className="p-2.5 bg-white/60 rounded-lg flex items-center justify-between">
                                <p className="text-[#64748B] text-sm">누적 수수료</p>
                                <p
                                  className="text-[#1E293B]"
                                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                >
                                  ₩2,886,000
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 p-3 bg-[#F8FAFC] rounded-xl">
                          <p className="text-[#64748B] text-sm leading-relaxed">
                            💡 <span className="text-[#1E293B]">수수료율 안내:</span> 견적 확정 및 이사 완료 후 고객 결제 금액에서 자동으로 차감됩니다.<br />
                            우수 파트너의 경우 수수료 할인 혜택이 제공될 수 있습니다.
                          </p>
                        </div>
                      </SSoKCard>

                      {/* 정산 계좌 & 정산 내역 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* 정산 계좌 정보 */}
                        <SSoKCard>
                          <div className="flex items-center justify-between mb-3">
                            <h2
                              className="text-[#1E293B] text-xl"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              정산 계좌 정보
                            </h2>
                            <SSoKButton variant="primary">
                              <CreditCard className="w-4 h-4 mr-1.5" />
                              새 계좌 추가
                            </SSoKButton>
                          </div>
                          <div className="p-4 bg-[#F8FAFC] rounded-xl">
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-2.5">
                                <div className="p-1.5 bg-white rounded-lg">
                                  <CreditCard className="w-4 h-4 text-[#6366F1]" />
                                </div>
                                <div>
                                  <p
                                    className="text-[#1E293B] mb-0.5"
                                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                  >
                                    국민은행
                                  </p>
                                  <p className="text-[#64748B] text-sm">123-456-789012</p>
                                  <p className="text-[#64748B] text-sm">예금주: 믿음이사</p>
                                </div>
                              </div>
                              <SSoKBadge variant="primary">주 계좌</SSoKBadge>
                            </div>
                          </div>
                        </SSoKCard>

                        {/* 최근 정산 내역 */}
                        <SSoKCard>
                          <div className="flex items-center justify-between mb-3">
                            <h2
                              className="text-[#1E293B] text-xl"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              최근 정산 내역
                            </h2>
                            <SSoKButton variant="ghost">
                              <Download className="w-4 h-4 mr-1.5" />
                              전체 내역
                            </SSoKButton>
                          </div>
                          <div className="space-y-2">
                            {[
                              { date: '2024.12.01', amount: '2,840,000', status: '완료' },
                              { date: '2024.11.01', amount: '3,250,000', status: '완료' },
                              { date: '2024.10.01', amount: '2,980,000', status: '완료' }
                            ].map((settlement, index) => (
                              <div
                                key={index}
                                className="flex items-center justify-between p-4 bg-[#F8FAFC] rounded-xl"
                              >
                                <div>
                                  <p
                                    className="text-[#1E293B] mb-0.5"
                                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                  >
                                    {settlement.date} 정산
                                  </p>
                                  <p className="text-[#64748B] text-sm">계좌이체</p>
                                </div>
                                <div className="text-right">
                                  <p
                                    className="text-[#6366F1] mb-0.5"
                                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                  >
                                    +₩{settlement.amount}
                                  </p>
                                  <SSoKBadge variant="success">{settlement.status}</SSoKBadge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </SSoKCard>
                      </div>
                    </div>
                  )}
                </motion.div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 서류 업로드 모달 */}
      {isUploadModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setIsUploadModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#E2E8F0]">
              <h2
                className="text-[#1E293B] text-2xl"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                인증서류 업로드
              </h2>
              <p className="text-[#64748B] text-sm mt-1">
                새로운 인증서류를 업로드하거나 기존 서류를 갱신하세요
              </p>
            </div>

            <div className="p-6 space-y-5">
              {/* 서류 종류 선택 */}
              <div>
                <label className="block text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  서류 종류 선택 *
                </label>
                <select
                  value={selectedDocumentType}
                  onChange={(e) => setSelectedDocumentType(e.target.value)}
                  className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
                >
                  <option value="">서류를 선택해주세요</option>
                  {documentTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* 파일 업로드 영역 */}
              <div>
                <label className="block text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  파일 선택 *
                </label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${isDragging
                    ? 'border-[#6366F1] bg-[#6366F1]/5'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#6366F1]/50'
                    }`}
                >
                  <div className="flex flex-col items-center gap-3">
                    <div className="p-4 bg-white rounded-xl shadow-sm">
                      <Upload className="w-8 h-8 text-[#6366F1]" />
                    </div>
                    {selectedFile ? (
                      <div className="space-y-2">
                        <p
                          className="text-[#1E293B]"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {selectedFile.name}
                        </p>
                        <p className="text-[#64748B] text-sm">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                        <button
                          onClick={() => setSelectedFile(null)}
                          className="text-[#6366F1] text-sm hover:underline"
                        >
                          파일 변경
                        </button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p
                            className="text-[#1E293B] mb-1"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            파일을 드래그하거나 클릭하여 선택하세요
                          </p>
                          <p className="text-[#64748B] text-sm">
                            PDF, JPG, PNG 파일 / 최대 10MB
                          </p>
                        </div>
                        <label className="inline-block">
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                          <span className="px-6 py-2.5 bg-white border-2 border-[#6366F1] text-[#6366F1] rounded-xl cursor-pointer hover:bg-[#6366F1] hover:text-white transition-all inline-block" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            파일 선택
                          </span>
                        </label>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* 안내 메시지 */}
              <div className="p-4 bg-[#6366F1]/5 border border-[#6366F1]/20 rounded-xl">
                <div className="flex gap-3">
                  <HelpCircle className="w-5 h-5 text-[#6366F1] flex-shrink-0 mt-0.5" />
                  <div className="space-y-1 text-sm text-[#64748B]">
                    <p>• 업로드된 서류는 관리자 검토 후 승인됩니다 (영업일 기준 1-2일 소요)</p>
                    <p>• 서류는 선명하고 전체 내용이 잘 보이는 파일로 업로드해주세요</p>
                    <p>• 만료된 서류는 갱신된 서류로 재업로드 가능합니다</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 하단 버튼 */}
            <div className="p-6 border-t border-[#E2E8F0] flex gap-3 justify-end">
              <SSoKButton
                variant="ghost"
                onClick={() => {
                  setIsUploadModalOpen(false);
                  setSelectedFile(null);
                  setSelectedDocumentType('');
                }}
              >
                취소
              </SSoKButton>
              <SSoKButton
                variant="primary"
                onClick={handleUploadSubmit}
                disabled={!selectedFile || !selectedDocumentType}
              >
                <Upload className="w-4 h-4 mr-2" />
                업로드하기
              </SSoKButton>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
