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
  CheckCircle2,
  Send,
  TrendingUp,
  Award,
  DollarSign,
  Users
} from 'lucide-react';
import { SSoKCard } from '../components/SSoKCard';
import { SSoKButton } from '../components/SSoKButton';
import { SSoKBadge } from '../components/SSoKBadge';

type TabType = 'overview' | 'requests' | 'sentQuotes' | 'reviews' | 'settings';

// 임시 데이터
const mockPartner = {
  companyName: '안심이사센터',
  email: 'partner@ansim.com',
  phone: '02-1234-5678',
  address: '서울시 강남구 테헤란로 123',
  businessNumber: '123-45-67890',
  rating: 4.8,
  reviewCount: 342,
  joinDate: '2023.03.15',
  avatar: '🏢'
};

const mockStats = {
  totalRequests: 45,
  pendingRequests: 8,
  sentQuotes: 38,
  acceptedQuotes: 12,
  totalReviews: 342,
  monthlyRevenue: 15800000
};

// 받은 견적 요청 (역경매)
const mockReverseAuctionRequests = [
  {
    id: 1,
    customerName: '김쏘옥',
    design: '우리집 거실 배치도',
    moveType: '원룸',
    fromAddress: '서울시 강남구 역삼동',
    toAddress: '서울시 송파구 잠실동',
    moveDate: '2024-12-15',
    requestDate: '2024.11.10',
    quotesReceived: 5,
    status: 'pending', // pending, submitted, expired
    details: {
      fromElevator: false,
      toElevator: true,
      hasLargeFurniture: true,
      needsPacking: true,
      boxCount: 20,
    }
  },
  {
    id: 2,
    customerName: '이동욱',
    design: '안방 가구 배치',
    moveType: '투룸',
    fromAddress: '서울시 마포구 공덕동',
    toAddress: '서울시 용산구 한남동',
    moveDate: '2024-12-20',
    requestDate: '2024.11.12',
    quotesReceived: 3,
    status: 'submitted',
    details: {
      fromElevator: true,
      toElevator: true,
      hasLargeFurniture: false,
      needsPacking: false,
      boxCount: 15,
    }
  }
];

// 받은 견적 요청 (직접 선택)
const mockDirectRequests = [
  {
    id: 3,
    customerName: '박민수',
    design: '주방 리모델링',
    moveType: '쓰리룸',
    fromAddress: '서울시 강동구 천호동',
    toAddress: '서울시 강남구 대치동',
    moveDate: '2024-12-18',
    requestDate: '2024.11.11',
    status: 'pending',
    details: {
      fromElevator: true,
      toElevator: false,
      hasLargeFurniture: true,
      needsPacking: true,
      boxCount: 30,
    }
  }
];

// 보낸 견적
const mockSentQuotes = [
  {
    id: 101,
    customerName: '김쏘옥',
    design: '우리집 거실 배치도',
    amount: 850000,
    submitDate: '2024.11.12',
    status: 'pending', // pending, accepted, rejected
    moveDate: '2024-12-15',
    estimatedDuration: '4-5시간',
    requestType: 'reverse_auction'
  },
  {
    id: 102,
    customerName: '정수진',
    design: '안방 가구 배치',
    amount: 920000,
    submitDate: '2024.11.10',
    status: 'accepted',
    moveDate: '2024-12-10',
    estimatedDuration: '4시간',
    requestType: 'direct'
  },
  {
    id: 103,
    customerName: '최영희',
    design: '베란다 확장',
    amount: 780000,
    submitDate: '2024.11.08',
    status: 'rejected',
    moveDate: '2024-12-05',
    estimatedDuration: '3시간',
    requestType: 'reverse_auction'
  }
];

// 받은 리뷰
const mockReviews = [
  {
    id: 1,
    customerName: '김쏘옥',
    rating: 5,
    date: '2024.11.14',
    content: '정말 친절하고 꼼꼼하게 이사해주셨어요! 가구 하나하나 소중히 다뤄주시고 배치까지 완벽했습니다.',
    helpful: 12,
    projectType: '원룸 이사',
    hasReply: true
  },
  {
    id: 2,
    customerName: '이동욱',
    rating: 5,
    date: '2024.11.10',
    content: '시간 약속을 잘 지키고 빠르게 처리해주셨습니다. 추가 비도 없었고 족스웠어요.',
    helpful: 8,
    projectType: '투룸 이사',
    hasReply: false
  },
  {
    id: 3,
    customerName: '박민수',
    rating: 4,
    date: '2024.11.05',
    content: '전반적으로 좋았습니다. 다만 조금 더 빨리 끝났으면 하는 아쉬움이 있네요.',
    helpful: 5,
    projectType: '쓰리룸 이사',
    hasReply: true
  },
  {
    id: 4,
    customerName: '최지영',
    rating: 5,
    date: '2024.11.01',
    content: '이사 경험이 많지 않아 걱정했는데, 처음부터 끝까지 친절하게 안내해주셔서 감사했습니다!',
    helpful: 15,
    projectType: '원룸 이사',
    hasReply: true
  },
  {
    id: 5,
    customerName: '정수진',
    rating: 3,
    date: '2024.10.28',
    content: '가격은 합리적이었으나 시간이 예상보다 오래 걸렸습니다.',
    helpful: 3,
    projectType: '투룸 이사',
    hasReply: false
  },
  {
    id: 6,
    customerName: '강민호',
    rating: 5,
    date: '2024.10.25',
    content: '포장부터 정리까지 완벽했습니다. 강력 추천합니다!',
    helpful: 20,
    projectType: '쓰리룸 이사',
    hasReply: true
  },
  {
    id: 7,
    customerName: '윤서현',
    rating: 4,
    date: '2024.10.20',
    content: '직원분들이 모두 친절하고 짐을 조심스럽게 다뤄주셨어요.',
    helpful: 7,
    projectType: '원룸 이사',
    hasReply: false
  },
  {
    id: 8,
    customerName: '한지우',
    rating: 2,
    date: '2024.10.15',
    content: '몇 가지 물건이 파손되어 아쉬웠습니다. 보상은 잘 해주셨습니다.',
    helpful: 4,
    projectType: '투룸 이사',
    hasReply: true
  }
];

export default function PartnerMyPage() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isMobile, setIsMobile] = useState(false);
  const [requestType, setRequestType] = useState<'reverse' | 'direct'>('reverse');
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null);
  const [quoteFilter, setQuoteFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all');
  
  // 리뷰 필터
  const [reviewRatingFilter, setReviewRatingFilter] = useState<'all' | 5 | 4 | 3 | 2 | 1>('all');
  const [reviewTypeFilter, setReviewTypeFilter] = useState<'all' | '원룸 이사' | '투룸 이사' | '쓰리룸 이사'>('all');
  const [reviewReplyFilter, setReviewReplyFilter] = useState<'all' | 'replied' | 'unreplied'>('all');
  
  // 답글 수정
  const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState<Record<number, string>>({});
  
  // 비밀번호 유효성 검사
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState<'weak' | 'medium' | 'strong' | null>(null);

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // 비밀번호 유효성 검사 함수
  const validatePassword = (password: string) => {
    if (!password) {
      setPasswordError('');
      setPasswordStrength(null);
      return;
    }

    if (password.length < 8) {
      setPasswordError('비밀번호는 최소 8자 이상이어야 합니다');
      setPasswordStrength('weak');
      return;
    }

    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    const strength = [hasUpperCase, hasLowerCase, hasNumber, hasSpecialChar].filter(Boolean).length;

    if (strength < 2) {
      setPasswordError('영문, 숫자, 특수문자 중 2가지 이상 포함해주세요');
      setPasswordStrength('weak');
    } else if (strength === 2) {
      setPasswordError('');
      setPasswordStrength('medium');
    } else {
      setPasswordError('');
      setPasswordStrength('strong');
    }
  };

  // 비밀번호 확인 검사 함수
  const validateConfirmPassword = (confirm: string) => {
    if (!confirm) {
      setPasswordError('');
      return;
    }

    if (newPassword !== confirm) {
      setPasswordError('비밀번호가 일치하지 않습니다');
    } else {
      setPasswordError('');
    }
  };

  // 비밀번호 입력 핸들러
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewPassword(value);
    validatePassword(value);
    if (confirmPassword) {
      validateConfirmPassword(confirmPassword);
    }
  };

  // 비밀번호 확인 입력 핸들러
  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setConfirmPassword(value);
    validateConfirmPassword(value);
  };

  // 비밀번호 강도 색상
  const getStrengthColor = () => {
    if (!passwordStrength) return 'bg-border';
    if (passwordStrength === 'weak') return 'bg-error';
    if (passwordStrength === 'medium') return 'bg-warning';
    return 'bg-success';
  };

  // 비밀번호 강도 텍스트
  const getStrengthText = () => {
    if (!passwordStrength) return '';
    if (passwordStrength === 'weak') return '약함';
    if (passwordStrength === 'medium') return '보통';
    return '강함';
  };

  const tabs = [
    { id: 'overview' as TabType, label: '개요', icon: User },
    { id: 'requests' as TabType, label: '견적 요청', icon: Receipt },
    { id: 'sentQuotes' as TabType, label: '보낸 견적', icon: Send },
    { id: 'reviews' as TabType, label: '리뷰 관리', icon: MessageSquare },
    { id: 'settings' as TabType, label: '업체정보', icon: Settings }
  ];

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: 'default' | 'primary' | 'success' | 'warning' | 'error' }> = {
      pending: { label: '대기중', variant: 'warning' },
      submitted: { label: '제출완료', variant: 'primary' },
      accepted: { label: '수락됨', variant: 'success' },
      rejected: { label: '거절됨', variant: 'error' },
      expired: { label: '마감', variant: 'default' }
    };
    const config = statusConfig[status] || { label: status, variant: 'default' as const };
    return <SSoKBadge variant={config.variant}>{config.label}</SSoKBadge>;
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* 상단 프로필 카드 */}
      <SSoKCard className="p-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-4xl">
            {mockPartner.avatar}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl mb-1">{mockPartner.companyName}</h2>
            <div className="flex items-center gap-3 mb-1">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-warning fill-yellow-400" />
                <span className="text-sm">{mockPartner.rating}</span>
                <span className="text-sm text-muted">({mockPartner.reviewCount}개 리뷰)</span>
              </div>
              <span className="text-muted">•</span>
              <p className="text-sm text-muted">{mockPartner.email}</p>
            </div>
            <p className="text-xs text-muted">가입일: {mockPartner.joinDate}</p>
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
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveTab('requests')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Receipt className="w-5 h-5 text-primary" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">받은 요청</p>
          <p className="text-3xl">{mockStats.totalRequests}</p>
        </SSoKCard>

        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveTab('requests')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-warning" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">대기중</p>
          <p className="text-3xl">{mockStats.pendingRequests}</p>
        </SSoKCard>

        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveTab('sentQuotes')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Send className="w-5 h-5 text-primary" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">보낸 견적</p>
          <p className="text-3xl">{mockStats.sentQuotes}</p>
        </SSoKCard>

        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveTab('sentQuotes')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-success" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">성사된 거래</p>
          <p className="text-3xl">{mockStats.acceptedQuotes}</p>
        </SSoKCard>

        <SSoKCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setActiveTab('reviews')}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
              <Star className="w-5 h-5 text-warning" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">전체 리뷰</p>
          <p className="text-3xl">{mockStats.totalReviews}</p>
        </SSoKCard>

        <SSoKCard className="p-5 hover:shadow-lg transition-shadow">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-success" />
            </div>
          </div>
          <p className="text-muted text-sm mb-1">월 매출</p>
          <p className="text-xl">{(mockStats.monthlyRevenue / 10000).toFixed(0)}만원</p>
        </SSoKCard>
      </div>

      {/* 최근 활동 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* 최근 견적 요청 */}
        <SSoKCard className="p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg">최근 견적 요청</h3>
            <button
              onClick={() => setActiveTab('requests')}
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              전체보기
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3 flex-1">
            {[...mockReverseAuctionRequests, ...mockDirectRequests].slice(0, 3).map((request) => (
              <div
                key={request.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-accent/20 hover:bg-accent/40 hover:shadow-md transition-all cursor-pointer border border-border/50 h-[72px]"
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{request.design}</p>
                  <p className="text-xs text-muted">{request.customerName} • {request.requestDate}</p>
                </div>
                {getStatusBadge(request.status)}
              </div>
            ))}
          </div>
        </SSoKCard>

        {/* 최근 리뷰 */}
        <SSoKCard className="p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg">최근 리뷰</h3>
            <button
              onClick={() => setActiveTab('reviews')}
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              전체보기
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3 flex-1">
            {mockReviews.slice(0, 3).map((review) => (
              <div
                key={review.id}
                className="p-3 rounded-xl bg-accent/20 hover:bg-accent/40 hover:shadow-md transition-all cursor-pointer border border-border/50 h-[72px] flex flex-col justify-center"
              >
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm">{review.customerName}</p>
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-warning fill-yellow-400" />
                    <span className="text-sm">{review.rating}</span>
                  </div>
                </div>
                <p className="text-xs text-muted truncate">{review.content}</p>
              </div>
            ))}
          </div>
        </SSoKCard>
      </div>
    </div>
  );

  const renderRequests = () => {
    const allRequests = requestType === 'reverse' ? mockReverseAuctionRequests : mockDirectRequests;
    const selectedRequest = selectedRequestId 
      ? allRequests.find(r => r.id === selectedRequestId)
      : null;

    return (
      <div className="flex gap-4" style={{ height: 'calc(100vh - 200px)' }}>
        {/* 왼: 요청 목록 */}
        <div className="w-full md:w-96 flex-shrink-0 space-y-4 flex flex-col">
          <h2 className="text-2xl">견적 요청</h2>
          
          {/* 요청 방식 탭 */}
          <div className="flex gap-2 p-1 bg-accent/30 rounded-xl">
            <button
              onClick={() => {
                setRequestType('reverse');
                setSelectedRequestId(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all ${
                requestType === 'reverse'
                  ? 'bg-card shadow-md text-primary'
                  : 'hover:bg-card/50 text-muted'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span className="text-sm">역경매</span>
            </button>
            <button
              onClick={() => {
                setRequestType('direct');
                setSelectedRequestId(null);
              }}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all ${
                requestType === 'direct'
                  ? 'bg-card shadow-md text-primary'
                  : 'hover:bg-card/50 text-muted'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span className="text-sm">직접 선택</span>
            </button>
          </div>

          {/* 요청 목록 */}
          <div className="space-y-3 flex-1 overflow-y-auto pr-2">
            {allRequests.map((request) => (
              <SSoKCard
                key={request.id}
                className={`p-4 transition-all cursor-pointer ${
                  selectedRequestId === request.id
                    ? 'shadow-xl border-2 border-primary bg-primary/5'
                    : 'hover:shadow-lg border-2 border-transparent'
                }`}
                onClick={() => setSelectedRequestId(request.id)}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base">{request.design}</h3>
                    {getStatusBadge(request.status)}
                  </div>
                  <div>
                    <p className="text-sm text-muted mb-1">고객: {request.customerName}</p>
                    <p className="text-xs text-muted flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      이사일: {request.moveDate}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-border/30 flex items-center justify-between">
                    <p className="text-xs text-muted">요청일: {request.requestDate}</p>
                    {requestType === 'reverse' && (
                      <p className="text-xs text-primary">{request.quotesReceived}개 견적</p>
                    )}
                  </div>
                </div>
              </SSoKCard>
            ))}
          </div>
        </div>

        {/* 오른쪽: 요청 상세 */}
        <div className="hidden md:block flex-1 relative">
          {selectedRequest ? (
            <div className="h-full animate-slideIn" key={`request-${selectedRequestId}`}>
              <SSoKCard className="h-full flex flex-col overflow-hidden">
                {/* 헤더 */}
                <div className="p-6 border-b border-border/30">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl mb-2">{selectedRequest.design}</h3>
                      <div className="flex items-center gap-2">
                        <SSoKBadge variant="primary">{selectedRequest.moveType}</SSoKBadge>
                        {getStatusBadge(selectedRequest.status)}
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedRequestId(null)}
                      className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors"
                    >
                      <X className="w-5 h-5 text-muted" />
                    </button>
                  </div>
                </div>

                {/* 컨텐츠 스크롤 영역 */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8">
                  {/* 역경매 알림 정보 */}
                  {requestType === 'reverse' && (
                    <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                          <Layers className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-sm mb-1">역경매 요청</h4>
                          <p className="text-xs text-muted leading-relaxed">
                            이 견적 요청은 출발지 <span className="text-primary">'서울시 강남구'</span> 지역의 모든 업체에게 전송되었습니다. 
                            고객은 여러 업체의 견적을 비교하여 최적의 업체를 선택합니다.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* 고객 정보 */}
                  <div>
                    <h4 className="text-lg mb-4">고객 정보</h4>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                        <User className="w-5 h-5 text-muted flex-shrink-0" />
                        <span className="text-base">{selectedRequest.customerName}</span>
                      </div>
                      <div className="flex items-center gap-3 p-4 rounded-xl bg-accent/20">
                        <Calendar className="w-5 h-5 text-muted flex-shrink-0" />
                        <div>
                          <p className="text-sm text-muted">요청일</p>
                          <p className="text-base">{selectedRequest.requestDate}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 이사 정보 */}
                  <div>
                    <h4 className="text-lg mb-4">이사 정보</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-4 rounded-xl bg-accent/20">
                        <div className="flex items-center gap-3">
                          <Calendar className="w-5 h-5 text-primary" />
                          <span className="text-muted">이사 날짜</span>
                        </div>
                        <span className="text-base">{selectedRequest.moveDate}</span>
                      </div>
                      <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/20">
                        <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm text-muted mb-1">출발지</p>
                          <p className="text-base">{selectedRequest.fromAddress}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-4 rounded-xl bg-accent/20">
                        <Home className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm text-muted mb-1">도착지</p>
                          <p className="text-base">{selectedRequest.toAddress}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 상세 정보 */}
                  <div>
                    <h4 className="text-lg mb-4">상세 정보</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className={`flex items-center gap-3 p-3 rounded-lg border ${
                        selectedRequest.details.fromElevator 
                          ? 'bg-success/10 border-success/30' 
                          : 'bg-error/10 border-error/30'
                      }`}>
                        <CheckCircle2 className={`w-4 h-4 ${
                          selectedRequest.details.fromElevator ? 'text-success' : 'text-error'
                        }`} />
                        <span className="text-sm">출발지 엘리베이터</span>
                      </div>
                      <div className={`flex items-center gap-3 p-3 rounded-lg border ${
                        selectedRequest.details.toElevator 
                          ? 'bg-success/10 border-success/30' 
                          : 'bg-error/10 border-error/30'
                      }`}>
                        <CheckCircle2 className={`w-4 h-4 ${
                          selectedRequest.details.toElevator ? 'text-success' : 'text-error'
                        }`} />
                        <span className="text-sm">도착지 엘리베이터</span>
                      </div>
                      <div className={`flex items-center gap-3 p-3 rounded-lg border ${
                        selectedRequest.details.hasLargeFurniture 
                          ? 'bg-warning/10 border-warning/30' 
                          : 'bg-accent/30 border-border/30'
                      }`}>
                        <Package className="w-4 h-4 text-warning" />
                        <span className="text-sm">대형 가구</span>
                      </div>
                      <div className={`flex items-center gap-3 p-3 rounded-lg border ${
                        selectedRequest.details.needsPacking 
                          ? 'bg-warning/10 border-warning/30' 
                          : 'bg-accent/30 border-border/30'
                      }`}>
                        <Package className="w-4 h-4 text-warning" />
                        <span className="text-sm">포장 필요</span>
                      </div>
                    </div>
                    <div className="mt-3 p-4 rounded-xl bg-accent/20">
                      <p className="text-sm text-muted mb-1">박스 수량</p>
                      <p className="text-base">{selectedRequest.details.boxCount}개</p>
                    </div>
                  </div>

                  {/* 견적 제출 폼 */}
                  {selectedRequest.status === 'pending' && (
                    <div>
                      <h4 className="text-lg mb-4">견적 제출</h4>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm mb-2">견적 금액 (원)</label>
                          <input
                            type="number"
                            placeholder="예: 850000"
                            className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-sm mb-2">예상 소요 시간</label>
                          <input
                            type="text"
                            placeholder="예: 4-5시간"
                            className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-sm mb-2">작업 가능 시간</label>
                          <input
                            type="text"
                            placeholder="예: 오전 9시"
                            className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-sm mb-2">메시지</label>
                          <textarea
                            placeholder="고객에게 전달할 메시지를 입력하세요"
                            rows={4}
                            className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 하단 액션 버튼 */}
                <div className="px-6 py-4 border-t border-border/30 space-y-2">
                  {selectedRequest.status === 'pending' ? (
                    <>
                      <SSoKButton variant="primary" className="w-full py-3">
                        <Send className="w-4 h-4 mr-1.5" />
                        견적 제출하기
                      </SSoKButton>
                      <div className="flex gap-2">
                        <SSoKButton variant="ghost" className="flex-1">
                          <MessageCircle className="w-4 h-4 mr-1.5" />
                          고객에게 문의하기
                        </SSoKButton>
                        <SSoKButton variant="outline" className="flex-1 text-error hover:bg-error/10 hover:border-error">
                          <X className="w-4 h-4 mr-1.5" />
                          거절하기
                        </SSoKButton>
                      </div>
                    </>
                  ) : selectedRequest.status === 'submitted' ? (
                    <div className="text-center p-4 bg-primary/10 rounded-xl">
                      <CheckCircle className="w-8 h-8 text-primary mx-auto mb-2" />
                      <p className="text-sm text-primary">견적을 제출했습니다</p>
                      <p className="text-xs text-muted mt-1">고객의 답변을 기다리고 있습니다</p>
                    </div>
                  ) : (
                    <div className="text-center p-4 bg-accent/30 rounded-xl">
                      <Clock className="w-8 h-8 text-muted mx-auto mb-2" />
                      <p className="text-sm text-muted">마감된 요청입니다</p>
                    </div>
                  )}
                </div>
              </SSoKCard>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <SSoKCard className="p-12 text-center">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Receipt className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl mb-2">요청을 선택해주세요</h3>
                <p className="text-muted text-sm">
                  왼쪽 목록에서 요청을 클릭하면
                  <br />
                  상세 내용을 확인하고 견적을 제출할 수 있습니다
                </p>
              </SSoKCard>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderSentQuotes = () => {
    const filteredQuotes = quoteFilter === 'all' 
      ? mockSentQuotes 
      : mockSentQuotes.filter(q => q.status === quoteFilter);

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl">보낸 견적</h2>
          
          {/* 필터 버튼 */}
          <div className="flex gap-2">
            <SSoKButton
              variant={quoteFilter === 'all' ? 'primary' : 'ghost'}
              onClick={() => setQuoteFilter('all')}
              size="sm"
            >
              전체
            </SSoKButton>
            <SSoKButton
              variant={quoteFilter === 'pending' ? 'primary' : 'ghost'}
              onClick={() => setQuoteFilter('pending')}
              size="sm"
            >
              대기중
            </SSoKButton>
            <SSoKButton
              variant={quoteFilter === 'accepted' ? 'primary' : 'ghost'}
              onClick={() => setQuoteFilter('accepted')}
              size="sm"
            >
              수락됨
            </SSoKButton>
            <SSoKButton
              variant={quoteFilter === 'rejected' ? 'primary' : 'ghost'}
              onClick={() => setQuoteFilter('rejected')}
              size="sm"
            >
              거절됨
            </SSoKButton>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredQuotes.map((quote) => (
            <SSoKCard key={quote.id} className="p-5 hover:shadow-lg transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-base mb-1">{quote.design}</h3>
                  <p className="text-sm text-muted">{quote.customerName}</p>
                </div>
                {getStatusBadge(quote.status)}
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-muted" />
                  <span className="text-muted">제출일:</span>
                  <span>{quote.submitDate}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Home className="w-4 h-4 text-muted" />
                  <span className="text-muted">이사일:</span>
                  <span>{quote.moveDate}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-muted" />
                  <span className="text-muted">소요시간:</span>
                  <span>{quote.estimatedDuration}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-border/30">
                <p className="text-sm text-muted mb-1">견적 금액</p>
                <p className="text-2xl text-primary mb-3">{quote.amount.toLocaleString()}원</p>
                
                <div className="flex gap-2">
                  <SSoKButton variant="outline" size="sm" className="flex-1">
                    상세보기
                  </SSoKButton>
                  {quote.status === 'accepted' && (
                    <SSoKButton variant="primary" size="sm" className="flex-1">
                      고객 연락
                    </SSoKButton>
                  )}
                </div>
              </div>
            </SSoKCard>
          ))}
        </div>

        {filteredQuotes.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-xl bg-accent/30 flex items-center justify-center mx-auto mb-4">
              <Send className="w-10 h-10 text-muted" />
            </div>
            <h3 className="mb-2">
              {quoteFilter === 'all' ? '보낸 견적이 없습니다' : `${
                quoteFilter === 'pending' ? '대기중인' :
                quoteFilter === 'accepted' ? '수락된' : '거절된'
              } 견적이 없습니다`}
            </h3>
            <p className="text-muted text-sm">
              견적 요청을 확인하고 견적을 제출해보세요
            </p>
          </div>
        )}
      </div>
    );
  };

  const renderReviews = () => {
    const filteredReviews = mockReviews.filter(review => {
      if (reviewRatingFilter !== 'all' && review.rating !== reviewRatingFilter) return false;
      if (reviewReplyFilter === 'replied' && !review.hasReply) return false;
      if (reviewReplyFilter === 'unreplied' && review.hasReply) return false;
      return true;
    });

    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl">받은 리뷰</h2>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-warning fill-yellow-400" />
              <span className="text-xl">{mockPartner.rating}</span>
              <span className="text-muted">({mockPartner.reviewCount}개)</span>
            </div>
          </div>

          {/* 필터 섹션 - 이미지 스타일 */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setReviewRatingFilter('all');
                setReviewReplyFilter('all');
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${
                reviewRatingFilter === 'all' && reviewReplyFilter === 'all'
                  ? 'bg-primary text-white border-primary shadow-md'
                  : 'bg-card border-border hover:border-primary/30'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">평점순</span>
            </button>
            <button
              onClick={() => {
                setReviewRatingFilter(5);
                setReviewReplyFilter('all');
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${
                reviewRatingFilter === 5
                  ? 'bg-primary text-white border-primary shadow-md'
                  : 'bg-card border-border hover:border-primary/30'
              }`}
            >
              <Star className="w-4 h-4" />
              <span className="text-sm">5점만</span>
            </button>
            <button
              onClick={() => {
                setReviewRatingFilter('all');
                setReviewReplyFilter('unreplied');
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${
                reviewReplyFilter === 'unreplied'
                  ? 'bg-primary text-white border-primary shadow-md'
                  : 'bg-card border-border hover:border-primary/30'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span className="text-sm">답글 미작성</span>
            </button>
          </div>
        </div>

        {/* 결과 카운트 */}
        <div className="flex items-center justify-between px-1">
          <p className="text-sm text-muted">
            {filteredReviews.length}개의 리뷰
          </p>
        </div>

        {filteredReviews.length > 0 ? (
          <div className="space-y-4">
            {filteredReviews.map((review) => {
              const isEditing = editingReplyId === review.id;
              const mockReply = review.hasReply ? '감사합니다! 고객님의 만족이 저희의 가장 큰 보람입니다. 앞으로도 최선을 다하겠습니다.' : '';
              
              return (
                <SSoKCard key={review.id} className="p-5 hover:shadow-lg transition-all">
                  {/* 리뷰 내용 */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-base">{review.customerName}</h3>
                        <SSoKBadge variant="default" className="text-xs">{review.projectType}</SSoKBadge>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating ? 'fill-yellow-400 text-warning' : 'text-border'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-muted">{review.date}</span>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-sm mb-3 leading-relaxed">{review.content}</p>
                  
                  <div className="flex items-center justify-between pt-3 border-t border-border/30 mb-3">
                    <p className="text-xs text-muted">도움됨 {review.helpful}명</p>
                  </div>

                  {/* 답글 영역 */}
                  {review.hasReply && !isEditing && (
                    <div className="mt-3 p-4 rounded-xl bg-primary/5 border border-primary/20">
                      <div className="flex items-center gap-2 mb-2">
                        <Building className="w-4 h-4 text-primary" />
                        <span className="text-sm text-primary">{mockPartner.companyName}</span>
                      </div>
                      <p className="text-sm leading-relaxed">{mockReply}</p>
                    </div>
                  )}

                  {/* 답글 수정 폼 */}
                  {isEditing && (
                    <div className="mt-3 p-4 rounded-xl bg-accent/20 border border-border">
                      <div className="flex items-center gap-2 mb-3">
                        <Building className="w-4 h-4 text-primary" />
                        <span className="text-sm">{mockPartner.companyName}</span>
                      </div>
                      <textarea
                        value={replyText[review.id] || mockReply}
                        onChange={(e) => setReplyText({ ...replyText, [review.id]: e.target.value })}
                        placeholder="고객에게 전달할 답글을 작성하세요"
                        rows={4}
                        className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none mb-3"
                      />
                      <div className="flex gap-2">
                        <SSoKButton
                          variant="primary"
                          size="sm"
                          className="flex-1"
                          onClick={() => setEditingReplyId(null)}
                        >
                          저장
                        </SSoKButton>
                        <SSoKButton
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingReplyId(null);
                            setReplyText({ ...replyText, [review.id]: '' });
                          }}
                        >
                          취소
                        </SSoKButton>
                      </div>
                    </div>
                  )}

                  {/* 답글 버튼 */}
                  {!isEditing && (
                    <div className="mt-3">
                      <SSoKButton
                        variant={review.hasReply ? 'ghost' : 'primary'}
                        size="sm"
                        className="gap-1 w-full"
                        onClick={() => {
                          setEditingReplyId(review.id);
                          if (!replyText[review.id]) {
                            setReplyText({ ...replyText, [review.id]: mockReply });
                          }
                        }}
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {review.hasReply ? '답글 수정' : '답글 작성'}
                      </SSoKButton>
                    </div>
                  )}
                </SSoKCard>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-xl bg-accent/30 flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-10 h-10 text-muted" />
            </div>
            <h3 className="mb-2">조건에 맞는 리뷰가 없습니다</h3>
            <p className="text-muted text-sm">
              필터 조건을 변경해보세요
            </p>
          </div>
        )}
      </div>
    );
  };

  const renderSettings = () => (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h2 className="text-2xl">업체 정보 수정</h2>

      <SSoKCard className="p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-2">업체명</label>
            <input
              type="text"
              defaultValue={mockPartner.companyName}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">이메일</label>
            <input
              type="email"
              defaultValue={mockPartner.email}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">전화번호</label>
            <input
              type="tel"
              defaultValue={mockPartner.phone}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">사업장 주소</label>
            <input
              type="text"
              defaultValue={mockPartner.address}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">사업자 등록번호</label>
            <input
              type="text"
              defaultValue={mockPartner.businessNumber}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">비밀번호 변경</label>
            <input
              type="password"
              placeholder="새 비밀번호"
              value={newPassword}
              onChange={handlePasswordChange}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all mb-2"
            />
            <input
              type="password"
              placeholder="비밀번호 확인"
              value={confirmPassword}
              onChange={handleConfirmPasswordChange}
              className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
            {passwordError && (
              <p className="text-sm text-error mt-2">{passwordError}</p>
            )}
            {passwordStrength && !passwordError && (
              <div className="mt-2">
                <div className="w-full h-2 rounded-full bg-border overflow-hidden">
                  <div
                    className={`h-full ${getStrengthColor()} transition-all duration-300`}
                    style={{ 
                      width: passwordStrength === 'weak' ? '33%' : passwordStrength === 'medium' ? '66%' : '100%' 
                    }}
                  />
                </div>
                <p className="text-sm text-muted mt-1">비밀번호 강도: {getStrengthText()}</p>
              </div>
            )}
          </div>
          <div className="flex gap-3 pt-4">
            <SSoKButton variant="primary" className="flex-1">
              저장하기
            </SSoKButton>
            <SSoKButton variant="outline">
              취소
            </SSoKButton>
          </div>
        </div>
      </SSoKCard>

      <SSoKCard className="p-6">
        <h3 className="text-base mb-3">업체 소개</h3>
        <textarea
          placeholder="업체를 소개하는 내용을 작성하세요"
          rows={6}
          className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
          defaultValue="20년 경력의 전문 이사팀이 안전하고 빠르게 이사를 도와드립니다. 가구 보호를 위한 전문 포장재를 사용하며, 고객 만족을 최우선으로 생각합니다."
        />
        <SSoKButton variant="primary" className="w-full mt-4">
          저장하기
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
              {activeTab === 'requests' && renderRequests()}
              {activeTab === 'sentQuotes' && renderSentQuotes()}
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