import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  MapPin,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Edit,
  Trash2,
  X,
  Users,
  Package,
  Truck,
  Home,
  ArrowRight,
  Building2,
  CarFront,
  Layers,
  AlertCircle,
  MessageCircle,
  Image as ImageIcon,
  TrendingUp,
  Box,
  Sofa,
  Monitor,
  Flame,
  StickyNote,
  Eye,
  ChevronLeft,
  ChevronRight,
  Download,
  Phone
} from 'lucide-react';

// 도면 배치도 모달 컴포넌트
function FloorPlanModal({ onClose }: { onClose: () => void }) {
  const [viewMode, setViewMode] = useState<'2D' | '3D'>('2D');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-[#E2E8F0] p-6 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <h2
              className="text-[#1E293B] text-2xl"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              도면 배치도
            </h2>

            {/* 2D/3D 전환 버튼 */}
            <div className="flex items-center gap-2 bg-[#F8FAFC] rounded-xl p-1">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setViewMode('2D')}
                className={`px-4 py-2 rounded-lg text-sm transition-all ${viewMode === '2D'
                  ? 'bg-[#6366F1] text-white shadow-md'
                  : 'bg-transparent text-[#64748B]'
                  }`}
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                2D
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setViewMode('3D')}
                className={`px-4 py-2 rounded-lg text-sm transition-all ${viewMode === '3D'
                  ? 'bg-[#6366F1] text-white shadow-md'
                  : 'bg-transparent text-[#64748B]'
                  }`}
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                3D
              </motion.button>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-all"
          >
            <X className="w-6 h-6 text-[#64748B]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* 도면 표시 영역 */}
          <div className="bg-[#F8FAFC] rounded-xl p-12 text-center mb-6">
            <ImageIcon className="w-24 h-24 text-[#64748B] mx-auto mb-4" />
            <p className="text-[#64748B] mb-2">
              {viewMode === '2D' ? '2D 평면도' : '3D 배치도'}
            </p>
            <p className="text-[#1E293B] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              고객이 업로드한 도면 배치도
            </p>
          </div>

          {/* 다운로드 버튼들 */}
          <div className="grid md:grid-cols-2 gap-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-6 py-3.5 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all flex items-center justify-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <Download className="w-5 h-5" />
              <span>{viewMode} 도면 다운로드 (PDF)</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-6 py-3.5 bg-white text-[#6366F1] border-2 border-[#6366F1] rounded-xl hover:bg-[#F8FAFC] transition-all flex items-center justify-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <Download className="w-5 h-5" />
              <span>{viewMode} 도면 다운로드 (이미지)</span>
            </motion.button>
          </div>

          {/* 도면 정보 */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-blue-900 text-sm mb-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  도면 활용 안내
                </p>
                <p className="text-blue-700 text-xs">
                  • 고객이 배치한 가구와 물품 위치를 참고하여 정확한 견적을 산출하세요<br />
                  • 이사 당일 효율적인 동선 계획에 활용할 수 있습���다<br />
                  • PDF 다운로드 시 인쇄하여 현장에서 확인 가능합니다
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#E2E8F0] p-6">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClose}
            className="w-full px-6 py-3.5 bg-[#F8FAFC] text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:bg-white transition-all"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            닫기
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// 견적서 상세보기 모달 컴포넌트
function QuoteDetailModal({ quote, onClose, onOpenFloorPlan }: { quote: any; onClose: () => void; onOpenFloorPlan: () => void }) {
  const [isFurnitureExpanded, setIsFurnitureExpanded] = useState(false);
  const [isAppliancesExpanded, setIsAppliancesExpanded] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#F59E0B';
      case 'accepted': return '#10B981';
      case 'rejected': return '#EF4444';
      default: return '#64748B';
    }
  };

  const getDifficultyConfig = (level: number) => {
    if (level <= 3) return { label: '쉬움', color: '#10B981', bg: '#ECFDF5' };
    if (level <= 6) return { label: '보통', color: '#F59E0B', bg: '#FEF3C7' };
    return { label: '어려움', color: '#EF4444', bg: '#FEE2E2' };
  };

  const services = [
    { name: '기본 운송', included: true },
    { name: '포장 서비스', included: true },
    { name: '가구 분해/조립', included: true },
    { name: '가전 설치', included: false },
    { name: '청소 서비스', included: false },
  ];

  const breakdown = [
    { label: '기본 운송비', amount: '800,000' },
    { label: '인력비 (4명)', amount: '300,000' },
    { label: '포장재료비', amount: '100,000' },
  ];

  // 샘플 물량 정보 (도면 기반)
  const inventory = {
    furniture: [
      { name: '침대(퀸)', count: 1, memo: '분해 필요, 매트리스 별도 포장 요청' },
      { name: '3인 소파', count: 1, memo: '가죽 소재라 긁힘 주의' },
      { name: '식탁 세트', count: 1, memo: null },
      { name: '옷장', count: 2, memo: '하나는 붙박이장이라 이동 불필요, 나머지 하나만 운반' },
      { name: '책상', count: 1, memo: '유리 상판이라 특별 포장 필요' },
    ],
    appliances: [
      { name: '냉장고', count: 1, memo: '양문형, 엘리베이터 통과 가능 확인 필요' },
      { name: '세탁기', count: 1, memo: null },
      { name: 'TV 55인치', count: 1, memo: '벽걸이형, 거치대 분리 필요' },
      { name: '에어컨', count: 2, memo: '실외기 철거 및 재설치 필요' },
    ],
    boxes: { small: 15, medium: 20, large: 10 }
  };

  const difficultyLevel = 7; // 1-10
  const difficultyConfig = getDifficultyConfig(difficultyLevel);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-[#E2E8F0] p-6 flex items-center justify-between z-10">
          <div>
            <h2
              className="text-[#1E293B] text-2xl mb-1"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              견적서 상세
            </h2>
            <p className="text-[#64748B] text-sm">
              견적서 #{quote.id} · 제출일: {quote.submittedAt}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-all"
          >
            <X className="w-6 h-6 text-[#64748B]" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <span
              className="px-4 py-2 rounded-xl text-sm text-white"
              style={{
                backgroundColor: getStatusColor(quote.status),
                fontFamily: 'GmarketSans, sans-serif'
              }}
            >
              {quote.statusLabel}
            </span>
            <div className="text-right">
              <p className="text-[#64748B] text-xs mb-0.5">견적 금액</p>
              <p
                className="text-[#6366F1] text-2xl"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                {quote.amount}
              </p>
            </div>
          </div>

          {/* Customer Info */}
          <div className="bg-[#F8FAFC] rounded-xl p-5">
            <h3
              className="text-[#1E293B] text-lg mb-3 flex items-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <Users className="w-5 h-5 text-[#6366F1]" />
              고객 정보
            </h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[#64748B] text-sm w-24">고객명</span>
                <span className="text-[#1E293B]">{quote.customer} 고객님</span>
              </div>
            </div>
          </div>

          {/* 고객 추가 요청사항 */}
          <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-5">
            <h3
              className="text-[#1E293B] text-lg mb-3 flex items-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <AlertCircle className="w-5 h-5 text-amber-600" />
              고객 추가 요청사항
            </h3>
            <p className="text-[#1E293B]">
              • 피아노는 특히 조심해서 운반해주세요<br />
              • 새 집 거실 벽지가 새것이라 가구 옮길 때 긁히지 않게 주의 부탁드립니다<br />
              • 이사 당일 오전 9시까지 도착 가능하신가요?
            </p>
          </div>

          {/* Moving Info - 출발지/도착지 */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* 출발지 */}
            <div className="bg-white border-2 border-[#E2E8F0] rounded-xl p-5">
              <h3
                className="text-[#1E293B] text-lg mb-4 flex items-center gap-2"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <Home className="w-5 h-5 text-[#6366F1]" />
                출발지
              </h3>

              <div className="space-y-3">
                <div>
                  <p className="text-[#64748B] text-xs mb-1">주소</p>
                  <p className="text-[#1E293B] mb-1">{quote.location.split(' → ')[0]}</p>
                  <p className="text-[#64748B] text-sm">상세: 101동 1502호</p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#10B981]" />
                    <div>
                      <p className="text-[#64748B] text-xs">엘리베이터</p>
                      <p className="text-[#10B981] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>있음</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <CarFront className="w-4 h-4 text-[#10B981]" />
                    <div>
                      <p className="text-[#64748B] text-xs">주차공간</p>
                      <p className="text-[#10B981] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>여유</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 col-span-2">
                    <Truck className="w-4 h-4 text-[#EF4444]" />
                    <div>
                      <p className="text-[#64748B] text-xs">사다리차</p>
                      <p className="text-[#EF4444] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>불필요</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 도착지 */}
            <div className="bg-white border-2 border-[#E2E8F0] rounded-xl p-5">
              <h3
                className="text-[#1E293B] text-lg mb-4 flex items-center gap-2"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <MapPin className="w-5 h-5 text-[#6366F1]" />
                도착지
              </h3>

              <div className="space-y-3">
                <div>
                  <p className="text-[#64748B] text-xs mb-1">주소</p>
                  <p className="text-[#1E293B] mb-1">{quote.location.split(' → ')[1]}</p>
                  <p className="text-[#64748B] text-sm">상세: 205동 804호</p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#10B981]" />
                    <div>
                      <p className="text-[#64748B] text-xs">엘리베이터</p>
                      <p className="text-[#10B981] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>있음</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <CarFront className="w-4 h-4 text-[#F59E0B]" />
                    <div>
                      <p className="text-[#64748B] text-xs">주차공간</p>
                      <p className="text-[#F59E0B] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>협소</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 col-span-2">
                    <Truck className="w-4 h-4 text-[#EF4444]" />
                    <div>
                      <p className="text-[#64748B] text-xs">사다리차</p>
                      <p className="text-[#EF4444] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>불필요</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 사 일정 */}
          <div className="bg-white border-2 border-[#6366F1]/20 rounded-xl p-5">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-[#6366F1] mt-0.5" />
                <div>
                  <p className="text-[#64748B] text-xs mb-1">이사 날짜</p>
                  <p className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{quote.moveDate}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#6366F1] mt-0.5" />
                <div>
                  <p className="text-[#64748B] text-xs mb-1">예상 소요시간</p>
                  <p className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{quote.estimatedTime}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 text-[#6366F1] mt-0.5" />
                <div>
                  <p className="text-[#64748B] text-xs mb-1">투입 인력</p>
                  <p className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{quote.workers}명</p>
                </div>
              </div>
            </div>
          </div>

          {/* 이사 물량 상세 */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-[#6366F1]/30 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3
                className="text-[#1E293B] text-lg flex items-center gap-2"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <Package className="w-5 h-5 text-[#6366F1]" />
                이사 물량 상세
              </h3>
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/80 rounded-lg">
                <Layers className="w-4 h-4 text-[#6366F1]" />
                <span className="text-xs text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  배치도 기반 자동 집계
                </span>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* 가구 - 접기/펼치기 */}
              <div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsFurnitureExpanded(!isFurnitureExpanded)}
                  className="w-full flex items-center justify-between p-3 bg-white rounded-lg border border-[#E2E8F0] mb-2"
                >
                  <div className="flex items-center gap-2">
                    <Sofa className="w-4 h-4 text-[#6366F1]" />
                    <h4 className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>가구</h4>
                    <span className="text-xs text-[#64748B]">({inventory.furniture.length}개 항목)</span>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-[#64748B] transition-transform ${isFurnitureExpanded ? 'rotate-90' : ''}`} />
                </motion.button>

                <AnimatePresence>
                  {isFurnitureExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-2 overflow-hidden"
                    >
                      {inventory.furniture.map((item, idx) => (
                        <div key={idx} className="bg-white rounded-lg p-3 border border-[#E2E8F0]">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[#1E293B] text-sm">{item.name}</span>
                            <span className="text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{item.count}개</span>
                          </div>
                          {item.memo && (
                            <div className="flex items-start gap-2 mt-2 pt-2 border-t border-[#E2E8F0]">
                              <StickyNote className="w-3.5 h-3.5 text-amber-600 mt-0.5 flex-shrink-0" />
                              <p className="text-[#64748B] text-xs leading-relaxed">{item.memo}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 가전 - 접기/펼치기 */}
              <div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsAppliancesExpanded(!isAppliancesExpanded)}
                  className="w-full flex items-center justify-between p-3 bg-white rounded-lg border border-[#E2E8F0] mb-2"
                >
                  <div className="flex items-center gap-2">
                    <Monitor className="w-4 h-4 text-[#6366F1]" />
                    <h4 className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>가전</h4>
                    <span className="text-xs text-[#64748B]">({inventory.appliances.length}개 항목)</span>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-[#64748B] transition-transform ${isAppliancesExpanded ? 'rotate-90' : ''}`} />
                </motion.button>

                <AnimatePresence>
                  {isAppliancesExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-2 overflow-hidden"
                    >
                      {inventory.appliances.map((item, idx) => (
                        <div key={idx} className="bg-white rounded-lg p-3 border border-[#E2E8F0]">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[#1E293B] text-sm">{item.name}</span>
                            <span className="text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{item.count}개</span>
                          </div>
                          {item.memo && (
                            <div className="flex items-start gap-2 mt-2 pt-2 border-t border-[#E2E8F0]">
                              <StickyNote className="w-3.5 h-3.5 text-amber-600 mt-0.5 flex-shrink-0" />
                              <p className="text-[#64748B] text-xs leading-relaxed">{item.memo}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* 박스 */}
            <div className="grid md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/50">
              {/* 박스 - 좌측 */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Box className="w-4 h-4 text-[#6366F1]" />
                  <h4 className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>박스</h4>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center py-3 bg-white rounded-lg border border-[#E2E8F0]">
                    <p className="text-[#64748B] text-xs mb-1">소형</p>
                    <p className="text-[#6366F1] text-lg" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{inventory.boxes.small}개</p>
                  </div>
                  <div className="text-center py-3 bg-white rounded-lg border border-[#E2E8F0]">
                    <p className="text-[#64748B] text-xs mb-1">중형</p>
                    <p className="text-[#6366F1] text-lg" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{inventory.boxes.medium}개</p>
                  </div>
                  <div className="text-center py-3 bg-white rounded-lg border border-[#E2E8F0]">
                    <p className="text-[#64748B] text-xs mb-1">대형</p>
                    <p className="text-[#6366F1] text-lg" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{inventory.boxes.large}개</p>
                  </div>
                </div>
              </div>

              {/* 도면 배치도 보기 버튼 - 우측 */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <ImageIcon className="w-4 h-4 text-[#6366F1]" />
                  <h4 className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>도면</h4>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full px-4 py-2.5 bg-white text-[#6366F1] rounded-xl border-2 border-[#6366F1]/30 hover:bg-[#6366F1] hover:text-white transition-all flex items-center justify-center gap-2"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  onClick={onOpenFloorPlan}
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>도면 배치도 보기</span>
                </motion.button>
              </div>
            </div>
          </div>

          {/* AI 난이도 분석 */}
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200 rounded-xl p-5">
            <h3
              className="text-[#1E293B] text-lg mb-4 flex items-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <Flame className="w-5 h-5 text-purple-600" />
              AI 이사 난이도 분석
            </h3>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[#64748B] text-sm">종합 난이도</span>
                <div className="flex items-center gap-2">
                  <span
                    className="px-3 py-1 rounded-full text-sm"
                    style={{
                      backgroundColor: difficultyConfig.bg,
                      color: difficultyConfig.color,
                      fontFamily: 'GmarketSans, sans-serif'
                    }}
                  >
                    {difficultyConfig.label}
                  </span>
                  <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    {difficultyLevel}/10
                  </span>
                </div>
              </div>
              <div className="w-full h-3 bg-white rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${difficultyLevel * 10}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: difficultyConfig.color }}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <div className="bg-white/80 rounded-lg p-3">
                <p className="text-[#64748B] text-xs mb-1">물량 복잡도</p>
                <p className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>높음 (7/10)</p>
                <p className="text-[#64748B] text-xs mt-1">대형 가구 및 고가 품목 다수</p>
              </div>
              <div className="bg-white/80 rounded-lg p-3">
                <p className="text-[#64748B] text-xs mb-1">접근성</p>
                <p className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>양호 (4/10)</p>
                <p className="text-[#64748B] text-xs mt-1">양측 엘리베이터 있음</p>
              </div>
              <div className="bg-white/80 rounded-lg p-3">
                <p className="text-[#64748B] text-xs mb-1">거리 요인</p>
                <p className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>보통 (5/10)</p>
                <p className="text-[#64748B] text-xs mt-1">이동 거리 약 15km</p>
              </div>
              <div className="bg-white/80 rounded-lg p-3">
                <p className="text-[#64748B] text-xs mb-1">특수 품목</p>
                <p className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>주의 필요 (8/10)</p>
                <p className="text-[#64748B] text-xs mt-1">피아노 운반 주의</p>
              </div>
            </div>

            <div className="mt-4 p-3 bg-purple-100/50 rounded-lg">
              <p className="text-purple-900 text-sm">
                <strong>💡 AI 추천:</strong> 경력 5년 이상 인력 투입 권장, 피아노 전문 운반 장비 필요
              </p>
            </div>
          </div>

          {/* 업체 메시지 */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-5">
            <h3
              className="text-[#1E293B] text-lg mb-3 flex items-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <MessageCircle className="w-5 h-5 text-blue-600" />
              고객에게 전달한 메시지
            </h3>
            <div className="bg-white rounded-lg p-4">
              <p className="text-[#1E293B] leading-relaxed">
                안녕하세요, 고객님! 저희는 15년 경력의 전문 이사 업체입니다.<br /><br />

                피아노 운반 경험이 풍부하며, 전용 장비를 갖추고 있어 안전하게 운반해드립니다.
                새 집 벽지 보호를 위해 특수 보호재를 사용하겠습니다.<br /><br />

                이사 당일 오전 9시 도착 가능합니다.
                꼼꼼하고 신속한 서비스로 만족스러운 이사를 도와드리겠습니다!
              </p>
            </div>
          </div>

          {/* Services & Price Breakdown - 한 줄로 배치 */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Services - 좌측 */}
            <div className="bg-white border-2 border-[#E2E8F0] rounded-xl p-5">
              <h3
                className="text-[#1E293B] text-lg mb-4"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                제공 서비스
              </h3>
              <div className="space-y-2">
                {services.map((service, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-[#F8FAFC] rounded-lg">
                    {service.included ? (
                      <CheckCircle className="w-5 h-5 text-[#10B981]" />
                    ) : (
                      <XCircle className="w-5 h-5 text-[#E2E8F0]" />
                    )}
                    <span className={service.included ? 'text-[#1E293B]' : 'text-[#64748B]'}>
                      {service.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Price Breakdown - 우측 */}
            <div className="bg-gradient-to-br from-[#6366F1]/5 to-[#6366F1]/10 rounded-xl p-5 border-2 border-[#6366F1]/20">
              <h3
                className="text-[#1E293B] text-lg mb-4"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                견적 금액 상세
              </h3>
              <div className="space-y-3 mb-4">
                {breakdown.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-[#64748B]">{item.label}</span>
                    <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>₩{item.amount}</span>
                  </div>
                ))}
              </div>
              <div className="border-t-2 border-[#6366F1]/20 pt-4 mt-4">
                <div className="flex items-center justify-between">
                  <span
                    className="text-[#1E293B] text-lg"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    총 견적 금액
                  </span>
                  <span
                    className="text-[#6366F1] text-3xl"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {quote.amount}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons - Sticky Footer */}
        <div className="sticky bottom-0 bg-white border-t border-[#E2E8F0] p-6 z-10 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
          <div className="flex justify-end gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="px-6 py-2 bg-[#F8FAFC] text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:bg-white transition-all"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              닫기
            </motion.button>

            {quote.status === 'pending' && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-6 py-2 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                견적서 수정하기
              </motion.button>
            )}

            {quote.status === 'accepted' && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-6 py-2 bg-[#10B981] text-white rounded-xl shadow-lg hover:bg-[#059669] transition-all flex items-center gap-2"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <Phone className="w-4 h-4" />
                고객과 연락하기
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// UI용 견적 타입 정의
interface UIQuote {
  id: string;
  customer: string;
  location: string;
  moveDate: string;
  amount: string;
  status: 'pending' | 'accepted' | 'rejected';
  statusLabel: string;
  submittedAt: string;
  description: string;
  estimatedTime: string;
  workers: number;
  floorPlanName: string;
}

interface PartnerQuotesProps {
  quotes: UIQuote[];
  onQuotesRefresh?: () => void;
}

export default function PartnerQuotes({ quotes, onQuotesRefresh }: PartnerQuotesProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuote, setSelectedQuote] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFloorPlanModalOpen, setIsFloorPlanModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  const filterOptions = [
    { id: 'all', label: '전체', count: quotes.length },
    { id: 'pending', label: '대기중', count: quotes.filter(q => q.status === 'pending').length },
    { id: 'accepted', label: '수락됨', count: quotes.filter(q => q.status === 'accepted').length },
    { id: 'rejected', label: '거절됨', count: quotes.filter(q => q.status === 'rejected').length },
  ];

  const filteredQuotes = quotes.filter(quote => {
    // 필터 적용
    if (activeFilter !== 'all' && quote.status !== activeFilter) {
      return false;
    }

    // 검색어 적용
    if (searchQuery && !quote.location.toLowerCase().includes(searchQuery.toLowerCase()) && !quote.customer.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#F59E0B';
      case 'accepted':
        return '#10B981';
      case 'rejected':
        return '#EF4444';
      default:
        return '#64748B';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted':
        return CheckCircle;
      case 'rejected':
        return XCircle;
      default:
        return Clock;
    }
  };

  const getStatusBorderColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'border-[#F59E0B]';
      case 'accepted':
        return 'border-[#10B981]';
      case 'rejected':
        return 'border-[#EF4444]';
      default:
        return 'border-[#64748B]';
    }
  };

  const totalPages = Math.ceil(filteredQuotes.length / itemsPerPage);
  const currentQuotes = filteredQuotes.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-5"
        >
          <h1
            className="text-[#1E293B] text-2xl md:text-3xl mb-2"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            내 견적서
          </h1>
          <p className="text-[#64748B] text-sm md:text-base">
            제출한 견적서의 진행 상태를 확인하고 관리하세요.
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-5"
        >
          <div className="bg-white rounded-xl p-4 shadow-lg border border-[#E2E8F0]">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex gap-2 flex-wrap">
                {filterOptions.map((option) => (
                  <motion.button
                    key={option.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveFilter(option.id as any)}
                    className={`
                      px-4 py-2.5 rounded-xl transition-all text-sm
                      ${activeFilter === option.id
                        ? 'bg-[#6366F1] text-white shadow-lg shadow-[#6366F1]/30'
                        : 'bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]'
                      }
                    `}
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {option.label}
                    <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${activeFilter === option.id
                      ? 'bg-white/20'
                      : 'bg-[#E2E8F0]'
                      }`}>
                      {option.count}
                    </span>
                  </motion.button>
                ))}
              </div>

              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                <input
                  type="text"
                  placeholder="고객명, 지역으로 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] text-sm placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 transition-all"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quotes List */}
        <div className="space-y-3">
          {currentQuotes.map((quote, index) => {
            const StatusIcon = getStatusIcon(quote.status);
            return (
              <motion.div
                key={quote.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                whileHover={{ scale: 1.01, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
                className="bg-white rounded-xl shadow-lg border-2 border-[#E2E8F0] overflow-hidden cursor-pointer"
              >
                <div className="flex">
                  {/* 좌측 컬러 바 */}
                  <div
                    className="w-2 flex-shrink-0"
                    style={{ backgroundColor: getStatusColor(quote.status) }}
                  />

                  {/* 메인 콘텐츠 */}
                  <div className="flex-1 p-5">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                      {/* 좌측: 상태 및 고객 정보 */}
                      <div className="flex-shrink-0 lg:w-64">
                        <div className="flex items-center gap-2 mb-2">
                          <span
                            className="px-3 py-1.5 rounded-full text-xs text-white flex items-center gap-1.5"
                            style={{
                              backgroundColor: getStatusColor(quote.status),
                              fontFamily: 'GmarketSans, sans-serif'
                            }}
                          >
                            <StatusIcon className="w-3.5 h-3.5" />
                            {quote.statusLabel}
                          </span>
                        </div>
                        <h3
                          className="text-[#1E293B] text-lg mb-1"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {quote.customer} 고객님
                        </h3>
                        <div className="flex items-center gap-1.5 mb-1">
                          <Layers className="w-3.5 h-3.5 text-[#6366F1]" />
                          <p className="text-[#6366F1] text-xs" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            {quote.floorPlanName}
                          </p>
                        </div>
                        <p className="text-[#64748B] text-xs">
                          제출: {quote.submittedAt}
                        </p>
                      </div>

                      {/* 중앙: 이사 정보 */}
                      <div className="flex-1 border-l border-r border-[#E2E8F0] lg:px-5 py-2">
                        <div className="space-y-3">
                          {(() => {
                            const [origin, destination] = quote.location.split('→').map(s => s.trim());
                            return (
                              <div className="flex items-center gap-3">
                                <div className="flex-1">
                                  <div className="flex items-start gap-2 mb-2">
                                    <MapPin className="w-4 h-4 text-[#6366F1] mt-0.5 flex-shrink-0" />
                                    <div className="flex-1">
                                      <p className="text-[#64748B] text-xs mb-0.5">출발지</p>
                                      <p className="text-[#1E293B] text-sm">{origin}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-start gap-2">
                                    <MapPin className="w-4 h-4 text-[#10B981] mt-0.5 flex-shrink-0" />
                                    <div className="flex-1">
                                      <p className="text-[#64748B] text-xs mb-0.5">도착지</p>
                                      <p className="text-[#1E293B] text-sm">{destination}</p>
                                    </div>
                                  </div>
                                </div>

                                <div className="hidden xl:flex flex-col gap-2 text-[#64748B] text-xs">
                                  <div className="flex items-center gap-1.5 bg-[#F8FAFC] px-2.5 py-1.5 rounded-lg">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span>{quote.moveDate}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 bg-[#F8FAFC] px-2.5 py-1.5 rounded-lg">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>{quote.estimatedTime}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 bg-[#F8FAFC] px-2.5 py-1.5 rounded-lg">
                                    <Users className="w-3.5 h-3.5" />
                                    <span>{quote.workers}명</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      </div>

                      {/* 우측: 금액 및 액션 */}
                      <div className="flex-shrink-0 lg:w-56 flex flex-col items-end justify-center gap-3">
                        <div className="text-right">
                          <p className="text-[#64748B] text-xs mb-1">견적 금액</p>
                          <p
                            className="text-[#6366F1] text-2xl"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            {quote.amount}
                          </p>
                        </div>

                        <div className="flex gap-2 w-full">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedQuote(quote);
                              setIsDetailModalOpen(true);
                            }}
                            className="flex-1 px-4 py-2 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all flex items-center justify-center gap-1.5 text-sm"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            상세
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-2 bg-[#F8FAFC] text-[#6366F1] rounded-xl hover:bg-[#E2E8F0] transition-all"
                          >
                            <Edit className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="p-2 bg-[#F8FAFC] text-[#EF4444] rounded-xl hover:bg-red-50 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredQuotes.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-xl p-16 shadow-lg border border-[#E2E8F0] text-center"
          >
            <FileText className="w-16 h-16 text-[#64748B] mx-auto mb-4" />
            <h3
              className="text-[#1E293B] text-xl mb-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              견적서가 없습니다
            </h3>
            <p className="text-[#64748B]">
              견적 요청에 응답하여 견적서를 제출해보세요.
            </p>
          </motion.div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex justify-center items-center mt-8"
          >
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
          </motion.div>
        )}
      </div>

      {/* Quote Detail Modal */}
      <AnimatePresence>
        {isDetailModalOpen && selectedQuote && (
          <QuoteDetailModal quote={selectedQuote} onClose={() => setIsDetailModalOpen(false)} onOpenFloorPlan={() => setIsFloorPlanModalOpen(true)} />
        )}
      </AnimatePresence>

      {/* Floor Plan Modal */}
      <AnimatePresence>
        {isFloorPlanModalOpen && (
          <FloorPlanModal onClose={() => setIsFloorPlanModalOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}