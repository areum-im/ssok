import React, { useState } from 'react';
import { 
  User, 
  FileText, 
  Receipt, 
  MessageSquare, 
  Settings,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  ChevronRight,
  Edit,
  Trash2,
  Star,
  Calendar,
  Building,
  MoreVertical,
  Layers,
  UserCheck,
  ArrowLeft,
  MapPin,
  Home,
  Phone,
  MessageCircle,
  X,
  CheckCircle2
} from 'lucide-react';
import { SSoKCard } from '../components/SSoKCard';
import { SSoKButton } from '../components/SSoKButton';
import { SSoKBadge } from '../components/SSoKBadge';
import QuoteResults from './QuoteResults';

type TabType = 'overview' | 'designs' | 'quotes' | 'reviews' | 'settings';

// 임시 데이터
const mockUser = {
  name: '김쏘옥',
  email: 'kimcs@example.com',
  phone: '010-1234-5678',
  joinDate: '2024.01.15',
  avatar: '👤'
};

const mockStats = {
  totalDesigns: 12,
  totalQuotes: 8,
  completedQuotes: 3,
  pendingQuotes: 5,
  totalReviews: 2
};

const mockDesigns = [
  { id: 1, name: '우리집 거실 배치도', date: '2024.11.10', thumbnail: '🏠', status: 'completed' },
  { id: 2, name: '안방 가구 배치', date: '2024.11.05', thumbnail: '🛏️', status: 'draft' },
  { id: 3, name: '주방 리모델링', date: '2024.10.28', thumbnail: '🍳', status: 'completed' }
];

// 역경매 방식 - 한 요청에 여러 업체의 견적
const mockReverseAuctions = [
  { 
    id: 1, 
    design: '우리집 거실 배치도', 
    date: '2024.11.10', 
    quotesReceived: 5,
    selectedCompanyId: 103, // 선택한 업체 ID
    quotes: [
      { 
        id: 101, 
        company: '빠른이사', 
        amount: 850000, 
        date: '2024.11.12', 
        status: 'pending',
        rating: 4.8,
        reviewCount: 342,
        estimatedDuration: '4-5시간',
        availableTime: '오전 9시',
        includedServices: ['포장', '운반', '배치', '정리'],
        additionalServices: ['에어컨 탈부착', '청소 서비스'],
        comment: '20년 경력의 전문 이사팀이 안전하고 빠르게 이사를 도와드립니다. 가구 보호를 위한 전문 포장재를 사용합니다.',
        certifications: ['보험가입', '우수업체'],
        companyInfo: {
          phone: '02-1234-5678',
          address: '서울시 강남구 테헤란로 123',
          businessNumber: '123-45-67890',
        }
      },
      { 
        id: 102, 
        company: '안심이사센터', 
        amount: 920000, 
        date: '2024.11.12', 
        status: 'pending',
        rating: 4.6,
        reviewCount: 218,
        estimatedDuration: '4시간',
        availableTime: '오후 2시',
        includedServices: ['포장', '운반', '배치'],
        additionalServices: ['가구조립', '폐기물 처리'],
        comment: '빠르고 정확한 이사 서비스를 제공합니다. 고객님의 짐을 소중히 다루겠습니다.',
        certifications: ['보험가입'],
        companyInfo: {
          phone: '02-2345-6789',
          address: '서울시 서초구 서초대로 456',
          businessNumber: '234-56-78901',
        }
      },
      { 
        id: 103, 
        company: '프로이사', 
        amount: 780000, 
        date: '2024.11.11', 
        status: 'accepted',
        rating: 4.9,
        reviewCount: 456,
        estimatedDuration: '5시간',
        availableTime: '오전 10시',
        includedServices: ['포장', '운반', '배치', '정리', '청소'],
        additionalServices: ['에어컨 탈부착', '가전설치', '인테리어 상담'],
        comment: '프리미엄 이사 서비스로 이사 당일부터 편안하게 생활하실 수 있도록 도와드립니다.',
        certifications: ['보험가입', '우수업체', '친환경'],
        companyInfo: {
          phone: '02-3456-7890',
          address: '서울시 강남구 역삼로 789',
          businessNumber: '345-67-89012',
        }
      },
      { 
        id: 104, 
        company: '믿음이사', 
        amount: 900000, 
        date: '2024.11.11', 
        status: 'pending',
        rating: 4.7,
        reviewCount: 189,
        estimatedDuration: '4-5시간',
        availableTime: '오후 1',
        includedServices: ['포장', '운반', '배치'],
        additionalServices: ['청소 서비스'],
        comment: '믿을 수 있는 이사 서비스를 제공합니다. 안전하게 모시겠습니다.',
        certifications: ['보험가입'],
        companyInfo: {
          phone: '02-4567-8901',
          address: '서울시 송파구 송파대로 234',
          businessNumber: '456-78-90123',
        }
      },
      { 
        id: 105, 
        company: '친절이사센터', 
        amount: 820000, 
        date: '2024.11.10', 
        status: 'pending',
        rating: 4.5,
        reviewCount: 156,
        estimatedDuration: '4시간',
        availableTime: '오전 11시',
        includedServices: ['포장', '운반', '배치', '정리'],
        additionalServices: ['가구조립', '에어컨 탈부착'],
        comment: '친절하고 꼼꼼한 서비스로 고객 만족을 최우선으로 합니다.',
        certifications: ['보험가입', '우수업체'],
        companyInfo: {
          phone: '02-5678-9012',
          address: '서울시 강동구 천호대로 345',
          businessNumber: '567-89-01234',
        }
      }
    ],
    status: 'completed' // active: 진행중, completed: 이사 완료, expired: 마감
  },
  { 
    id: 2, 
    design: '안방 가구 배치', 
    date: '2024.11.05', 
    quotesReceived: 3,
    quotes: [
      { 
        id: 201, 
        company: '스피드이사', 
        amount: 450000, 
        date: '2024.11.06', 
        status: 'pending',
        rating: 4.6,
        reviewCount: 123,
        estimatedDuration: '3시간',
        availableTime: '오전 9시',
        includedServices: ['운반', '배치'],
        additionalServices: ['포장 서비스'],
        comment: '신속하고 정확한 이사를 약속드립니다.',
        certifications: ['보험가입'],
        companyInfo: {
          phone: '02-1111-2222',
          address: '서울시 마포구 마포대로 111',
          businessNumber: '111-11-11111',
        }
      },
      { 
        id: 202, 
        company: '케어이사', 
        amount: 480000, 
        date: '2024.11.06', 
        status: 'pending',
        rating: 4.7,
        reviewCount: 167,
        estimatedDuration: '3-4시간',
        availableTime: '오후 2시',
        includedServices: ['포장', '운반', '배치'],
        additionalServices: ['청소'],
        comment: '고객님의 소중한 짐을 안전하게 운반합니다.',
        certifications: ['보험가입', '우수업체'],
        companyInfo: {
          phone: '02-2222-3333',
          address: '서울시 용산구 한강대로 222',
          businessNumber: '222-22-22222',
        }
      },
      { 
        id: 203, 
        company: '굿이사', 
        amount: 420000, 
        date: '2024.11.05', 
        status: 'pending',
        rating: 4.8,
        reviewCount: 234,
        estimatedDuration: '3시간',
        availableTime: '오전 10시',
        includedServices: ['포장', '운반', '배치', '정리'],
        additionalServices: ['가구조립'],
        comment: '최상의 서비스를 제공하기 위해 최선을 다하겠습니다.',
        certifications: ['보험가입'],
        companyInfo: {
          phone: '02-3333-4444',
          address: '서울시 영등포구 여의대로 333',
          businessNumber: '333-33-33333',
        }
      }
    ],
    status: 'active'
  },
  { 
    id: 3, 
    design: '신혼집 전체 이사', 
    date: '2024.11.15', 
    quotesReceived: 7,
    selectedCompanyId: 304,
    quotes: [
      { 
        id: 301, 
        company: '신혼이사', 
        amount: 1580000, 
        date: '2024.11.16', 
        status: 'pending',
        rating: 4.9,
        reviewCount: 523,
        estimatedDuration: '7-8시간',
        availableTime: '오전 8시',
        includedServices: ['포장', '운반', '배치', '정리', '청소'],
        additionalServices: ['가전설치', '가구조립', '에어컨 탈부착', '인테리어 상담'],
        comment: '신혼집 이사 전문 업체입니다. 가구 배치부터 인테리어 상담까지 한 번에 해결해드립니다.',
        certifications: ['보험가입', '우수업체', '친환경', '신혼이사 전문'],
        companyInfo: {
          phone: '02-6666-7777',
          address: '서울시 강남구 삼성로 666',
          businessNumber: '666-77-88899',
        }
      },
      { 
        id: 302, 
        company: '프리미엄이사', 
        amount: 1680000, 
        date: '2024.11.16', 
        status: 'pending',
        rating: 4.8,
        reviewCount: 412,
        estimatedDuration: '8시간',
        availableTime: '오전 9시',
        includedServices: ['포장', '운반', '배치', '정리', '청소', '가구조립'],
        additionalServices: ['고급가구 전용포장', '피아노 운반', '미술품 운반'],
        comment: '프리미엄 이사 서비스로 고객님의 소중한 물건을 안전하게 운반합니다.',
        certifications: ['보험가입', '우수업체', '고급가구 전문'],
        companyInfo: {
          phone: '02-7777-8888',
          address: '서울시 서초구 반포대로 777',
          businessNumber: '777-88-99900',
        }
      },
      { 
        id: 303, 
        company: '행복이사', 
        amount: 1450000, 
        date: '2024.11.15', 
        status: 'pending',
        rating: 4.7,
        reviewCount: 367,
        estimatedDuration: '7시간',
        availableTime: '오전 10시',
        includedServices: ['포장', '운반', '배치', '정리'],
        additionalServices: ['청소', '가구조립', '에어컨 탈부착'],
        comment: '행복한 이사를 만들어드리겠습니다. 신혼부부 할인 적용 가능합니다.',
        certifications: ['보험가입', '우수업체'],
        companyInfo: {
          phone: '02-8888-9999',
          address: '서울시 송파구 올림픽로 888',
          businessNumber: '888-99-00011',
        }
      },
      { 
        id: 304, 
        company: '프로이사', 
        amount: 1390000, 
        date: '2024.11.15', 
        status: 'accepted',
        rating: 4.9,
        reviewCount: 456,
        estimatedDuration: '7-8시간',
        availableTime: '오전 9시',
        includedServices: ['포장', '운반', '배치', '정리', '청소'],
        additionalServices: ['가전설치', '가구조립', '에어컨 탈부착'],
        comment: '신혼집 이사 경험이 풍부합니다. 완벽한 새 출발을 도와드리겠습니다.',
        certifications: ['보험가입', '우수업체', '친환경'],
        companyInfo: {
          phone: '02-3456-7890',
          address: '서울시 강남구 역삼로 789',
          businessNumber: '345-67-89012',
        }
      },
      { 
        id: 305, 
        company: '안심이사센터', 
        amount: 1520000, 
        date: '2024.11.16', 
        status: 'pending',
        rating: 4.6,
        reviewCount: 218,
        estimatedDuration: '8시간',
        availableTime: '오후 1시',
        includedServices: ['포장', '운반', '배치', '청소'],
        additionalServices: ['가구조립', '폐기물 처리'],
        comment: '안전하고 깔끔한 이사를 약속드립니다.',
        certifications: ['보험가입'],
        companyInfo: {
          phone: '02-2345-6789',
          address: '서울시 서초구 서초대로 456',
          businessNumber: '234-56-78901',
        }
      },
      { 
        id: 306, 
        company: '굿이사', 
        amount: 1420000, 
        date: '2024.11.15', 
        status: 'pending',
        rating: 4.8,
        reviewCount: 234,
        estimatedDuration: '7시간',
        availableTime: '오전 11시',
        includedServices: ['포장', '운반', '배치', '정리'],
        additionalServices: ['청소', '가구조립'],
        comment: '꼼꼼하고 신속한 이사 서비스를 제공합니다.',
        certifications: ['보험가입'],
        companyInfo: {
          phone: '02-3333-4444',
          address: '서울시 영등포구 여의대로 333',
          businessNumber: '333-33-33333',
        }
      },
      { 
        id: 307, 
        company: '믿음이사', 
        amount: 1480000, 
        date: '2024.11.16', 
        status: 'pending',
        rating: 4.7,
        reviewCount: 189,
        estimatedDuration: '7-8시간',
        availableTime: '오전 10시',
        includedServices: ['포장', '운반', '배치'],
        additionalServices: ['청소', '가전설치'],
        comment: '믿고 맡겨주시면 최선을 다하겠습니다.',
        certifications: ['보험가입'],
        companyInfo: {
          phone: '02-4567-8901',
          address: '서울시 송파구 송파대로 234',
          businessNumber: '456-78-90123',
        }
      }
    ],
    status: 'in-progress'
  },
  { 
    id: 4, 
    design: '원룸 이사', 
    date: '2024.11.17', 
    quotesReceived: 2,
    quotes: [
      { 
        id: 401, 
        company: '빠른이사', 
        amount: 320000, 
        date: '2024.11.18', 
        status: 'pending',
        rating: 4.8,
        reviewCount: 342,
        estimatedDuration: '2-3시간',
        availableTime: '오전 9시',
        includedServices: ['운반', '배치'],
        additionalServices: ['포장 서비스', '정리'],
        comment: '원룸 이사는 저희가 가장 잘합니다. 빠르고 정확하게 처리해드립니다.',
        certifications: ['보험가입', '우수업체'],
        companyInfo: {
          phone: '02-1234-5678',
          address: '서울시 강남구 테헤란로 123',
          businessNumber: '123-45-67890',
        }
      },
      { 
        id: 402, 
        company: '스피드이사', 
        amount: 350000, 
        date: '2024.11.18', 
        status: 'pending',
        rating: 4.6,
        reviewCount: 123,
        estimatedDuration: '3시간',
        availableTime: '오후 2시',
        includedServices: ['포장', '운반', '배치'],
        additionalServices: ['청소'],
        comment: '원룸 이사 전문으로 합리적인 가격에 제공합니다.',
        certifications: ['보험가입'],
        companyInfo: {
          phone: '02-1111-2222',
          address: '서울시 마포구 마포대로 111',
          businessNumber: '111-11-11111',
        }
      }
    ],
    status: 'active'
  },
  { 
    id: 5, 
    design: '오피스텔 이사', 
    date: '2024.11.16', 
    quotesReceived: 0,
    quotes: [],
    status: 'waiting'
  }
];

// 직접 선택 방식 - 특정 업체에게 직접 요청
const mockDirectQuotes = [
  { 
    id: 1, 
    design: '주방 리모델링', 
    company: '안심이사센터', 
    date: '2024.11.08', 
    amount: 1200000, 
    status: 'accepted',
    rating: 4.6,
    reviewCount: 218,
    estimatedDuration: '5-6시간',
    availableTime: '오후 2시',
    moveDate: '2024-12-20',
    includedServices: ['포장', '운반', '배치', '청소'],
    additionalServices: ['가구조립', '폐기물 처리', '세탁기 설치'],
    comment: '주방 리모델링 이사 경험이 풍부합니다. 가전제품 이전 및 설치까지 완벽하게 처리해드리겠습니다.',
    certifications: ['보험가입', '우수업체'],
    companyInfo: {
      phone: '02-2345-6789',
      address: '서울시 서초구 서초대로 456',
      businessNumber: '234-56-78901',
    }
  },
  { 
    id: 2, 
    design: '책장 배치', 
    company: '프로이사', 
    date: '2024.11.01', 
    amount: 350000, 
    status: 'rejected',
    rating: 4.9,
    reviewCount: 456,
    estimatedDuration: '2-3시간',
    availableTime: '오전 10시',
    moveDate: '2024-11-25',
    includedServices: ['운반', '배치'],
    additionalServices: ['포장 서비스'],
    comment: '일정 조율이 어려워 죄송하지만 이번 요청은 수락이 어렵습니다.',
    certifications: ['보험가입', '우수업체', '친환경'],
    companyInfo: {
      phone: '02-3456-7890',
      address: '서울시 강남구 역삼로 789',
      businessNumber: '345-67-89012',
    }
  },
  { 
    id: 3, 
    design: '베란다 확장', 
    company: '빠른이사', 
    date: '2024.10.28', 
    amount: null, 
    status: 'pending',
    rating: 4.8,
    reviewCount: 342,
    estimatedDuration: null,
    availableTime: null,
    moveDate: null,
    includedServices: [],
    additionalServices: [],
    comment: null,
    certifications: ['보험가입', '우수업체'],
    companyInfo: {
      phone: '02-1234-5678',
      address: '서울시 강남구 테헤란로 123',
      businessNumber: '123-45-67890',
    }
  }
];

const mockReviews = [
  { 
    id: 1, 
    company: '프로이사', 
    rating: 5, 
    reviewDate: '2024.11.14',
    moveDate: '2024.11.12',
    design: '우리집 거실 배치도',
    content: '정말 친절하고 꼼꼼하게 이사해주셨어요! 가구 배치도 제가 원하는대로 완벽하게 해주시고, 포장도 정말 꼼꼼하게 해주셔서 파손된 물건이 하나도 없었습니다. 다음에도 꼭 이용하고 싶어요!', 
    helpful: 12,
    amount: 780000,
    services: ['포장', '운반', '배치', '정리']
  },
  { 
    id: 2, 
    company: '안심이사센터', 
    rating: 4, 
    reviewDate: '2024.10.20',
    moveDate: '2024.10.18',
    design: '주방 리모델링',
    content: '시간 약속을 잘 지키고 빠르게 처리해주셨습니다. 가전제품 이전도 안전하게 잘 해주셨어요. 조금 아쉬운 점은 포장재 정리를 좀 더 꼼꼼히 해주셨으면 좋았을 것 같아요.', 
    helpful: 8,
    amount: 1200000,
    services: ['포장', '운반', '배치', '청소', '가구조립']
  },
  { 
    id: 3, 
    company: '빠른이사', 
    rating: 5, 
    reviewDate: '2024.09.15',
    moveDate: '2024.09.13',
    design: '원룸 이사',
    content: '가격도 합리적이고 작업 속도도 빨라서 만족스러웠습니다. 직원분들이 친절하시고 물건을 다룰 때도 조심스럽게 해주셔서 좋았어요.', 
    helpful: 15,
    amount: 350000,
    services: ['포장', '운반', '배치']
  }
];

export default function MyPage() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isMobile, setIsMobile] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [selectedQuoteId, setSelectedQuoteId] = useState<number | null>(null);
  const [quoteType, setQuoteType] = useState<'reverse' | 'direct'>('reverse');
  const [selectedAuctionId, setSelectedAuctionId] = useState<number | null>(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(null);
  const [isAuctionDetailView, setIsAuctionDetailView] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [reviewSortOrder, setReviewSortOrder] = useState<'latest' | 'oldest'>('latest');

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  React.useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  React.useEffect(() => {
    if (confirmPassword && newPassword !== confirmPassword) {
      setPasswordError('비밀번호가 일치하지 않습니다.');
    } else {
      setPasswordError('');
    }
  }, [newPassword, confirmPassword]);

  const handleSaveProfile = () => {
    if (newPassword && newPassword !== confirmPassword) {
      setPasswordError('비밀번호가 일치하지 않습니다.');
      return;
    }
    // 저장 로직
    alert('회원정보가 저장되었습니다.');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError('');
  };

  const tabs = [
    { id: 'overview' as TabType, label: '개요', icon: User },
    { id: 'designs' as TabType, label: '내 3D 도면', icon: FileText },
    { id: 'quotes' as TabType, label: '견적 현황', icon: Receipt },
    { id: 'reviews' as TabType, label: '내 리뷰', icon: MessageSquare },
    { id: 'settings' as TabType, label: '회원정보', icon: Settings }
  ];

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: 'default' | 'primary' | 'success' | 'warning' | 'error' }> = {
      completed: { label: '완료', variant: 'success' },
      draft: { label: '임시저장', variant: 'default' },
      pending: { label: '검토중', variant: 'warning' },
      accepted: { label: '수락', variant: 'success' },
      rejected: { label: '거절', variant: 'error' }
    };
    const config = statusConfig[status] || { label: status, variant: 'default' as const };
    return <SSoKBadge variant={config.variant}>{config.label}</SSoKBadge>;
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* 상단 프로 카 */}
      <SSoKCard className="p-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-4xl">
            {mockUser.avatar}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl mb-1">{mockUser.name}</h2>
            <p className="text-muted text-sm">{mockUser.email}</p>
            <p className="text-muted text-xs mt-1">가입일: {mockUser.joinDate}</p>
          </div>
          <SSoKButton
            variant="outline"
            onClick={() => setActiveTab('settings')}
            className="gap-2"
          >
            <Settings className="w-4 h-4" />
            정보수정
          </SSoKButton>
        </div>
      </SSoKCard>

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveTab('designs')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">3D 도면</p>
          <p className="text-3xl">{mockStats.totalDesigns}</p>
        </SSoKCard>

        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveTab('quotes')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-warning" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">대기중 견적</p>
          <p className="text-3xl">{mockStats.pendingQuotes}</p>
        </SSoKCard>

        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveTab('quotes')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-success" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">완료된 견적</p>
          <p className="text-3xl">{mockStats.completedQuotes}</p>
        </SSoKCard>

        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveTab('reviews')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-primary" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">작성한 리뷰</p>
          <p className="text-3xl">{mockStats.totalReviews}</p>
        </SSoKCard>
      </div>

      {/* 최근 활동 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* 최근 도면 */}
        <SSoKCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg">최근 도면</h3>
            <button
              onClick={() => setActiveTab('designs')}
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              전체보기
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {mockDesigns.slice(0, 3).map((design) => (
              <div
                key={design.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-accent/20 hover:bg-accent/40 hover:shadow-md transition-all cursor-pointer border border-border/50"
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center text-2xl">
                  {design.thumbnail}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{design.name}</p>
                  <p className="text-xs text-muted">{design.date}</p>
                </div>
                {getStatusBadge(design.status)}
              </div>
            ))}
          </div>
        </SSoKCard>

        {/* 최근 견적 */}
        <SSoKCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg">최근 견적</h3>
            <button
              onClick={() => setActiveTab('quotes')}
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              전체보기
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {mockDirectQuotes.slice(0, 3).map((quote) => (
              <div
                key={quote.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-accent/20 hover:bg-accent/40 hover:shadow-md transition-all cursor-pointer border border-border/50"
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                  <Building className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{quote.company}</p>
                  <p className="text-xs text-muted">{quote.amount ? quote.amount.toLocaleString() + '원' : '응답 대기중'}</p>
                </div>
                {getStatusBadge(quote.status)}
              </div>
            ))}
          </div>
        </SSoKCard>
      </div>
    </div>
  );

  const renderDesigns = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl">내 3D 도면</h2>
        <SSoKButton variant="primary" className="gap-2">
          <FileText className="w-4 h-4" />
          새 도면 만들기
        </SSoKButton>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockDesigns.map((design) => (
          <SSoKCard key={design.id} className="group hover:shadow-xl transition-all">
            <div className="aspect-video bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center text-6xl cursor-pointer overflow-hidden rounded-t-xl">
              {design.thumbnail}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="text-base flex-1 cursor-pointer">{design.name}</h3>
                <div className="flex items-center gap-2">
                  {getStatusBadge(design.status)}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(openMenuId === design.id ? null : design.id);
                      }}
                      className="p-1.5 rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <MoreVertical className="w-4 h-4 text-muted" />
                    </button>
                    {openMenuId === design.id && (
                      <div className="absolute right-0 top-full mt-1 bg-card border border-border rounded-xl shadow-lg py-1 z-50 min-w-[120px]">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(null);
                            // 수정 로직
                          }}
                          className="w-full px-4 py-2 text-left text-sm transition-all flex items-center gap-2 group/edit"
                        >
                          <Edit className="w-3.5 h-3.5 transition-transform group-hover/edit:scale-110 group-hover/edit:text-primary" />
                          <span className="group-hover/edit:text-primary">수정</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(null);
                            // 삭제 로직
                          }}
                          className="w-full px-4 py-2 text-left text-sm transition-all flex items-center gap-2 group/delete"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-600 transition-transform group-hover/delete:scale-110" />
                          <span className="text-red-600 group-hover/delete:text-red-700">삭제</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {design.date}
              </p>
            </div>
          </SSoKCard>
        ))}
      </div>
    </div>
  );

  const renderQuotes = () => {
    // 역경매 상세 화면
    if (isAuctionDetailView && selectedAuctionId) {
      const auction = mockReverseAuctions.find(a => a.id === selectedAuctionId);
      if (!auction) return null;

      return (
        <div className="space-y-6 animate-fadeIn">
          {/* 뒤로가기 버튼 */}
          <SSoKButton
            variant="outline"
            onClick={() => {
              setIsAuctionDetailView(false);
              setSelectedCompanyId(null);
            }}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            견적 목록으로
          </SSoKButton>

          {/* Organism1: 배치도 상세 정보 */}
          <SSoKCard className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h2 className="text-xl mb-2">{auction.design}</h2>
                <div className="grid md:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted" />
                    <span className="text-muted">요청일:</span>
                    <span>{auction.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-muted" />
                    <span className="text-muted">받은 견적:</span>
                    <span className="text-primary">{auction.quotesReceived}개</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted" />
                    <span className="text-muted">출발지:</span>
                    <span>서울시 강남구</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Home className="w-4 h-4 text-muted" />
                    <span className="text-muted">도착지:</span>
                    <span>서울시 송파구</span>
                  </div>
                </div>
              </div>
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center text-3xl flex-shrink-0">
                🏠
              </div>
            </div>
          </SSoKCard>

          {/* Organism3: 견적 보낸 업체 리스트 (2단 분할) */}
          <div className="flex gap-6">
            {/* 왼쪽: 업체 목록 */}
            <div className="w-80 flex-shrink-0 space-y-3">
              <h3 className="text-lg">받은 견적 ({auction.quotesReceived})</h3>
              <div className="space-y-3 max-h-[calc(100vh-400px)] overflow-y-auto pr-2">
                {auction.quotes
                  .sort((a, b) => a.amount - b.amount)
                  .map((quote, index) => (
                    <SSoKCard
                      key={quote.id}
                      className={`p-3 transition-all cursor-pointer ${
                        selectedCompanyId === quote.id
                          ? 'shadow-xl border-2 border-primary bg-primary/5'
                          : 'hover:shadow-lg border-2 border-transparent'
                      } ${index === 0 ? 'border-success/50' : ''}`}
                      onClick={() => setSelectedCompanyId(quote.id)}
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm">{quote.company}</h4>
                          {index === 0 && (
                            <SSoKBadge variant="success" className="text-xs">최저가</SSoKBadge>
                          )}
                          {quote.status === 'accepted' && (
                            <SSoKBadge variant="primary" className="text-xs">선택됨</SSoKBadge>
                          )}
                        </div>
                        <p className="text-xs text-muted flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {quote.date}
                        </p>
                        <div className="pt-2 border-t border-border/30">
                          <p className="text-xl text-primary">
                            {quote.amount.toLocaleString()}원
                          </p>
                        </div>
                      </div>
                    </SSoKCard>
                  ))}
              </div>
            </div>

            {/* 오른쪽: 업체 상세 */}
            <div className="hidden md:block flex-1 relative h-[calc(100vh-240px)]">
              {selectedCompanyId ? (
                (() => {
                  const selectedQuote = auction.quotes.find(q => q.id === selectedCompanyId);
                  if (!selectedQuote) return null;

                  return (
                    <div
                      className="absolute inset-0 animate-slideIn"
                      key={`company-${selectedCompanyId}`}
                    >
                      <SSoKCard className="h-full flex flex-col">
                        {/* 헤더 */}
                        <div className="p-6 border-b border-border/30">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h3 className="text-xl mb-1">{selectedQuote.company}</h3>
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1">
                                  <Star className="w-4 h-4 text-warning fill-yellow-400" />
                                  <span className="text-sm">{selectedQuote.rating}</span>
                                  <span className="text-sm text-muted">({selectedQuote.reviewCount}개 리뷰)</span>
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => setSelectedCompanyId(null)}
                              className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors"
                            >
                              <X className="w-5 h-5 text-muted" />
                            </button>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {selectedQuote.certifications.map((cert) => (
                              <SSoKBadge key={cert} variant="success" className="text-xs">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                {cert}
                              </SSoKBadge>
                            ))}
                          </div>
                        </div>

                        {/* 컨텐츠 스크롤 영역 */}
                        <div className="flex-1 overflow-y-auto p-8 space-y-8">
                          {/* 견적 금액 */}
                          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-8 border-2 border-primary/30">
                            <div className="text-center">
                              <p className="text-muted mb-3">총 견적 금액</p>
                              <div className="flex items-baseline justify-center gap-2 mb-2">
                                <span className="text-5xl text-primary">{selectedQuote.amount.toLocaleString()}</span>
                                <span className="text-2xl">원</span>
                              </div>
                              <p className="text-muted text-sm">부가세 포함</p>
                            </div>
                          </div>

                          {/* 업체 정보 */}
                          <div>
                            <h4 className="text-lg mb-4">업체 정보</h4>
                            <div className="space-y-3">
                              <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                                <Phone className="w-5 h-5 text-muted flex-shrink-0" />
                                <span className="text-base">{selectedQuote.companyInfo.phone}</span>
                              </div>
                              <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/20">
                                <MapPin className="w-5 h-5 text-muted mt-0.5 flex-shrink-0" />
                                <span className="text-base leading-relaxed">{selectedQuote.companyInfo.address}</span>
                              </div>
                              <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                                <FileText className="w-5 h-5 text-muted flex-shrink-0" />
                                <span className="text-base">사업자번호: {selectedQuote.companyInfo.businessNumber}</span>
                              </div>
                            </div>
                          </div>

                          {/* 작업 일정 */}
                          <div>
                            <h4 className="text-lg mb-4">작업 일정</h4>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between p-4 rounded-xl bg-accent/20">
                                <div className="flex items-center gap-3">
                                  <Calendar className="w-5 h-5 text-primary" />
                                  <span className="text-muted">이사 날짜</span>
                                </div>
                                <span className="text-base">{selectedQuote.availableTime}</span>
                              </div>
                              <div className="flex items-center justify-between p-4 rounded-xl bg-accent/20">
                                <div className="flex items-center gap-3">
                                  <Clock className="w-5 h-5 text-primary" />
                                  <span className="text-muted">예상 소요 시간</span>
                                </div>
                                <span className="text-base">{selectedQuote.estimatedDuration}</span>
                              </div>
                            </div>
                          </div>

                          {/* 포함 서비스 */}
                          <div>
                            <h4 className="text-lg mb-4">포함 서비스</h4>
                            <div className="grid grid-cols-2 gap-3">
                              {selectedQuote.includedServices.map((service) => (
                                <div key={service} className="flex items-center gap-3 p-3 rounded-lg bg-accent/30 border border-border/30">
                                  <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                                  <span className="text-base">{service}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* 추가 서비스 */}
                          {selectedQuote.additionalServices.length > 0 && (
                            <div>
                              <h4 className="text-lg mb-4">추가 가능 서비스</h4>
                              <div className="space-y-2">
                                {selectedQuote.additionalServices.map((service) => (
                                  <div key={service} className="flex items-center justify-between p-3 rounded-lg bg-input-background border border-input">
                                    <div className="flex items-center gap-3">
                                      <Package className="w-4 h-4 text-muted flex-shrink-0" />
                                      <span className="text-base">{service}</span>
                                    </div>
                                    <span className="text-muted text-sm">(별도 문의)</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* 업체 메시지 */}
                          <div>
                            <h4 className="text-lg mb-4">업체 메시지</h4>
                            <div className="bg-accent/30 rounded-xl p-5 border border-border/30">
                              <div className="flex items-start gap-3">
                                <MessageCircle className="w-5 h-5 text-muted mt-0.5 flex-shrink-0" />
                                <p className="text-base leading-relaxed">{selectedQuote.comment}</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 하단 액션 버튼 */}
                        <div className="px-6 py-4 border-t border-border/30 space-y-2">
                          {auction.status === 'completed' && auction.selectedCompanyId === selectedQuote.id ? (
                            <>
                              <SSoKButton 
                                variant="primary" 
                                className="w-full py-3"
                                onClick={() => {
                                  // 리뷰 작성 로직
                                  alert('리뷰 작성 화면으로 이동합니다.');
                                }}
                              >
                                <Star className="w-4 h-4 mr-1.5" />
                                리뷰 작성하기
                              </SSoKButton>
                              <div className="grid grid-cols-2 gap-2">
                                <SSoKButton variant="ghost" className="w-full">
                                  <MessageCircle className="w-4 h-4 mr-1.5" />
                                  문의하기
                                </SSoKButton>
                                <SSoKButton variant="ghost" className="w-full">
                                  <Phone className="w-4 h-4 mr-1.5" />
                                  전화하기
                                </SSoKButton>
                              </div>
                            </>
                          ) : auction.status === 'completed' ? (
                            <div className="p-4 bg-accent/30 rounded-xl border border-border/30 text-center">
                              <div className="flex flex-col items-center gap-2">
                                <div className="w-12 h-12 rounded-full bg-muted/20 flex items-center justify-center">
                                  <CheckCircle2 className="w-6 h-6 text-muted" />
                                </div>
                                <div>
                                  <p className="text-sm mb-1">이 견적은 마감되었습니다</p>
                                  <p className="text-xs text-muted">다른 업체가 선택되어 진행이 완료되었습니다</p>
                                </div>
                              </div>
                            </div>
                          ) : selectedQuote.status === 'accepted' ? (
                            <>
                              <div className="p-3 bg-success/10 rounded-xl border border-success/30 mb-2">
                                <div className="flex items-center gap-2">
                                  <CheckCircle2 className="w-4 h-4 text-success" />
                                  <span className="text-sm text-success">선택한 업체입니다</span>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <SSoKButton variant="ghost" className="w-full">
                                  <MessageCircle className="w-4 h-4 mr-1.5" />
                                  문의하기
                                </SSoKButton>
                                <SSoKButton variant="ghost" className="w-full">
                                  <Phone className="w-4 h-4 mr-1.5" />
                                  전화하기
                                </SSoKButton>
                              </div>
                            </>
                          ) : (
                            <>
                              <SSoKButton variant="primary" className="w-full py-3">
                                <CheckCircle2 className="w-4 h-4 mr-1.5" />
                                이 업체 선택하기
                              </SSoKButton>
                              <div className="grid grid-cols-2 gap-2">
                                <SSoKButton variant="ghost" className="w-full">
                                  <MessageCircle className="w-4 h-4 mr-1.5" />
                                  문의하기
                                </SSoKButton>
                                <SSoKButton variant="ghost" className="w-full">
                                  <Phone className="w-4 h-4 mr-1.5" />
                                  전화하기
                                </SSoKButton>
                              </div>
                            </>
                          )}
                        </div>
                      </SSoKCard>
                    </div>
                  );
                })()
              ) : (
                <SSoKCard className="h-full flex items-center justify-center">
                  <div className="p-12 text-center">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <Building className="w-10 h-10 text-primary" />
                    </div>
                    <h3 className="text-xl mb-2">업체를 선택해주세요</h3>
                    <p className="text-muted text-sm">
                      왼쪽 목록에서 업체를 클릭하면
                      <br />
                      상세 견적 내용을 확인할 수 있습니다
                    </p>
                  </div>
                </SSoKCard>
              )}
            </div>
          </div>
        </div>
      );
    }

    // 기본 견적 목록 화면
    return (
    <div className="flex gap-6 h-[calc(100vh-160px)]">
      {/* 왼쪽: 견적 목록 */}
      <div className="w-full md:w-96 flex-shrink-0 flex flex-col">
        <h2 className="text-2xl mb-3">견적 현황</h2>
        
        {/* 견적 방식 탭 */}
        <div className="flex gap-2 p-1 bg-accent/30 rounded-xl mb-4">
          <button
            onClick={() => {
              setQuoteType('reverse');
              setSelectedQuoteId(null);
              setSelectedAuctionId(null);
            }}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all ${
              quoteType === 'reverse'
                ? 'bg-card shadow-md text-primary'
                : 'hover:bg-card/50 text-muted'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span className="text-sm">역경매</span>
          </button>
          <button
            onClick={() => {
              setQuoteType('direct');
              setSelectedQuoteId(null);
              setSelectedAuctionId(null);
            }}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all ${
              quoteType === 'direct'
                ? 'bg-card shadow-md text-primary'
                : 'hover:bg-card/50 text-muted'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span className="text-sm">직접 선택</span>
          </button>
        </div>

        {/* 역경매 목록 */}
        {quoteType === 'reverse' && !isAuctionDetailView && (
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {mockReverseAuctions
              .sort((a, b) => {
                // 날짜를 비교 (최신순)
                const dateA = new Date(a.date.replace(/\./g, '-'));
                const dateB = new Date(b.date.replace(/\./g, '-'));
                return dateB.getTime() - dateA.getTime();
              })
              .map((auction) => (
              <SSoKCard 
                key={auction.id} 
                className={`p-5 transition-all cursor-pointer ${
                  selectedAuctionId === auction.id 
                    ? 'shadow-xl border-2 border-primary bg-primary/5' 
                    : 'hover:shadow-lg border-2 border-transparent hover:border-primary/30'
                }`}
                onClick={() => {
                  // 같은 견적을 다시 클릭하면 토글
                  if (selectedAuctionId === auction.id && isAuctionDetailView) {
                    setIsAuctionDetailView(false);
                    setSelectedAuctionId(null);
                    setSelectedCompanyId(null);
                  } else {
                    setSelectedAuctionId(auction.id);
                    setSelectedQuoteId(null);
                    setSelectedCompanyId(null);
                    setIsAuctionDetailView(true);
                  }
                }}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-base truncate">{auction.design}</h3>
                        {auction.status === 'completed' && (
                          <SSoKBadge variant="success" className="text-xs flex-shrink-0">완료</SSoKBadge>
                        )}
                        {auction.status === 'in-progress' && (
                          <SSoKBadge variant="primary" className="text-xs flex-shrink-0">진행중</SSoKBadge>
                        )}
                        {auction.status === 'waiting' && (
                          <span className="text-xs flex-shrink-0 px-2.5 py-1 rounded-lg bg-accent text-muted border border-border">
                            대기중
                          </span>
                        )}
                        {auction.status === 'active' && (
                          <SSoKBadge variant="warning" className="text-xs flex-shrink-0">견적중</SSoKBadge>
                        )}
                      </div>
                      <p className="text-xs text-muted flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {auction.date}
                      </p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-border/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Receipt className="w-4 h-4 text-primary" />
                      <span className="text-sm">
                        견적 <span className="text-primary">{auction.quotesReceived}개</span> 도착
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted" />
                  </div>
                </div>
              </SSoKCard>
            ))}
          </div>
        )}

        {/* 직접 선택 목록 */}
        {quoteType === 'direct' && (
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {mockDirectQuotes.map((quote) => (
              <SSoKCard 
                key={quote.id} 
                className={`p-5 transition-all cursor-pointer ${
                  selectedQuoteId === quote.id 
                    ? 'shadow-xl border-2 border-primary bg-primary/5' 
                    : 'hover:shadow-lg border-2 border-transparent'
                }`}
                onClick={() => {
                  // 같은 견적을 다시 클릭하면 토글
                  if (selectedQuoteId === quote.id) {
                    setSelectedQuoteId(null);
                  } else {
                    setSelectedQuoteId(quote.id);
                    setSelectedAuctionId(null);
                  }
                }}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base">{quote.company}</h3>
                    {getStatusBadge(quote.status)}
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-2">도면: {quote.design}</p>
                    <p className="text-xs text-muted flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {quote.date}
                    </p>
                  </div>
                  {quote.amount && (
                    <div className="pt-3 border-t border-border/30">
                      <p className="text-xl text-primary">{quote.amount.toLocaleString()}원</p>
                    </div>
                  )}
                  {!quote.amount && quote.status === 'pending' && (
                    <div className="pt-3 border-t border-border/30">
                      <p className="text-sm text-muted">응답 대기중...</p>
                    </div>
                  )}
                </div>
              </SSoKCard>
            ))}
          </div>
        )}
      </div>

      {/* 오른쪽: 견적 상세 */}
      <div className="hidden md:block flex-1 relative">
        {quoteType === 'reverse' && selectedAuctionId ? (
          <div 
            className="absolute inset-0 animate-slideIn"
            key={`auction-${selectedAuctionId}`}
          >
            <SSoKCard className="h-full flex flex-col">
              <div className="p-6 border-b border-border/30 flex-shrink-0">
                <div>
                  <h3 className="text-xl mb-2">
                    {mockReverseAuctions.find(a => a.id === selectedAuctionId)?.design}
                  </h3>
                  <p className="text-sm text-muted">
                    총 {mockReverseAuctions.find(a => a.id === selectedAuctionId)?.quotesReceived}개의 견적이 도착했습니다
                  </p>
                </div>
              </div>

              {/* 받은 견적 목록 - 스크롤 가능 */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-4">
                  {(() => {
                    const selectedAuction = mockReverseAuctions.find(a => a.id === selectedAuctionId);
                    if (!selectedAuction?.quotes || selectedAuction.quotes.length === 0) {
                      return (
                        <div className="h-full flex items-center justify-center">
                          <div className="text-center p-8">
                            <div className="w-20 h-20 rounded-full bg-muted/20 flex items-center justify-center mx-auto mb-4">
                              <Receipt className="w-10 h-10 text-muted" />
                            </div>
                            <h3 className="text-xl mb-2">아직 견적이 도착하지 않았습니다</h3>
                            <p className="text-sm text-muted mb-6">
                              업체들이 견적을 검토 중입니다.<br />
                              곧 견적이 도착할 예정이에요!
                            </p>
                            <SSoKButton variant="outline">
                              알림 설정하기
                            </SSoKButton>
                          </div>
                        </div>
                      );
                    }
                    
                    return selectedAuction.quotes.sort((a, b) => a.amount - b.amount).map((quote, index) => (
                      <SSoKCard 
                        key={quote.id} 
                        className={`p-5 hover:shadow-lg transition-all cursor-pointer ${
                          index === 0 ? 'border-2 border-success bg-success/5' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-3">
                              {index === 0 && (
                                <SSoKBadge variant="success">최저가</SSoKBadge>
                              )}
                              <h4 className="text-base">{quote.company}</h4>
                            </div>
                            <p className="text-xs text-muted mb-3 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {quote.date}
                            </p>
                            <p className="text-2xl text-primary mb-4">
                              {quote.amount.toLocaleString()}원
                            </p>
                            <div className="flex gap-2">
                              <SSoKButton variant="primary" size="sm" className="flex-1">
                                이 업체 선택
                              </SSoKButton>
                              <SSoKButton variant="outline" size="sm">
                                상세보기
                              </SSoKButton>
                            </div>
                          </div>
                        </div>
                      </SSoKCard>
                    ));
                  })()}
                </div>
              </div>
            </SSoKCard>
          </div>
        ) : quoteType === 'direct' && selectedQuoteId ? (
          (() => {
            const selectedQuote = mockDirectQuotes.find(q => q.id === selectedQuoteId);
            if (!selectedQuote) return null;

            return (
              <div 
                className="absolute inset-0 animate-slideIn"
                key={`quote-${selectedQuoteId}`}
              >
                <SSoKCard className="h-full flex flex-col overflow-hidden">
                  {/* 헤더 */}
                  <div className="p-6 border-b border-border/30">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl mb-1">{selectedQuote.company}</h3>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-warning fill-warning" />
                            <span className="text-sm">{selectedQuote.rating}</span>
                            <span className="text-sm text-muted">({selectedQuote.reviewCount}개 리뷰)</span>
                          </div>
                        </div>
                        <p className="text-sm text-muted">도면: {selectedQuote.design}</p>
                      </div>
                      {getStatusBadge(selectedQuote.status)}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {selectedQuote.certifications.map((cert) => (
                        <SSoKBadge key={cert} variant="success" className="text-xs">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          {cert}
                        </SSoKBadge>
                      ))}
                    </div>
                  </div>

                  {/* 컨텐츠 스크롤 영역 */}
                  <div className="flex-1 overflow-y-auto p-8 space-y-8">
                    {/* 응답 대기중인 경우 */}
                    {selectedQuote.status === 'pending' && !selectedQuote.amount && (
                      <div className="bg-warning/10 border-2 border-warning/30 rounded-xl p-8 text-center">
                        <Clock className="w-12 h-12 text-warning mx-auto mb-3" />
                        <h4 className="text-lg mb-2">업체의 응답을 기다리는 중입니다</h4>
                        <p className="text-muted">곧 견적이 도착할 예정입니다</p>
                      </div>
                    )}

                    {/* 거절된 경우 */}
                    {selectedQuote.status === 'rejected' && selectedQuote.comment && (
                      <div className="bg-error/10 border-2 border-error/30 rounded-xl p-8">
                        <div className="flex items-start gap-3">
                          <XCircle className="w-6 h-6 text-error flex-shrink-0 mt-0.5" />
                          <div>
                            <h4 className="text-lg mb-2 text-error">견적 거절</h4>
                            <p className="text-base leading-relaxed">{selectedQuote.comment}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 견적 금액 (수락된 경우) */}
                    {selectedQuote.amount && selectedQuote.status === 'accepted' && (
                      <>
                        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-8 border-2 border-primary/30">
                          <div className="text-center">
                            <p className="text-muted mb-3">총 견적 금액</p>
                            <div className="flex items-baseline justify-center gap-2 mb-2">
                              <span className="text-5xl text-primary">{selectedQuote.amount.toLocaleString()}</span>
                              <span className="text-2xl">원</span>
                            </div>
                            <p className="text-muted text-sm">부가세 포함</p>
                          </div>
                        </div>

                        {/* 업체 정보 */}
                        <div>
                          <h4 className="text-lg mb-4">업체 정보</h4>
                          <div className="space-y-3">
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                              <Phone className="w-5 h-5 text-muted flex-shrink-0" />
                              <span className="text-base">{selectedQuote.companyInfo.phone}</span>
                            </div>
                            <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/20">
                              <MapPin className="w-5 h-5 text-muted mt-0.5 flex-shrink-0" />
                              <span className="text-base leading-relaxed">{selectedQuote.companyInfo.address}</span>
                            </div>
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                              <FileText className="w-5 h-5 text-muted flex-shrink-0" />
                              <span className="text-base">사업자번호: {selectedQuote.companyInfo.businessNumber}</span>
                            </div>
                          </div>
                        </div>

                        {/* 작업 일정 */}
                        {selectedQuote.moveDate && selectedQuote.availableTime && (
                          <div>
                            <h4 className="text-lg mb-4">작업 일정</h4>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between p-4 rounded-xl bg-accent/20">
                                <div className="flex items-center gap-3">
                                  <Calendar className="w-5 h-5 text-primary" />
                                  <span className="text-muted">이사 날짜</span>
                                </div>
                                <span className="text-base">{selectedQuote.moveDate} {selectedQuote.availableTime}</span>
                              </div>
                              {selectedQuote.estimatedDuration && (
                                <div className="flex items-center justify-between p-4 rounded-xl bg-accent/20">
                                  <div className="flex items-center gap-3">
                                    <Clock className="w-5 h-5 text-primary" />
                                    <span className="text-muted">예상 소요 시간</span>
                                  </div>
                                  <span className="text-base">{selectedQuote.estimatedDuration}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* 포함 서비스 */}
                        {selectedQuote.includedServices.length > 0 && (
                          <div>
                            <h4 className="text-lg mb-4">포함 서비스</h4>
                            <div className="grid grid-cols-2 gap-3">
                              {selectedQuote.includedServices.map((service) => (
                                <div key={service} className="flex items-center gap-3 p-3 rounded-lg bg-accent/30 border border-border/30">
                                  <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                                  <span className="text-base">{service}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 추가 서비스 */}
                        {selectedQuote.additionalServices.length > 0 && (
                          <div>
                            <h4 className="text-lg mb-4">추가 가능 서비스</h4>
                            <div className="space-y-2">
                              {selectedQuote.additionalServices.map((service) => (
                                <div key={service} className="flex items-center justify-between p-3 rounded-lg bg-input-background border border-input">
                                  <div className="flex items-center gap-3">
                                    <Package className="w-4 h-4 text-muted flex-shrink-0" />
                                    <span className="text-base">{service}</span>
                                  </div>
                                  <span className="text-muted text-sm">(별도 문의)</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 업체 메시지 */}
                        {selectedQuote.comment && (
                          <div>
                            <h4 className="text-lg mb-4">업체 메시지</h4>
                            <div className="bg-accent/30 rounded-xl p-5 border border-border/30">
                              <div className="flex items-start gap-3">
                                <MessageCircle className="w-5 h-5 text-muted mt-0.5 flex-shrink-0" />
                                <p className="text-base leading-relaxed">{selectedQuote.comment}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {/* 업체 정보만 표시 (거절되었지만 정보는 보여주기) */}
                    {selectedQuote.status === 'rejected' && (
                      <div>
                        <h4 className="text-lg mb-4">업체 정보</h4>
                        <div className="space-y-3">
                          <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                            <Phone className="w-5 h-5 text-muted flex-shrink-0" />
                            <span className="text-base">{selectedQuote.companyInfo.phone}</span>
                          </div>
                          <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/20">
                            <MapPin className="w-5 h-5 text-muted mt-0.5 flex-shrink-0" />
                            <span className="text-base leading-relaxed">{selectedQuote.companyInfo.address}</span>
                          </div>
                          <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                            <FileText className="w-5 h-5 text-muted flex-shrink-0" />
                            <span className="text-base">사업자번호: {selectedQuote.companyInfo.businessNumber}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 하단 액션 버튼 */}
                  <div className="px-6 py-4 border-t border-border/30 space-y-2">
                    {selectedQuote.status === 'accepted' && (
                      <>
                        <SSoKButton variant="primary" className="w-full py-3">
                          <CheckCircle2 className="w-4 h-4 mr-1.5" />
                          이사 확정하기
                        </SSoKButton>
                        <div className="grid grid-cols-2 gap-2">
                          <SSoKButton variant="ghost" className="w-full">
                            <MessageCircle className="w-4 h-4 mr-1.5" />
                            문의하기
                          </SSoKButton>
                          <SSoKButton variant="ghost" className="w-full">
                            <Phone className="w-4 h-4 mr-1.5" />
                            전화하기
                          </SSoKButton>
                        </div>
                      </>
                    )}
                    {selectedQuote.status === 'pending' && (
                      <div className="grid grid-cols-2 gap-2">
                        <SSoKButton variant="ghost" className="w-full">
                          <MessageCircle className="w-4 h-4 mr-1.5" />
                          문의하기
                        </SSoKButton>
                        <SSoKButton variant="ghost" className="w-full">
                          <Phone className="w-4 h-4 mr-1.5" />
                          전화하기
                        </SSoKButton>
                      </div>
                    )}
                    {selectedQuote.status === 'rejected' && (
                      <SSoKButton variant="outline" className="w-full">
                        다른 업체 찾기
                      </SSoKButton>
                    )}
                  </div>
                </SSoKCard>
              </div>
            );
          })()
        ) : (
          <div className="h-full flex items-center justify-center">
            <SSoKCard className="p-12 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                {quoteType === 'reverse' ? (
                  <Layers className="w-10 h-10 text-primary" />
                ) : (
                  <UserCheck className="w-10 h-10 text-primary" />
                )}
              </div>
              <h3 className="text-xl mb-2">
                {quoteType === 'reverse' ? '역경매 견적을 선택해주세요' : '직접 선택 견적을 선택해주세요'}
              </h3>
              <p className="text-muted text-sm">
                {quoteType === 'reverse' 
                  ? '왼쪽 목록서 도면을 클릭하면\n받은 견적들을 비교할 수 있습니다'
                  : '왼쪽 목록에서 견적을 클릭하면\n상세 내용을 확인할 수 있습니다'
                }
              </p>
            </SSoKCard>
          </div>
        )}
      </div>
    </div>
    );
  };

  const renderReviews = () => {
    // 날짜별 정렬
    const sortedReviews = [...mockReviews].sort((a, b) => {
      const dateA = new Date(a.reviewDate.replace(/\./g, '-'));
      const dateB = new Date(b.reviewDate.replace(/\./g, '-'));
      return reviewSortOrder === 'latest' ? dateB.getTime() - dateA.getTime() : dateA.getTime() - dateB.getTime();
    });

    return (
      <div className="space-y-6">
        {/* 헤더 & 정렬 */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl mb-1">내가 쓴 리뷰</h2>
            <p className="text-sm text-muted">총 {mockReviews.length}개의 리뷰</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setReviewSortOrder('latest')}
              className={`px-4 py-2 rounded-xl text-sm transition-all ${
                reviewSortOrder === 'latest'
                  ? 'bg-primary text-white shadow-lg'
                  : 'bg-card hover:bg-accent/50 text-muted'
              }`}
            >
              최신순
            </button>
            <button
              onClick={() => setReviewSortOrder('oldest')}
              className={`px-4 py-2 rounded-xl text-sm transition-all ${
                reviewSortOrder === 'oldest'
                  ? 'bg-primary text-white shadow-lg'
                  : 'bg-card hover:bg-accent/50 text-muted'
              }`}
            >
              오래된순
            </button>
          </div>
        </div>

        {/* 리뷰 목록 */}
        <div className="space-y-4">
          {sortedReviews.map((review) => (
            <SSoKCard key={review.id} className="p-6 hover:shadow-lg transition-all">
              {/* 헤더: 업체명, 평점, 메뉴 */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg truncate">{review.company}</h3>
                    <SSoKBadge variant="primary" className="text-xs">완료</SSoKBadge>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-border'
                          }`}
                        />
                      ))}
                      <span className="text-sm ml-1">{review.rating}.0</span>
                    </div>
                    <span className="text-xs text-muted">•</span>
                    <span className="text-xs text-muted flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      작성일: {review.reviewDate}
                    </span>
                  </div>
                </div>
                <div className="relative flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenMenuId(openMenuId === review.id ? null : review.id);
                    }}
                    className="p-1.5 rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <MoreVertical className="w-4 h-4 text-muted" />
                  </button>
                  {openMenuId === review.id && (
                    <div className="absolute right-0 top-full mt-1 bg-card border border-border rounded-xl shadow-lg py-1 z-50 min-w-[120px]">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(null);
                          alert('리뷰 수정 기능은 준비중입니다.');
                        }}
                        className="w-full px-4 py-2 text-left text-sm transition-all flex items-center gap-2 hover:bg-accent/50"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>수정</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(null);
                          if (confirm('정말로 이 리뷰를 삭제하시겠습니까?')) {
                            alert('리뷰가 삭제되었습니다.');
                          }
                        }}
                        className="w-full px-4 py-2 text-left text-sm transition-all flex items-center gap-2 hover:bg-accent/50"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-error" />
                        <span className="text-error">삭제</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* 이사 정보 */}
              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-border/30">
                <div className="flex items-center gap-2 text-sm text-muted">
                  <FileText className="w-4 h-4" />
                  <span>{review.design}</span>
                </div>
                <span className="text-xs text-muted">•</span>
                <div className="flex items-center gap-2 text-sm text-muted">
                  <Clock className="w-4 h-4" />
                  <span>이사일: {review.moveDate}</span>
                </div>
                <span className="text-xs text-muted">•</span>
                <span className="text-sm text-muted">
                  {review.amount.toLocaleString()}원
                </span>
              </div>

              {/* 리뷰 내용 */}
              <p className="text-sm leading-relaxed mb-4">{review.content}</p>

              {/* 서비스 태그 */}
              <div className="flex items-center gap-2 flex-wrap mb-4">
                {review.services.map((service, idx) => (
                  <SSoKBadge key={idx} variant="secondary" className="text-xs">
                    {service}
                  </SSoKBadge>
                ))}
              </div>

              {/* 하단: 도움됨 */}
              <div className="flex items-center justify-between pt-4 border-t border-border/30">
                <p className="text-xs text-muted">이 리뷰가 {review.helpful}명에게 도움이 되었습니다</p>
                <SSoKButton variant="ghost" className="text-xs">
                  이사 업체 다시 보기
                </SSoKButton>
              </div>
            </SSoKCard>
          ))}
        </div>

        {/* 리뷰가 없을 때 */}
        {mockReviews.length === 0 && (
          <SSoKCard className="p-12 text-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-10 h-10 text-primary" />
            </div>
            <h3 className="text-xl mb-2">아직 작성한 리뷰가 없습니다</h3>
            <p className="text-muted text-sm mb-6">
              완료된 이사에 대한 리뷰를 작성해보세요
            </p>
            <SSoKButton variant="primary" onClick={() => setActiveTab('quotes')}>
              견적 현황 보기
            </SSoKButton>
          </SSoKCard>
        )}
      </div>
    );
  };

  const renderSettings = () => (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h2 className="text-2xl">회원정보 수정</h2>

      <SSoKCard className="p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-2">이름</label>
            <input
              type="text"
              defaultValue={mockUser.name}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">이메일</label>
            <input
              type="email"
              defaultValue={mockUser.email}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">전화번호</label>
            <input
              type="tel"
              defaultValue={mockUser.phone}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">비밀번호 변경</label>
            <input
              type="password"
              placeholder="새 비밀번호"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all mb-2"
            />
            <input
              type="password"
              placeholder="비밀번호 확인"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl border bg-card focus:outline-none focus:ring-2 transition-all ${
                passwordError 
                  ? 'border-red-500 focus:ring-red-500/50' 
                  : 'border-border focus:ring-primary/50'
              }`}
            />
            {passwordError && (
              <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
                <XCircle className="w-4 h-4" />
                {passwordError}
              </p>
            )}
            {confirmPassword && !passwordError && (
              <p className="text-sm text-green-600 mt-2 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                비밀번호가 일치합니다.
              </p>
            )}
          </div>
          <div className="flex gap-3 pt-4">
            <SSoKButton 
              variant="primary" 
              className="flex-1"
              onClick={handleSaveProfile}
            >
              저장하기
            </SSoKButton>
            <SSoKButton 
              variant="outline"
              onClick={() => {
                setNewPassword('');
                setConfirmPassword('');
                setPasswordError('');
              }}
            >
              취소
            </SSoKButton>
          </div>
        </div>
      </SSoKCard>

      <SSoKCard className="p-6 border-error/30">
        <h3 className="text-base mb-3 text-error">회원 탈퇴</h3>
        <p className="text-sm text-muted mb-4">
          회원 탈퇴 시 모 이터가 삭제되며 구할 수 없습니다.
        </p>
        <SSoKButton variant="outline" className="text-error border-error hover:bg-error/10">
          회원 탈퇴하기
        </SSoKButton>
      </SSoKCard>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* 사이드바 (데스크톱) */}
          {!isMobile && (
            <aside className="w-64 flex-shrink-0">
              <SSoKCard className="p-4 sticky top-8">
                <nav className="space-y-1">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                          activeTab === tab.id
                            ? 'bg-primary text-white shadow-lg'
                            : 'hover:bg-accent/50 text-foreground'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </SSoKCard>
            </aside>
          )}

          {/* 메인 콘텐츠 */}
          <main className="flex-1 min-w-0">
            {/* 모바일 탭 */}
            {isMobile && (
              <div className="mb-6 overflow-x-auto">
                <div className="flex gap-2 pb-2">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                          activeTab === tab.id
                            ? 'bg-primary text-white shadow-lg'
                            : 'bg-card hover:bg-accent/50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-sm">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 콘텐츠 영역 */}
            <div className="animate-fadeIn">
              {activeTab === 'overview' && renderOverview()}
              {activeTab === 'designs' && renderDesigns()}
              {activeTab === 'quotes' && renderQuotes()}
              {activeTab === 'reviews' && renderReviews()}
              {activeTab === 'settings' && renderSettings()}
            </div>
          </main>
        </div>
      </div>

      {/* CSS 애니메이션 */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}