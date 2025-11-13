import React, { useState } from 'react';
import { 
  Star, 
  MapPin, 
  Calendar, 
  Clock,
  Package,
  CheckCircle2,
  MessageCircle,
  TrendingUp,
  Award,
  ThumbsUp,
  Users,
  Target,
  X,
  FileText,
  Phone,
  ArrowLeft,
  ArrowUpDown,
  Filter
} from 'lucide-react';
import { SSoKButton } from '../components/SSoKButton';
import { SSoKCard } from '../components/SSoKCard';
import { SSoKBadge } from '../components/SSoKBadge';
import { SSoKAlert } from '../components/SSoKAlert';

// Mock data
const REQUEST_INFO = {
  id: 'REQ-2024-001',
  moveType: '원룸',
  fromAddress: '서울시 강남구 역삼동 123-45',
  toAddress: '서울시 서초구 서초동 678-90',
  moveDate: '2024-12-15',
  status: 'completed', // 'waiting', 'completed'
  requestedAt: '2024-11-11 14:30',
  requestMethod: 'reverse_auction', // 'reverse_auction' 또는 'direct_select'
  selectedCompany: null,
  details: {
    fromElevator: false,
    toElevator: true,
    hasLargeFurniture: true,
    needsPacking: true,
    boxCount: 20,
  }
};

const QUOTES = [
  {
    id: 'Q001',
    companyName: '안심이사',
    rating: 4.8,
    reviewCount: 342,
    price: 450000,
    estimatedDuration: '4-5시간',
    moveDate: '2024-12-15',
    availableTime: '오전 9시',
    includedServices: ['포장', '운반', '배치', '정리'],
    additionalServices: ['에어컨 탈부착', '청소 서비스'],
    comment: '20년 경력의 전문 이사팀이 안전하고 빠르게 이사를 도와드립니다. 가구 보호를 위한 전문 포장재를 사용합니다.',
    responseTime: '15분 전',
    isNew: true,
    companyImage: '🏢',
    certifications: ['보험가입', '우수업체'],
    companyInfo: {
      phone: '02-1234-5678',
      address: '서울시 강남구 테헤란로 123',
      businessNumber: '123-45-67890',
    }
  },
  {
    id: 'Q002',
    companyName: '스피드무빙',
    rating: 4.6,
    reviewCount: 218,
    price: 420000,
    estimatedDuration: '4시간',
    moveDate: '2024-12-15',
    availableTime: '오후 2시',
    includedServices: ['포장', '운반', '배치'],
    additionalServices: ['가구조립', '폐기물 처리'],
    comment: '빠르고 정확한 이사 서비스를 제공합니다. 고객님의 짐을 소중히 다루겠습니다.',
    responseTime: '1시간 전',
    isNew: false,
    companyImage: '🚚',
    certifications: ['보험가입'],
    companyInfo: {
      phone: '02-2345-6789',
      address: '서울시 서초구 서초대로 456',
      businessNumber: '234-56-78901',
    }
  },
  {
    id: 'Q003',
    companyName: '프리미엄이사센터',
    rating: 4.9,
    reviewCount: 456,
    price: 520000,
    estimatedDuration: '5시간',
    moveDate: '2024-12-15',
    availableTime: '오전 10시',
    includedServices: ['포장', '운반', '배치', '정리', '청소'],
    additionalServices: ['에어컨 탈부착', '가전설치', '인테리어 상담'],
    comment: '프리미엄 이사 서비스로 이사 당일부터 편안하게 생활하실 수 있도록 도와드립니다. 청소부터 가전 설치까지 모두 포함되어 있습니다.',
    responseTime: '2시간 전',
    isNew: false,
    companyImage: '⭐',
    certifications: ['보험가입', '우수업체', '친환경'],
    companyInfo: {
      phone: '02-3456-7890',
      address: '서울시 강남구 역삼로 789',
      businessNumber: '345-67-89012',
    }
  },
];

export default function QuoteResults() {
  const [selectedQuote, setSelectedQuote] = useState<typeof QUOTES[0] | null>(null);
  const [requestMethod, setRequestMethod] = useState<'reverse_auction' | 'direct_select'>(
    REQUEST_INFO.requestMethod as 'reverse_auction' | 'direct_select'
  );
  const [sortBy, setSortBy] = useState<'price' | 'rating' | 'latest' | 'distance'>('price');

  const sortedQuotes = [...QUOTES].sort((a, b) => {
    if (sortBy === 'price') {
      return a.price - b.price;
    } else if (sortBy === 'rating') {
      return b.rating - a.rating;
    } else if (sortBy === 'latest') {
      // 최신순 (isNew가 true인 것을 우선)
      if (a.isNew && !b.isNew) return -1;
      if (!a.isNew && b.isNew) return 1;
      return 0;
    } else {
      // 거리순 (여기서는 임의로 설정, 실제로는 거리 데이터 필요)
      return 0;
    }
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  const lowestPrice = Math.min(...sortedQuotes.map(q => q.price));
  const highestRating = Math.max(...sortedQuotes.map(q => q.rating));

  return (
    <div className="min-h-screen bg-background flex">
      {/* 메인 컨텐츠 영역 */}
      <div className={`flex-1 transition-all duration-300 ${selectedQuote ? 'mr-[500px]' : ''}`}>
        {/* Header */}
        <header className="bg-card border-b border-border/30 sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-6 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-foreground">받은 견적</h1>
                <p className="mt-1 text-muted">업체들이 보낸 견적을 확인하고 비교해보세요</p>
              </div>
              <SSoKBadge 
                variant={REQUEST_INFO.status === 'waiting' ? 'warning' : 'success'} 
                className="text-sm px-4 py-2"
              >
                {REQUEST_INFO.status === 'waiting' ? '답변 대기중' : '견적 도착'}
              </SSoKBadge>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-8">
          {/* 요청 방식 선택 + 요청 정보 */}
          <div className="flex gap-6 mb-8">
            {/* 좌측: 요청 방식 선택 버튼 */}
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setRequestMethod('reverse_auction')}
                className={`w-32 py-4 px-4 rounded-xl border-2 transition-all ${
                  requestMethod === 'reverse_auction'
                    ? 'bg-primary border-primary text-white shadow-lg'
                    : 'bg-card border-border/30 hover:border-primary/50'
                }`}
              >
                <TrendingUp className={`w-6 h-6 mx-auto mb-2 ${
                  requestMethod === 'reverse_auction' ? 'text-white' : 'text-primary'
                }`} />
                <p className={`text-sm ${
                  requestMethod === 'reverse_auction' ? 'text-white' : 'text-foreground'
                }`}>역경매</p>
                <p className={`text-xs mt-1 ${
                  requestMethod === 'reverse_auction' ? 'text-white/80' : 'text-muted'
                }`}>여러 업체</p>
              </button>

              <button
                onClick={() => setRequestMethod('direct_select')}
                className={`w-32 py-4 px-4 rounded-xl border-2 transition-all ${
                  requestMethod === 'direct_select'
                    ? 'bg-primary border-primary text-white shadow-lg'
                    : 'bg-card border-border/30 hover:border-primary/50'
                }`}
              >
                <Target className={`w-6 h-6 mx-auto mb-2 ${
                  requestMethod === 'direct_select' ? 'text-white' : 'text-primary'
                }`} />
                <p className={`text-sm ${
                  requestMethod === 'direct_select' ? 'text-white' : 'text-foreground'
                }`}>직접 선택</p>
                <p className={`text-xs mt-1 ${
                  requestMethod === 'direct_select' ? 'text-white/80' : 'text-muted'
                }`}>단일 업체</p>
              </button>
            </div>

            {/* 우측: 내 이사 요청 정보 */}
            <SSoKCard className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Package className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-foreground">내 이사 요청 정보</h2>
                    <SSoKBadge variant="default">{REQUEST_INFO.id}</SSoKBadge>
                  </div>
                  <p className="text-muted text-sm mt-0.5">
                    {REQUEST_INFO.requestedAt}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-muted text-sm mb-1">출발지</p>
                  <p className="text-foreground">{REQUEST_INFO.fromAddress.split(' ').slice(0, 3).join(' ')}</p>
                </div>
                <div>
                  <p className="text-muted text-sm mb-1">도착지</p>
                  <p className="text-foreground">{REQUEST_INFO.toAddress.split(' ').slice(0, 3).join(' ')}</p>
                </div>
                <div>
                  <p className="text-muted text-sm mb-1">이사 날짜</p>
                  <p className="text-foreground">{REQUEST_INFO.moveDate}</p>
                </div>
                <div>
                  <p className="text-muted text-sm mb-1">이사 유형</p>
                  <p className="text-foreground">{REQUEST_INFO.moveType}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border/30">
                {REQUEST_INFO.details.hasLargeFurniture && (
                  <SSoKBadge variant="primary">대형 가구</SSoKBadge>
                )}
                {REQUEST_INFO.details.needsPacking && (
                  <SSoKBadge variant="primary">포장 필요</SSoKBadge>
                )}
                {REQUEST_INFO.details.toElevator && (
                  <SSoKBadge variant="primary">엘리베이터 없음</SSoKBadge>
                )}
              </div>
            </SSoKCard>
          </div>

          {/* 대기중 상태 */}
          {REQUEST_INFO.status === 'waiting' && (
            <div className="text-center py-20">
              <div className="w-20 h-20 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Clock className="w-10 h-10 text-primary animate-pulse" />
              </div>
              <h3 className="text-foreground mb-2">업체의 답변을 기다리는 중입니다</h3>
              <p className="text-muted">곧 견적이 도착할 예정입니다. 조금만 기다려주세요!</p>
            </div>
          )}

          {/* 견적 완료 상태 */}
          {REQUEST_INFO.status === 'completed' && (
            <>
              {/* 견적 현황 */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <SSoKCard className="hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-muted text-sm">받은 견적</p>
                      <p className="text-foreground mt-0.5">
                        <span className="text-2xl">{QUOTES.length}</span>개
                      </p>
                    </div>
                  </div>
                </SSoKCard>

                <SSoKCard className="hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                      <Award className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-muted text-sm">최저 견적</p>
                      <p className="text-foreground mt-0.5">
                        <span className="text-2xl">{formatPrice(lowestPrice)}</span>원
                      </p>
                    </div>
                  </div>
                </SSoKCard>

                <SSoKCard className="hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center">
                      <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
                    </div>
                    <div>
                      <p className="text-muted text-sm">최고 평점</p>
                      <p className="text-foreground mt-0.5">
                        <span className="text-2xl">{highestRating}</span>점
                      </p>
                    </div>
                  </div>
                </SSoKCard>
              </div>

              {/* 견적 목록 */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-foreground">받은 견적 목록</h2>
                
                {/* 정렬 필터 */}
                <div className="flex gap-2">
                  <SSoKButton
                    variant={sortBy === 'price' ? 'primary' : 'ghost'}
                    onClick={() => setSortBy('price')}
                    className="text-sm"
                  >
                    <ArrowUpDown className="w-4 h-4 mr-1.5" />
                    낮은 가격순
                  </SSoKButton>
                  <SSoKButton
                    variant={sortBy === 'rating' ? 'primary' : 'ghost'}
                    onClick={() => setSortBy('rating')}
                    className="text-sm"
                  >
                    <Star className="w-4 h-4 mr-1.5" />
                    높은 평점순
                  </SSoKButton>
                  <SSoKButton
                    variant={sortBy === 'latest' ? 'primary' : 'ghost'}
                    onClick={() => setSortBy('latest')}
                    className="text-sm"
                  >
                    <Filter className="w-4 h-4 mr-1.5" />
                    최신순
                  </SSoKButton>
                  <SSoKButton
                    variant={sortBy === 'distance' ? 'primary' : 'ghost'}
                    onClick={() => setSortBy('distance')}
                    className="text-sm"
                  >
                    <MapPin className="w-4 h-4 mr-1.5" />
                    거리순
                  </SSoKButton>
                </div>
              </div>

              <div className="space-y-3 transition-all duration-300">{sortedQuotes.map((quote) => (
                <SSoKCard 
                  key={quote.id}
                  className={`hover:shadow-lg transition-all cursor-pointer ${
                    selectedQuote?.id === quote.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedQuote(quote)}
                >
                  <div className="flex items-center justify-between">
                    {/* 업체 정보 */}
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-14 h-14 rounded-xl bg-accent flex items-center justify-center text-2xl">
                        {quote.companyImage}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-foreground">{quote.companyName}</h3>
                          {quote.isNew && (
                            <SSoKBadge variant="new" className="text-xs">NEW</SSoKBadge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <div className="flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span className="text-foreground">{quote.rating}</span>
                            <span className="text-muted">({quote.reviewCount})</span>
                          </div>
                          <span className="text-muted">·</span>
                          <span className="text-muted">{quote.responseTime}</span>
                        </div>
                      </div>
                    </div>

                    {/* 인증 배지 */}
                    <div className="flex gap-2 mx-6">
                      {quote.certifications.map((cert) => (
                        <SSoKBadge key={cert} variant="success" className="text-xs">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          {cert}
                        </SSoKBadge>
                      ))}
                    </div>

                    {/* 날짜 및 시간 */}
                    <div className="flex items-center gap-4 text-sm mx-6">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-muted" />
                        <span className="text-foreground">{quote.availableTime}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-muted" />
                        <span className="text-foreground">{quote.estimatedDuration}</span>
                      </div>
                    </div>

                    {/* 가격 */}
                    <div className="text-right">
                      <div className="flex items-baseline gap-1 mb-1">
                        <span className="text-2xl text-primary">{formatPrice(quote.price)}</span>
                        <span className="text-foreground">원</span>
                      </div>
                      <div className="flex gap-1">
                        {quote.price === lowestPrice && (
                          <SSoKBadge variant="info" className="text-xs">
                            <ThumbsUp className="w-3 h-3 mr-1" />
                            최저가
                          </SSoKBadge>
                        )}
                        {quote.rating === highestRating && (
                          <SSoKBadge variant="warning" className="text-xs">
                            <Award className="w-3 h-3 mr-1" />
                            최고평점
                          </SSoKBadge>
                        )}
                      </div>
                    </div>
                  </div>
                </SSoKCard>
              ))}</div>

              {/* 안내 메시지 */}
              <SSoKAlert className="mt-6">
                <div>
                  <p className="mb-2 text-sm">💡 견적 선택 전 확인하세요</p>
                  <ul className="space-y-1 text-muted text-sm">
                    <li>• 견적 금액 외 추가 비용이 발생할 수 있으니 업체에 문의하세요</li>
                    <li>• 업체의 평점과 리뷰를 꼼꼼히 확인하세요</li>
                    <li>• 계약 전 보험 가입 여부를 반드시 확인하세요</li>
                  </ul>
                </div>
              </SSoKAlert>
            </>
          )}
        </main>
      </div>

      {/* 우측 상세 패널 - 슬라이드 애니메이션 */}
      <div 
        className={`fixed top-0 right-0 h-full w-[500px] bg-card border-l border-border/30 shadow-2xl transform transition-transform duration-500 ease-in-out z-50 ${
          selectedQuote ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {selectedQuote && (
          <div className="h-full flex flex-col">
            {/* 패널 헤더 */}
            <div className="px-6 py-6 border-b border-border/30">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center text-2xl">
                    {selectedQuote.companyImage}
                  </div>
                  <div>
                    <h2 className="text-foreground">{selectedQuote.companyName}</h2>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span className="text-foreground text-sm">{selectedQuote.rating}</span>
                      <span className="text-muted text-sm">({selectedQuote.reviewCount}개 리뷰)</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedQuote(null)}
                  className="w-10 h-10 rounded-xl hover:bg-accent flex items-center justify-center transition-colors"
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

            {/* 패널 내용 - 스크롤 가능 */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {/* 견적 금액 */}
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-6 border-2 border-primary/30">
                <div className="text-center">
                  <p className="text-muted mb-2">총 견적 금액</p>
                  <div className="flex items-baseline justify-center gap-2 mb-2">
                    <span className="text-4xl text-primary">{formatPrice(selectedQuote.price)}</span>
                    <span className="text-xl text-foreground">원</span>
                  </div>
                  <p className="text-muted text-xs">부가세 포함</p>
                </div>
              </div>

              {/* 업체 정보 */}
              <div>
                <h3 className="text-foreground mb-3">업체 정보</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-accent/20">
                    <Phone className="w-4 h-4 text-muted" />
                    <span className="text-foreground">{selectedQuote.companyInfo.phone}</span>
                  </div>
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-accent/20">
                    <MapPin className="w-4 h-4 text-muted mt-0.5" />
                    <span className="text-foreground">{selectedQuote.companyInfo.address}</span>
                  </div>
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-accent/20">
                    <FileText className="w-4 h-4 text-muted" />
                    <span className="text-foreground">사업자번호: {selectedQuote.companyInfo.businessNumber}</span>
                  </div>
                </div>
              </div>

              {/* 작업 일정 */}
              <div>
                <h3 className="text-foreground mb-3">작업 일정</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-accent/20">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span className="text-muted">이사 날짜</span>
                    </div>
                    <span className="text-foreground">{selectedQuote.moveDate} {selectedQuote.availableTime}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-accent/20">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      <span className="text-muted">예상 소요 시간</span>
                    </div>
                    <span className="text-foreground">{selectedQuote.estimatedDuration}</span>
                  </div>
                </div>
              </div>

              {/* 포함 서비스 */}
              <div>
                <h3 className="text-foreground mb-3">포함 서비스</h3>
                <div className="grid grid-cols-2 gap-2">
                  {selectedQuote.includedServices.map((service) => (
                    <div key={service} className="flex items-center gap-2 p-2.5 rounded-lg bg-accent/30 border border-border/30">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      <span className="text-foreground text-sm">{service}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 추가 서비스 */}
              {selectedQuote.additionalServices.length > 0 && (
                <div>
                  <h3 className="text-foreground mb-3">추가 가능 서비스</h3>
                  <div className="space-y-1.5">
                    {selectedQuote.additionalServices.map((service) => (
                      <div key={service} className="flex items-center justify-between p-2.5 rounded-lg bg-input-background border border-input">
                        <div className="flex items-center gap-2">
                          <Package className="w-3.5 h-3.5 text-muted" />
                          <span className="text-foreground text-sm">{service}</span>
                        </div>
                        <span className="text-muted text-xs">(별도 문의)</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 업체 메시지 */}
              <div>
                <h3 className="text-foreground mb-3">업체 메시지</h3>
                <div className="bg-accent/30 rounded-xl p-4 border border-border/30">
                  <div className="flex items-start gap-2">
                    <MessageCircle className="w-4 h-4 text-muted mt-0.5 flex-shrink-0" />
                    <p className="text-foreground text-sm leading-relaxed">{selectedQuote.comment}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 패널 하단 - 액션 버튼 */}
            <div className="px-6 py-4 border-t border-border/30 space-y-2">
              <SSoKButton 
                variant="primary" 
                className="w-full py-3"
              >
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
            </div>
          </div>
        )}
      </div>

      {/* 오버레이 */}
      {selectedQuote && (
        <div 
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setSelectedQuote(null)}
        />
      )}
    </div>
  );
}