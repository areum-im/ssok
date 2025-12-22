"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  MapPin,
  Calendar,
  DollarSign as DollarSignIcon,
  Clock,
  CheckCircle as CheckCircleIcon,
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
import MoveCompletionModal from './MoveCompletionModal';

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
                  • 이사 당일 효율적인 동선 계획에 활용할 수 있습니다<br />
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
    { label: '기본 운송비', amount: '견적가 포함' },
    { label: '인력 및 자재비', amount: '견적가 포함' },
  ];

  // AI 데이터 기반 난이도 계산 (간이 로직)
  const volumeScore = Math.min(10, Math.ceil((quote.totalVolume || 0) / 3));
  const distanceScore = Math.min(10, Math.ceil((quote.distanceKm || 0) / 10));

  let accessScore = 3;
  if (!quote.fromBuildingInfo?.isElevatorAvailable) accessScore += 3;
  if (!quote.toBuildingInfo?.isElevatorAvailable) accessScore += 3;

  const calculatedDifficulty = Math.min(10, Math.max(1, Math.round((volumeScore + distanceScore + accessScore) / 3)));
  const difficultyConfig = getDifficultyConfig(calculatedDifficulty);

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
            <p className="text-[#1E293B] whitespace-pre-wrap">
              {quote.additionalRequests || '특별한 요청사항이 없습니다.'}
            </p>
          </div>

          {/* Moving Info */}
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
                </div>
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#10B981]" />
                    <div>
                      <p className="text-[#64748B] text-xs">층수</p>
                      <p className="text-[#10B981] text-sm">{quote.fromBuildingInfo?.floor ? `${quote.fromBuildingInfo.floor}층` : '정보 없음'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#10B981]" />
                    <div>
                      <p className="text-[#64748B] text-xs">엘리베이터</p>
                      <p className={quote.fromBuildingInfo?.isElevatorAvailable ? "text-[#10B981] text-sm" : "text-[#EF4444] text-sm"}>
                        {quote.fromBuildingInfo?.isElevatorAvailable ? '있음' : '없음'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <CarFront className="w-4 h-4 text-[#10B981]" />
                    <div>
                      <p className="text-[#64748B] text-xs">주차</p>
                      <p className={quote.fromBuildingInfo?.isParkingAvailable ? "text-[#10B981] text-sm" : "text-[#EF4444] text-sm"}>
                        {quote.fromBuildingInfo?.isParkingAvailable ? '가능' : '불가'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#EF4444]" />
                    <div>
                      <p className="text-[#64748B] text-xs">사다리차</p>
                      <p className={quote.fromBuildingInfo?.requiredStairsWork ? "text-[#EF4444] text-sm" : "text-[#10B981] text-sm"}>
                        {quote.fromBuildingInfo?.requiredStairsWork ? '필요' : '불필요'}
                      </p>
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
                </div>
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#10B981]" />
                    <div>
                      <p className="text-[#64748B] text-xs">층수</p>
                      <p className="text-[#10B981] text-sm">{quote.toBuildingInfo?.floor ? `${quote.toBuildingInfo.floor}층` : '정보 없음'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#10B981]" />
                    <div>
                      <p className="text-[#64748B] text-xs">엘리베이터</p>
                      <p className={quote.toBuildingInfo?.isElevatorAvailable ? "text-[#10B981] text-sm" : "text-[#EF4444] text-sm"}>
                        {quote.toBuildingInfo?.isElevatorAvailable ? '있음' : '없음'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <CarFront className="w-4 h-4 text-[#10B981]" />
                    <div>
                      <p className="text-[#64748B] text-xs">주차</p>
                      <p className={quote.toBuildingInfo?.isParkingAvailable ? "text-[#10B981] text-sm" : "text-[#EF4444] text-sm"}>
                        {quote.toBuildingInfo?.isParkingAvailable ? '가능' : '불가'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#EF4444]" />
                    <div>
                      <p className="text-[#64748B] text-xs">사다리차</p>
                      <p className={quote.toBuildingInfo?.requiredStairsWork ? "text-[#EF4444] text-sm" : "text-[#10B981] text-sm"}>
                        {quote.toBuildingInfo?.requiredStairsWork ? '필요' : '불필요'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Schedule */}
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

          {/* AI Analysis Data */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-[#6366F1]/30 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[#1E293B] text-lg flex items-center gap-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                <Package className="w-5 h-5 text-[#6366F1]" />
                이사 물량 및 이동 상세
              </h3>
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white/80 rounded-lg">
                <Layers className="w-4 h-4 text-[#6366F1]" />
                <span className="text-xs text-[#6366F1]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>AI 분석 데이터</span>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] text-center">
                <p className="text-[#64748B] text-xs mb-1">총 부피</p>
                <p className="text-[#6366F1] text-xl font-bold" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  {quote.totalVolume ? `${quote.totalVolume.toFixed(1)} CBM` : '정보 없음'}
                </p>
                <p className="text-xs text-[#94A3B8] mt-1">약 {Math.ceil((quote.totalVolume || 0) / 5)}톤 분량</p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] text-center">
                <p className="text-[#64748B] text-xs mb-1">예상 트럭</p>
                <p className="text-[#1E293B] text-lg font-bold" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  {quote.estimatedTrucks || '분석 중'}
                </p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] text-center">
                <p className="text-[#64748B] text-xs mb-1">이동 거리</p>
                <p className="text-[#1E293B] text-lg font-bold" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  {quote.distanceKm ? `${quote.distanceKm} km` : '정보 없음'}
                </p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-[#E2E8F0] text-center cursor-pointer hover:bg-[#F1F5F9] transition-colors" onClick={onOpenFloorPlan}>
                <p className="text-[#64748B] text-xs mb-1">평면도</p>
                <div className="text-[#6366F1] flex justify-center items-center gap-1">
                  <ImageIcon className="w-5 h-5" />
                  <span className="text-sm font-bold" style={{ fontFamily: 'GmarketSans, sans-serif' }}>보기</span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Difficulty Analysis */}
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 border-2 border-purple-200 rounded-xl p-5">
            <h3 className="text-[#1E293B] text-lg mb-4 flex items-center gap-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              <Flame className="w-5 h-5 text-purple-600" />
              AI 이사 난이도 분석
            </h3>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[#64748B] text-sm">종합 난이도</span>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-sm" style={{ backgroundColor: difficultyConfig.bg, color: difficultyConfig.color, fontFamily: 'GmarketSans, sans-serif' }}>
                    {difficultyConfig.label}
                  </span>
                  <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{calculatedDifficulty}/10</span>
                </div>
              </div>
              <div className="w-full h-3 bg-white rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${calculatedDifficulty * 10}%` }} transition={{ duration: 1, delay: 0.3 }} className="h-full rounded-full" style={{ backgroundColor: difficultyConfig.color }} />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <div className="bg-white/80 rounded-lg p-3">
                <p className="text-[#64748B] text-xs mb-1">물량 복잡도</p>
                <p className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  {volumeScore >= 7 ? '높음' : volumeScore >= 4 ? '보통' : '낮음'} ({volumeScore}/10)
                </p>
                <p className="text-[#64748B] text-xs mt-1">총 부피 대비 가구 밀집도 분석</p>
              </div>
              <div className="bg-white/80 rounded-lg p-3">
                <p className="text-[#64748B] text-xs mb-1">접근성</p>
                <p className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  {accessScore <= 4 ? '좋음' : accessScore <= 7 ? '보통' : '나쁨'} ({11 - accessScore}/10)
                </p>
                <p className="text-[#64748B] text-xs mt-1">
                  {(!quote.fromBuildingInfo?.isElevatorAvailable || !quote.toBuildingInfo?.isElevatorAvailable)
                    ? '엘리베이터 없음 포함'
                    : '출/도착지 엘리베이터 보유'}
                </p>
              </div>
              <div className="bg-white/80 rounded-lg p-3">
                <p className="text-[#64748B] text-xs mb-1">거리 요인</p>
                <p className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  {distanceScore >= 7 ? '장거리' : distanceScore >= 4 ? '중거리' : '단거리'} ({distanceScore}/10)
                </p>
                <p className="text-[#64748B] text-xs mt-1">
                  이동 거리 약 {quote.distanceKm || 0}km
                </p>
              </div>
            </div>
          </div>

          {/* Vendor Message */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-5">
            <h3 className="text-[#1E293B] text-lg mb-3 flex items-center gap-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              <MessageCircle className="w-5 h-5 text-blue-600" />
              고객에게 전달한 메시지
            </h3>
            <div className="bg-white rounded-lg p-4">
              <p className="text-[#1E293B] leading-relaxed">
                {quote.vendorMessage ? (
                  quote.vendorMessage.split('\n').map((line: string, i: number) => (
                    <span key={i}>{line}<br /></span>
                  ))
                ) : (
                  <span className="text-gray-400">전달된 메시지가 없습니다.</span>
                )}
              </p>
            </div>
          </div>

          {/* Services & Price */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white border-2 border-[#E2E8F0] rounded-xl p-5">
              <h3 className="text-[#1E293B] text-lg mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>제공 서비스</h3>
              <div className="space-y-2">
                {services.map((service, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-[#F8FAFC] rounded-lg">
                    {service.included ? <CheckCircleIcon className="w-5 h-5 text-[#10B981]" /> : <XCircle className="w-5 h-5 text-[#E2E8F0]" />}
                    <span className={service.included ? 'text-[#1E293B]' : 'text-[#64748B]'}>{service.name}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-gradient-to-br from-[#6366F1]/5 to-[#6366F1]/10 rounded-xl p-5 border-2 border-[#6366F1]/20">
              <h3 className="text-[#1E293B] text-lg mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>견적 금액 상세</h3>

              {/* 선입금 결제 완료 표시 (SELECTED, DEPOSIT_PAID, MOVE_COMPLETED, BALANCE_PAID, COMPLETED 상태) */}
              {(() => {
                const upperStatus = quote.status?.toUpperCase();
                const isDepositPaid = upperStatus === 'SELECTED' || upperStatus === 'DEPOSIT_PAID' || upperStatus === 'MOVE_COMPLETED' || upperStatus === 'BALANCE_PAID' || upperStatus === 'COMPLETED';

                // quote.amount에서 숫자 추출 (₩100,000 -> 100000)
                const numericAmount = parseInt(quote.amount.replace(/[^\d]/g, ''), 10) || 0;
                const depositAmount = Math.floor(numericAmount * 0.1);
                const balanceAmount = numericAmount - depositAmount;

                return isDepositPaid ? (
                  <div className="mb-4 bg-green-50 border-2 border-green-300 rounded-xl p-4 space-y-3">
                    {/* 선입금 결제 완료 헤더 */}
                    <div className="flex items-center gap-2 pb-2 border-b border-green-200">
                      <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                        <CheckCircleIcon className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-green-800 font-bold text-base" style={{ fontFamily: 'GmarketSans, sans-serif' }}>선입금 결제 완료</span>
                    </div>

                    {/* 선입금 금액 */}
                    <div className="flex items-center justify-between">
                      <span className="text-green-700 font-medium">선입금 (10%)</span>
                      <span className="text-green-700 font-bold text-lg" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        ₩{depositAmount.toLocaleString()}
                      </span>
                    </div>

                    {/* 잔금 금액 */}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#64748B]">잔금 (90%)</span>
                      <span className="font-medium" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        ₩{balanceAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ) : null;
              })()}

              <div className="space-y-3 mb-4">
                {breakdown.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-[#64748B]">{item.label}</span>
                    <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{item.amount}</span>
                  </div>
                ))}
              </div>
              <div className="border-t-2 border-[#6366F1]/20 pt-4 mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-[#1E293B] text-lg" style={{ fontFamily: 'GmarketSans, sans-serif' }}>총 견적 금액</span>
                  <span className="text-[#6366F1] text-3xl" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{quote.amount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-[#E2E8F0] p-6 z-10 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
          <div className="flex justify-end gap-3">
            <motion.button onClick={onClose} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="px-6 py-2 bg-[#F8FAFC] text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:bg-white transition-all" style={{ fontFamily: 'GmarketSans, sans-serif' }}>닫기</motion.button>

            {/* 이사 완료 버튼 (SELECTED 또는 DEPOSIT_PAID 상태) */}
            {(() => {
              const upperStatus = quote.status?.toUpperCase();
              return (upperStatus === 'SELECTED' || upperStatus === 'DEPOSIT_PAID') && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    // 이사 완료 모달 열기
                    const event = new CustomEvent('openMoveCompletionModal', { detail: quote });
                    window.dispatchEvent(event);
                  }}
                  className="px-6 py-2 bg-[#10B981] text-white rounded-xl shadow-lg hover:bg-[#059669] transition-all flex items-center gap-2"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  <CheckCircleIcon className="w-4 h-4" />
                  이사 완료 처리
                </motion.button>
              );
            })()}

            {quote.status === 'pending' && (
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="px-6 py-2 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all" style={{ fontFamily: 'GmarketSans, sans-serif' }}>견적서 수정하기</motion.button>
            )}
            {quote.status === 'accepted' && (
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="px-6 py-2 bg-[#10B981] text-white rounded-xl shadow-lg hover:bg-[#059669] transition-all flex items-center gap-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}><Phone className="w-4 h-4" />고객과 연락하기</motion.button>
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
  // 추가된 필드들
  requestMethod: string;
  vendorMessage: string;
  additionalRequests: string;
  totalVolume: number; // m³
  estimatedTrucks: string;
  distanceKm: number;
  fromBuildingInfo: any; // 필요 시 상세 타입 정의 (현재는 any로 유연하게)
  toBuildingInfo: any;
}

interface PartnerQuotesProps {
  quotes: UIQuote[];
  onQuotesRefresh?: () => void;
}

export default function PartnerQuotes({ quotes, onQuotesRefresh }: PartnerQuotesProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected' | 'completed'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuote, setSelectedQuote] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFloorPlanModalOpen, setIsFloorPlanModalOpen] = useState(false);
  const [isMoveCompletionModalOpen, setIsMoveCompletionModalOpen] = useState(false); // 이사 완료 모달 상태
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  // 이사 완료 모달 열기 이벤트 리스너
  React.useEffect(() => {
    const handleOpenModal = (event: any) => {
      setIsMoveCompletionModalOpen(true);
    };

    window.addEventListener('openMoveCompletionModal', handleOpenModal);
    return () => {
      window.removeEventListener('openMoveCompletionModal', handleOpenModal);
    };
  }, []);

  const filterOptions = [
    { id: 'all', label: '전체', count: quotes.length },
    {
      id: 'pending',
      label: '대기중',
      count: quotes.filter(q => {
        const status = q.status?.toUpperCase();
        return status === 'PENDING' || status === 'REQUESTED';
      }).length
    },
    {
      id: 'accepted',
      label: '수락됨',
      count: quotes.filter(q => {
        const status = q.status?.toUpperCase();
        return status === 'ACCEPTED' || status === 'SELECTED' || status === 'DEPOSIT_PAID';
      }).length
    },
    {
      id: 'rejected',
      label: '거절됨',
      count: quotes.filter(q => {
        const status = q.status?.toUpperCase();
        return status === 'REJECTED' || status === 'CANCELED';
      }).length
    },
    {
      id: 'completed',
      label: '완료됨',
      count: quotes.filter(q => {
        const status = q.status?.toUpperCase();
        return status === 'COMPLETED' || status === 'MOVE_COMPLETED' || status === 'BALANCE_PAID';
      }).length
    },
  ];

  const filteredQuotes = quotes.filter(quote => {
    // 필터 적용 (기존 PartnerSentQuotes.tsx 로직 적용)
    if (activeFilter !== 'all') {
      const status = quote.status?.toUpperCase();
      if (activeFilter === 'pending') {
        if (!(status === 'PENDING' || status === 'REQUESTED')) {
          return false;
        }
      } else if (activeFilter === 'accepted') {
        if (!(status === 'ACCEPTED' || status === 'SELECTED' || status === 'DEPOSIT_PAID')) {
          return false;
        }
      } else if (activeFilter === 'rejected') {
        if (!(status === 'REJECTED' || status === 'CANCELED')) {
          return false;
        }
      } else if (activeFilter === 'completed') {
        if (!(status === 'COMPLETED' || status === 'MOVE_COMPLETED' || status === 'BALANCE_PAID')) {
          return false;
        }
      }
    }

    // 검색어 적용
    if (searchQuery && !quote.location.toLowerCase().includes(searchQuery.toLowerCase()) && !quote.customer.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    return true;
  });

  const getStatusColor = (status: string) => {
    const upperStatus = status?.toUpperCase();
    if (upperStatus === 'PENDING' || upperStatus === 'REQUESTED') {
      return '#F59E0B'; // 대기중 - 주황색
    } else if (upperStatus === 'ACCEPTED' || upperStatus === 'SELECTED') {
      return '#10B981'; // 수락됨 - 초록색
    } else if (upperStatus === 'REJECTED' || upperStatus === 'CANCELED') {
      return '#EF4444'; // 거절됨 - 빨간색
    } else if (upperStatus === 'COMPLETED' || upperStatus === 'MOVE_COMPLETED' || upperStatus === 'BALANCE_PAID') {
      return '#6366F1'; // 완료됨 - 파란색
    }
    return '#64748B'; // 기본 - 회색
  };

  const getStatusIcon = (status: string) => {
    const upperStatus = status?.toUpperCase();
    if (upperStatus === 'ACCEPTED' || upperStatus === 'SELECTED') {
      return CheckCircleIcon; // 수락됨
    } else if (upperStatus === 'REJECTED' || upperStatus === 'CANCELED') {
      return XCircle; // 거절됨
    } else if (upperStatus === 'COMPLETED') {
      return CheckCircleIcon; // 완료됨
    }
    return Clock; // 대기중 (PENDING, REQUESTED)
  };

  const getStatusBorderColor = (status: string) => {
    const upperStatus = status?.toUpperCase();
    if (upperStatus === 'PENDING' || upperStatus === 'REQUESTED') {
      return 'border-[#F59E0B]'; // 대기중
    } else if (upperStatus === 'ACCEPTED' || upperStatus === 'SELECTED') {
      return 'border-[#10B981]'; // 수락됨
    } else if (upperStatus === 'REJECTED' || upperStatus === 'CANCELED') {
      return 'border-[#EF4444]'; // 거절됨
    } else if (upperStatus === 'COMPLETED') {
      return 'border-[#6366F1]'; // 완료됨
    }
    return 'border-[#64748B]'; // 기본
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
                          {/* 요청 방식 뱃지 */}
                          {quote.requestMethod === 'DIRECT' ? (
                            <span className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-medium border border-emerald-200">
                              지정요청
                            </span>
                          ) : (
                            <span className="px-2 py-1 rounded-lg bg-indigo-100 text-indigo-700 text-xs font-medium border border-indigo-200">
                              역경매
                            </span>
                          )}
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

      {/* Move Completion Modal */}
      <AnimatePresence>
        {isMoveCompletionModalOpen && selectedQuote && (
          <MoveCompletionModal
            quote={selectedQuote}
            onClose={() => setIsMoveCompletionModalOpen(false)}
            onComplete={() => {
              if (onQuotesRefresh) {
                onQuotesRefresh();
              }
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
