'use client';

import React, { useState } from 'react';
import { useEffect } from 'react';
import { fetchMyProfile } from '@/app/api/userService';
import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';
import {
  Building2,
  Settings,
  Package,
  Bell,
  Lock,
  Users,
  CreditCard,
  Shield,
  Truck
} from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { ProfileHeader } from '../components/partner/profile/ProfileHeader';
import { ProfileBasicInfo } from '../components/partner/profile/ProfileBasicInfo';
import { ProfileServiceInfo } from '../components/partner/profile/ProfileServiceInfo';
import { SettingsNotifications } from '../components/partner/settings/SettingsNotifications';
import { SettingsSecurity } from '../components/partner/settings/SettingsSecurity';
import { SettingsAccount } from '../components/partner/settings/SettingsAccount';
import { SettingsPayment } from '../components/partner/settings/SettingsPayment';

interface PartnerProfileAndSettingsProps {
  onNavigate: (page: string) => void;
  initialSection?: 'profile' | 'settings';
}

export default function PartnerProfileAndSettings({ onNavigate, initialSection = 'profile' }: PartnerProfileAndSettingsProps) {
  const [activeSection, setActiveSection] = useState<'profile' | 'settings'>(initialSection);
  const [activeTab, setActiveTab] = useState<'info' | 'service'>('info');
  const [activeSettingsTab, setActiveSettingsTab] = useState<'notifications' | 'security' | 'account' | 'payment'>('notifications');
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

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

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

  // 실제 API 데이터 가져오기
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setIsLoading(true);
        await fetchMyProfile(); // AuthContext에 이미 저장됨
      } catch (error) {
        console.error('프로필 조회 실패:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadProfile();
  }, []);

  // 로딩 중
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6366F1] mx-auto mb-4"></div>
          <p className="text-[#64748B]">프로필 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  // Mock Data (UI용) + 실제 API 데이터 병합
  const partnerData = {
    // 실제 API 데이터 (기본 정보) - AuthContext의 user 사용
    id: user?.id || 'P001',
    name: user?.companyName || '업체명 없음',
    email: user?.email || 'email@example.com',
    phone: user?.contact || '전화번호 없음',
    businessHours: user?.workingHours || '영업시간 미설정',
    businessNumber: user?.businessRegistrationNumber || '사업자번호 없음',
    ownerName: user?.name || '대표자명 없음',
    introduction: user?.longDescription || '업체 소개가 없습니다.',
    address: user?.serviceArea || '주소 없음',
    detailedAddress: user?.address || user?.serviceArea || '상세주소 없음',
    detailedEmail: user?.email || 'email@example.com',
    experience: user?.experience || '경력 정보 없음',
    teamSize: user?.teamSize || '팀 규모 정보 없음',
    profileImageUrl: user?.profileImageUrl || null,

    // Mock Data (UI용 - 통계 및 부가 정보)
    logo: '🏠',
    rating: 4.9,
    reviewCount: 342,
    completedMoves: 1247,
    yearsInBusiness: 20,
    responseRate: 98,
    avgResponseTime: '2시간',
    isCertified: true,
    isHot: true,
    services: ['포장이사', '일반이사', '원룸이사', '사무실이사', '보관이사'],
    additionalServices: ['전문 포장', '청소 서비스', '가전 설치', '폐기물 처리', '보관 서비스', '피아노 운반'],
    regionGroups: user?.serviceArea ? [
      {
        area: user.serviceArea.split(' ')[0] || '서울',
        count: 1,
        districts: [user.serviceArea.split(' ')[1] || '전체']
      }
    ] : [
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
    // UI용 Mock Data (유지)
    features: [
      { icon: Shield, title: '손해보험 가입', description: user?.insurance || '최대 5,000만원 보상' },
      { icon: Truck, title: '다양한 차량 보유', description: '1톤~5톤 트럭 완비' },
      { icon: Users, title: '숙련된 인력', description: user?.teamSize ? `팀 규모: ${user.teamSize}` : '평균 경력 10년 이상' },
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
    commissionRate: 8.5,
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
        <ProfileHeader partnerData={partnerData} />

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
                  {activeTab === 'info' && (
                    <ProfileBasicInfo
                      companyName={partnerData.name}
                      phone={partnerData.phone}
                      businessHours={partnerData.businessHours}
                      introduction={partnerData.introduction}
                      features={partnerData.features}
                      certificationsWithDate={partnerData.certificationsWithDate}
                      faqs={partnerData.faqs}
                      portfolio={partnerData.portfolio}
                      accountSettings={accountSettings}
                      setAccountSettings={setAccountSettings}
                      onNavigate={onNavigate}
                    />
                  )}

                  {activeTab === 'service' && (
                    <ProfileServiceInfo
                      regionGroups={partnerData.regionGroups}
                      services={partnerData.services}
                      additionalServices={partnerData.additionalServices}
                      vehicles={partnerData.vehicles}
                    />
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
                  {activeSettingsTab === 'notifications' && (
                    <SettingsNotifications
                      notifications={notifications}
                      toggleNotification={toggleNotification}
                    />
                  )}

                  {activeSettingsTab === 'security' && <SettingsSecurity />}

                  {activeSettingsTab === 'account' && (
                    <SettingsAccount
                      accountSettings={accountSettings}
                      setAccountSettings={setAccountSettings}
                      partnerData={partnerData}
                      isUploadModalOpen={isUploadModalOpen}
                      setIsUploadModalOpen={setIsUploadModalOpen}
                      selectedDocumentType={selectedDocumentType}
                      setSelectedDocumentType={setSelectedDocumentType}
                      isDragging={isDragging}
                      setIsDragging={setIsDragging}
                      selectedFile={selectedFile}
                      setSelectedFile={setSelectedFile}
                      handleDragOver={handleDragOver}
                      handleDragLeave={handleDragLeave}
                      handleDrop={handleDrop}
                      handleFileChange={handleFileChange}
                      handleUploadSubmit={handleUploadSubmit}
                      documentTypes={documentTypes}
                    />
                  )}

                  {activeSettingsTab === 'payment' && (
                    <SettingsPayment commissionRate={partnerData.commissionRate} />
                  )}
                </motion.div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
