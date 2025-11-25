import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  Star, 
  MapPin, 
  Calendar, 
  Clock,
  Package,
  CheckCircle2,
  MessageCircle,
  Target,
  X,
  FileText,
  Phone,
  Award,
  Building2,
  Clock3
} from 'lucide-react';
import { SSoKButton } from '../components/SSoKButton';
import { SSoKCard } from '../components/SSoKCard';
import { SSoKBadge } from '../components/SSoKBadge';
import { SSoKAlert } from '../components/SSoKAlert';
import { SSoKModal } from '../components/SSoKModal';

// Mock data - 직접 선택 모드
const REQUEST_INFO = {
  id: 'REQ-2024-002',
  moveType: '원룸',
  fromAddress: '서울시 강남구 역삼동 123-45',
  toAddress: '서울시 서초구 서초동 678-90',
  moveDate: '2024-12-15',
  status: 'pending', // pending, approved, rejected
  requestedAt: '2024-11-11 14:30',
  requestMethod: 'direct_select',
  selectedCompany: '안심이사',
  details: {
    fromElevator: false,
    toElevator: true,
    hasLargeFurniture: true,
    needsPacking: true,
    boxCount: 20,
  }
};

const COMPANY_QUOTE = {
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
  submittedAt: '2024-11-11 15:45',
  companyImage: '🏢',
  certifications: ['보험가입', '우수업체'],
  companyInfo: {
    address: '서울시 강남구 테헤란로 123',
    phone: '02-1234-5678',
    businessNumber: '123-45-67890',
    representative: '김이사',
  },
  pdfUrl: '/sample-quote.pdf', // 2D 도면 PDF
};

export default function QuoteResultsDirectSelect() {
  const [showRequestDetail, setShowRequestDetail] = useState(true);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  const handleApprove = () => {
    setShowApproveModal(true);
  };

  const handleReject = () => {
    setShowRejectModal(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border/30 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-foreground">견적서 확인</h1>
                <SSoKBadge variant="info" className="text-sm px-4 py-2">
                  <Target className="w-4 h-4 mr-1" />
                  직접 선택
                </SSoKBadge>
              </div>
              <p className="mt-1 text-muted">{REQUEST_INFO.selectedCompany}에서 보낸 견적을 확인하세요</p>
            </div>
            <SSoKBadge variant="warning" className="text-sm px-4 py-2">
              <Clock3 className="w-4 h-4 mr-1" />
              답변 대기중
            </SSoKBadge>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* 요청 정보 요약 */}
        <SSoKCard className="mb-6">
          <button
            onClick={() => setShowRequestDetail(!showRequestDetail)}
            className="w-full flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Package className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <h2 className="text-foreground">내 이사 요청 정보</h2>
                  <SSoKBadge variant="default">{REQUEST_INFO.id}</SSoKBadge>
                </div>
                <p className="text-muted mt-0.5">
                  {REQUEST_INFO.fromAddress.split(' ').slice(0, 3).join(' ')} → {REQUEST_INFO.toAddress.split(' ').slice(0, 3).join(' ')}
                </p>
              </div>
            </div>
            {showRequestDetail ? (
              <ChevronUp className="w-5 h-5 text-muted group-hover:text-primary transition-colors" />
            ) : (
              <ChevronDown className="w-5 h-5 text-muted group-hover:text-primary transition-colors" />
            )}
          </button>

          {showRequestDetail && (
            <div className="mt-6 pt-6 border-t border-border/30 grid md:grid-cols-2 gap-4 animate-in slide-in-from-top-2 fade-in-0 duration-300">
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-muted mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-muted">출발지</p>
                    <p className="text-foreground">{REQUEST_INFO.fromAddress}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-muted mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-muted">도착지</p>
                    <p className="text-foreground">{REQUEST_INFO.toAddress}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted" />
                  <div>
                    <span className="text-muted">이사 날짜: </span>
                    <span className="text-foreground">{REQUEST_INFO.moveDate}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {REQUEST_INFO.details.hasLargeFurniture && (
                    <SSoKBadge variant="primary">대형 가구 있음</SSoKBadge>
                  )}
                  {REQUEST_INFO.details.needsPacking && (
                    <SSoKBadge variant="primary">포장 서비스 필요</SSoKBadge>
                  )}
                  {REQUEST_INFO.details.toElevator && (
                    <SSoKBadge variant="primary">도착지 엘리베이터 없음</SSoKBadge>
                  )}
                </div>
              </div>
            </div>
          )}
        </SSoKCard>

        {/* 선택한 업체 정보 */}
        <SSoKCard className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-foreground">선택한 업체</h2>
              <p className="text-muted mt-0.5">견적을 요청한 업체 정보</p>
            </div>
          </div>
          
          <div className="p-4 rounded-xl bg-accent/30 border border-border/30">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-card flex items-center justify-center text-3xl">
                {COMPANY_QUOTE.companyImage}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-foreground">{COMPANY_QUOTE.companyName}</h3>
                  {COMPANY_QUOTE.certifications.map((cert) => (
                    <SSoKBadge key={cert} variant="success" className="text-xs">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      {cert}
                    </SSoKBadge>
                  ))}
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span className="text-foreground">{COMPANY_QUOTE.rating}</span>
                    <span className="text-muted">({COMPANY_QUOTE.reviewCount}개 리뷰)</span>
                  </div>
                  <span className="text-muted">·</span>
                  <div className="flex items-center gap-1">
                    <Phone className="w-4 h-4 text-muted" />
                    <span className="text-foreground">{COMPANY_QUOTE.companyInfo.phone}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SSoKCard>

        {/* 견적서 상세 */}
        <SSoKCard className="mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-foreground">견적서 상세</h2>
                <p className="text-muted mt-0.5">제출일: {COMPANY_QUOTE.submittedAt}</p>
              </div>
            </div>
            <SSoKBadge variant="new" className="text-sm px-4 py-2">
              NEW
            </SSoKBadge>
          </div>

          {/* 견적 금액 - 대형 강조 */}
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-8 border-2 border-primary/30 mb-6">
            <div className="text-center">
              <p className="text-muted mb-3">총 견적 금액</p>
              <div className="flex items-baseline justify-center gap-2 mb-4">
                <span className="text-5xl text-primary">{formatPrice(COMPANY_QUOTE.price)}</span>
                <span className="text-2xl text-foreground">원</span>
              </div>
              <p className="text-muted">부가세 포함 금액</p>
            </div>
          </div>

          {/* 2D 도면 PDF */}
          <div className="mb-6">
            <h3 className="text-foreground mb-4">2D 배치 도면</h3>
            <div className="p-6 rounded-xl border-2 border-dashed border-border/50 bg-accent/20 hover:bg-accent/30 transition-colors">
              <div className="text-center">
                <FileText className="w-12 h-12 text-primary mx-auto mb-3" />
                <p className="text-foreground mb-2">배치 도면 PDF</p>
                <p className="text-muted mb-4">업체가 작성한 2D 배치 도면을 확인하세요</p>
                <SSoKButton variant="primary">
                  <FileText className="w-4 h-4 mr-1.5" />
                  PDF 다운로드
                </SSoKButton>
              </div>
            </div>
          </div>

          {/* 작업 일정 */}
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="p-4 rounded-xl bg-accent/30 border border-border/30">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-5 h-5 text-primary" />
                <p className="text-muted">이사 날짜</p>
              </div>
              <p className="text-foreground">{COMPANY_QUOTE.moveDate} {COMPANY_QUOTE.availableTime}</p>
            </div>
            <div className="p-4 rounded-xl bg-accent/30 border border-border/30">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-5 h-5 text-primary" />
                <p className="text-muted">예상 소요 시간</p>
              </div>
              <p className="text-foreground">{COMPANY_QUOTE.estimatedDuration}</p>
            </div>
          </div>

          {/* 포함 서비스 */}
          <div className="mb-6">
            <h3 className="text-foreground mb-4">기본 포함 서비스</h3>
            <div className="grid md:grid-cols-2 gap-3">
              {COMPANY_QUOTE.includedServices.map((service) => (
                <div key={service} className="flex items-center gap-2 p-3 rounded-xl bg-accent/30 border border-border/30">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  <span className="text-foreground">{service}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 추가 서비스 */}
          {COMPANY_QUOTE.additionalServices.length > 0 && (
            <div className="mb-6">
              <h3 className="text-foreground mb-4">추가 가능 서비스</h3>
              <div className="space-y-2">
                {COMPANY_QUOTE.additionalServices.map((service) => (
                  <div key={service} className="flex items-center justify-between p-3 rounded-xl bg-input-background border border-input">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-muted" />
                      <span className="text-foreground">{service}</span>
                    </div>
                    <span className="text-muted">(별도 문의)</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 업체 메시지 */}
          <div>
            <h3 className="text-foreground mb-4">업체 메시지</h3>
            <div className="bg-accent/30 rounded-xl p-4 border border-border/30">
              <div className="flex items-start gap-2">
                <MessageCircle className="w-4 h-4 text-muted mt-0.5 flex-shrink-0" />
                <p className="text-foreground">{COMPANY_QUOTE.comment}</p>
              </div>
            </div>
          </div>
        </SSoKCard>

        {/* 액션 버튼 */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <SSoKButton 
            variant="ghost" 
            className="py-4"
            onClick={handleReject}
          >
            <X className="w-5 h-5 mr-2" />
            견적 거절하기
          </SSoKButton>
          <SSoKButton 
            variant="primary" 
            className="py-4"
            onClick={handleApprove}
          >
            <CheckCircle2 className="w-5 h-5 mr-2" />
            견적 승인하기
          </SSoKButton>
        </div>

        {/* 안내 메시지 */}
        <SSoKAlert>
          <div>
            <p className="mb-2">💡 견적 확인 시 주의사항</p>
            <ul className="space-y-1 text-muted">
              <li>• 2D 배치 도면을 꼼꼼히 확인하고 문제가 있다면 업체에 문의하세요</li>
              <li>• 견적 승인 후 취소 시 패널티가 발생할 수 있습니다</li>
              <li>• 추가 서비스는 업체와 직접 협의가 필요합니다</li>
              <li>• 계약 전 보험 가입 여부를 반드시 확인하세요</li>
            </ul>
          </div>
        </SSoKAlert>

        {/* 업체 문의 */}
        <SSoKCard className="mt-6 bg-primary/5 border-primary/20">
          <div className="text-center">
            <MessageCircle className="w-10 h-10 text-primary mx-auto mb-3" />
            <h3 className="text-foreground mb-2">견적 관련 문의사항이 있으신가요?</h3>
            <p className="text-muted mb-4">업체에 직접 문의하여 궁금한 점을 해결하세요</p>
            <SSoKButton variant="primary">
              <Phone className="w-4 h-4 mr-1.5" />
              업체에 문의하기
            </SSoKButton>
          </div>
        </SSoKCard>
      </main>

      {/* 거절 모달 */}
      <SSoKModal
        isOpen={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        title="견적 거절"
      >
        <div className="space-y-6">
          <SSoKAlert>
            <p className="text-foreground">정말 이 견적을 거절하시겠습니까?</p>
            <p className="text-muted mt-2">거절 사유를 입력하시면 업체에 전달됩니다.</p>
          </SSoKAlert>

          <div>
            <label className="block text-foreground mb-2">거절 사유 (선택)</label>
            <textarea
              className="w-full px-4 py-3 rounded-xl bg-input-background border border-input text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
              rows={4}
              placeholder="거절 사유를 입력해주세요 (선택사항)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>

          <div className="flex gap-3">
            <SSoKButton
              variant="ghost"
              onClick={() => setShowRejectModal(false)}
              className="flex-1"
            >
              취소
            </SSoKButton>
            <SSoKButton
              variant="primary"
              onClick={() => {
                // 거절 처리 로직
                setShowRejectModal(false);
                setRejectReason('');
              }}
              className="flex-1"
            >
              <X className="w-4 h-4 mr-1.5" />
              거절하기
            </SSoKButton>
          </div>
        </div>
      </SSoKModal>

      {/* 승인 모달 */}
      <SSoKModal
        isOpen={showApproveModal}
        onClose={() => setShowApproveModal(false)}
        title="견적 승인"
      >
        <div className="space-y-6">
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-foreground mb-2">견적을 승인하시겠습니까?</h3>
            <p className="text-muted">
              {COMPANY_QUOTE.companyName}의 견적 <span className="text-primary">{formatPrice(COMPANY_QUOTE.price)}원</span>을 승인합니다
            </p>
          </div>

          <SSoKAlert>
            <p className="text-foreground mb-2">승인 전 확인사항</p>
            <ul className="space-y-1 text-muted">
              <li>• 견적 금액과 서비스 내용을 확인하셨나요?</li>
              <li>• 2D 배치 도면을 검토하셨나요?</li>
              <li>• 승인 후 취소 시 패널티가 발생할 수 있습니다</li>
            </ul>
          </SSoKAlert>

          <div className="flex gap-3">
            <SSoKButton
              variant="ghost"
              onClick={() => setShowApproveModal(false)}
              className="flex-1"
            >
              취소
            </SSoKButton>
            <SSoKButton
              variant="primary"
              onClick={() => {
                // 승인 처리 로직
                setShowApproveModal(false);
              }}
              className="flex-1"
            >
              <CheckCircle2 className="w-4 h-4 mr-1.5" />
              승인하기
            </SSoKButton>
          </div>
        </div>
      </SSoKModal>
    </div>
  );
}
