import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  X,
  Sparkles,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  MapPin,
  Calendar,
  Package,
  Building,
  Truck,
  Wrench,
  DollarSign,
  Send,
  ChevronRight,
  Info
} from 'lucide-react';
import ModalFooter from '../common/ModalFooter';

interface QuoteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSuccess?: () => void;
  request: {
    id: number;
    customer: string;
    location: string;
    moveDate: string;
    moveType: string;
    size: string;
    furniture: number;
    description: string;
    type: 'auction' | 'direct';
    aiDifficulty: 'high' | 'medium' | 'low';
  };
}

export default function QuoteFormModal({ isOpen, onClose, onSubmitSuccess, request }: QuoteFormModalProps) {
  const [estimatedPrice, setEstimatedPrice] = useState('');
  const [serviceDetails, setServiceDetails] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');
  const [workDuration, setWorkDuration] = useState('');

  // 난이도별 AI 분석 데이터
  const getAIAnalysisByDifficulty = (difficulty: 'high' | 'medium' | 'low') => {
    const analysisData = {
      high: {
        difficultyLevel: 'high' as 'high' | 'medium' | 'low',
        difficultyLabel: '상',
        difficultyScore: 85,
        tags: [
          { label: '아파트이사', color: '#6366F1' },
          { label: '대형가구', color: '#EF4444' },
          { label: '계단작업', color: '#F59E0B' },
          { label: '장거리이동', color: '#8B5CF6' },
          { label: '고가품주의', color: '#EC4899' },
          { label: '분해/조립필요', color: '#10B981' },
        ],
        analysis: {
          moveType: {
            type: request.moveType,
            level: `${request.size} 대형`,
            complexity: '높음'
          },
          furnitureInfo: {
            count: request.furniture,
            hasLargeFurniture: true,
            hasFragileItems: true,
            needsDisassembly: true
          },
          buildingInfo: {
            departure: {
              type: '아파트',
              floor: '5층',
              elevator: true,
              parking: '가능',
              ladderTruck: '불필요'
            },
            arrival: {
              type: '아파트',
              floor: '12층',
              elevator: true,
              parking: '협소',
              ladderTruck: '불필요'
            }
          },
          distance: {
            km: 15.2,
            estimatedTime: '40분',
            isLongDistance: false
          },
          specialRequests: [
            '피아노 이동 포함',
            '대형 장롱 분해/조립 필요',
            '고가 가구 특별 포장 요청',
            '이사 날짜 협의 가능'
          ]
        },
        recommendations: [
          '대형 가구 전문 인력 2명 이상 배치 권장',
          '피아노 전용 포장재 및 운반 장비 필요',
          '이사 소요 시간 6-8시간 예상',
          '추가 포장 자재 준비 필요'
        ]
      },
      medium: {
        difficultyLevel: 'medium' as 'high' | 'medium' | 'low',
        difficultyLabel: '중',
        difficultyScore: 55,
        tags: [
          { label: '오피스텔이사', color: '#6366F1' },
          { label: '투룸이사', color: '#3B82F6' },
          { label: '중형가구', color: '#F59E0B' },
          { label: '가전포함', color: '#8B5CF6' },
        ],
        analysis: {
          moveType: {
            type: request.moveType,
            level: `${request.size} 중형`,
            complexity: '보통'
          },
          furnitureInfo: {
            count: request.furniture,
            hasLargeFurniture: false,
            hasFragileItems: false,
            needsDisassembly: true
          },
          buildingInfo: {
            departure: {
              type: '오피스텔',
              floor: '7층',
              elevator: true,
              parking: '가능',
              ladderTruck: '불필요'
            },
            arrival: {
              type: '오피스텔',
              floor: '3층',
              elevator: true,
              parking: '가능',
              ladderTruck: '불필요'
            }
          },
          distance: {
            km: 8.5,
            estimatedTime: '25분',
            isLongDistance: false
          },
          specialRequests: [
            '냉장고, 세탁기 등 가전제품 포함',
            '침대 분해/조립 필요',
            '포장재 일부 제공 희망'
          ]
        },
        recommendations: [
          '숙련된 작업자 2명 배치 권장',
          '가전제품 운반 시 주의 필요',
          '이사 소요 시간 4-5시간 예상',
          '기본 포장 자재 준비'
        ]
      },
      low: {
        difficultyLevel: 'low' as 'high' | 'medium' | 'low',
        difficultyLabel: '하',
        difficultyScore: 30,
        tags: [
          { label: '원룸이사', color: '#6366F1' },
          { label: '소형이사', color: '#10B981' },
          { label: '짐적음', color: '#3B82F6' },
        ],
        analysis: {
          moveType: {
            type: request.moveType,
            level: `${request.size} 소형`,
            complexity: '낮음'
          },
          furnitureInfo: {
            count: request.furniture,
            hasLargeFurniture: false,
            hasFragileItems: false,
            needsDisassembly: false
          },
          buildingInfo: {
            departure: {
              type: '원룸',
              floor: '2층',
              elevator: false,
              parking: '가능',
              ladderTruck: '불필요'
            },
            arrival: {
              type: '원룸',
              floor: '4층',
              elevator: true,
              parking: '가능',
              ladderTruck: '불필요'
            }
          },
          distance: {
            km: 5.3,
            estimatedTime: '15분',
            isLongDistance: false
          },
          specialRequests: [
            '짐이 적은 편',
            '간단한 가구만 포함',
            '빠른 이사 희망'
          ]
        },
        recommendations: [
          '기본 작업 인력 2명으로 충분',
          '표준 포장재로 진행 가능',
          '이사 소요 시간 2-3시간 예상',
          '특별한 장비 불필요'
        ]
      }
    };

    return analysisData[difficulty];
  };

  const aiAnalysis = getAIAnalysisByDifficulty(request.aiDifficulty);

  const getDifficultyConfig = (level: 'high' | 'medium' | 'low') => {
    switch (level) {
      case 'high':
        return {
          color: '#EF4444',
          bgColor: 'from-red-500/10 to-red-500/5',
          borderColor: 'border-red-500/30',
          icon: AlertTriangle,
          label: '상',
          description: '고난이도 이사 - 전문 인력 및 장비 필수'
        };
      case 'medium':
        return {
          color: '#F59E0B',
          bgColor: 'from-amber-500/10 to-amber-500/5',
          borderColor: 'border-amber-500/30',
          icon: AlertCircle,
          label: '중',
          description: '중간 난이도 - 숙련된 작업자 필요'
        };
      case 'low':
        return {
          color: '#10B981',
          bgColor: 'from-emerald-500/10 to-emerald-500/5',
          borderColor: 'border-emerald-500/30',
          icon: CheckCircle,
          label: '하',
          description: '일반 난이도 - 표준 작업 진행 가능'
        };
    }
  };

  const difficultyConfig = getDifficultyConfig(aiAnalysis.difficultyLevel);
  const DifficultyIcon = difficultyConfig.icon;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('견적서 제출:', {
      requestId: request.id,
      estimatedPrice,
      serviceDetails,
      specialNotes,
      workDuration
    });
    toast.success('견적서가 성공적으로 제출되었습니다.');
    if (onSubmitSuccess) onSubmitSuccess();
    onClose();
  };

  // 난이도에 따른 추천 차량
  const getRecommendedVehicle = (difficulty: 'high' | 'medium' | 'low') => {
    switch (difficulty) {
      case 'high':
        return '5톤 트럭';
      case 'medium':
        return '2.5톤 트럭';
      case 'low':
        return '1톤 트럭';
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 md:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3 }}
          className="relative w-full max-w-6xl max-h-[95vh] md:max-h-[90vh] bg-white rounded-xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 bg-white border-b border-[#E2E8F0] px-4 md:px-8 py-4 md:py-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 
                  className="text-[#1E293B] text-lg md:text-2xl mb-1"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  견적서 작성
                </h2>
                <p className="text-[#64748B] text-sm md:text-base">
                  {request.customer} 고객님의 이사 건
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
              >
                <X className="w-5 h-5 md:w-6 md:h-6 text-[#64748B]" />
              </motion.button>
            </div>
          </div>

          {/* Content */}
          <div className="overflow-y-auto max-h-[calc(95vh-240px)] md:max-h-[calc(90vh-240px)] px-4 md:px-8 py-4 md:py-6 pb-8">
            {/* AI 난이도 분석 섹션 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-6 md:mb-8"
            >
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-[#6366F1]" />
                <h3 
                  className="text-[#1E293B] text-base md:text-xl"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  AI 이사 난이도 분석
                </h3>
                <span className="text-xs text-[#64748B] bg-[#F8FAFC] px-2 py-1 rounded-full">
                  Powered by Gemini
                </span>
              </div>

              {/* 난이도 레벨 카드 */}
              <div className={`bg-gradient-to-br ${difficultyConfig.bgColor} rounded-xl p-4 md:p-6 border-2 ${difficultyConfig.borderColor} mb-4 md:mb-6`}>
                <div className="flex flex-col gap-4">
                  <div className="flex items-start gap-3 md:gap-4">
                    <div 
                      className="p-3 md:p-4 rounded-xl flex-shrink-0"
                      style={{ backgroundColor: difficultyConfig.color }}
                    >
                      <DifficultyIcon className="w-6 h-6 md:w-8 md:h-8 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                        <span 
                          className="text-xl md:text-2xl"
                          style={{ 
                            fontFamily: 'GmarketSans, sans-serif',
                            color: difficultyConfig.color
                          }}
                        >
                          난이도: {difficultyConfig.label}
                        </span>
                        <div className="flex items-center gap-1">
                          <div className="w-24 sm:w-32 h-2 bg-white/50 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${aiAnalysis.difficultyScore}%` }}
                              transition={{ duration: 0.8, delay: 0.3 }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: difficultyConfig.color }}
                            />
                          </div>
                          <span 
                            className="text-sm"
                            style={{ 
                              fontFamily: 'GmarketSans, sans-serif',
                              color: difficultyConfig.color
                            }}
                          >
                            {aiAnalysis.difficultyScore}
                          </span>
                        </div>
                      </div>
                      <p className="text-[#64748B] text-sm md:text-base mb-3 md:mb-4">
                        {difficultyConfig.description}
                      </p>

                      {/* 태그들 */}
                      <div className="flex flex-wrap gap-2">
                        {aiAnalysis.tags.map((tag, index) => (
                          <motion.span
                            key={index}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 + index * 0.05 }}
                            className="px-2.5 md:px-3 py-1 md:py-1.5 rounded-full text-xs md:text-sm text-white"
                            style={{ 
                              backgroundColor: tag.color,
                              fontFamily: 'GmarketSans, sans-serif'
                            }}
                          >
                            {tag.label}
                          </motion.span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 상세 분석 그리드 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mb-4 md:mb-6">
                {/* 이사 유형 정보 */}
                <div className="bg-[#F8FAFC] rounded-xl p-4 md:p-5 border border-[#E2E8F0]">
                  <div className="flex items-center gap-2 mb-3">
                    <Package className="w-4 h-4 md:w-5 md:h-5 text-[#6366F1]" />
                    <h4 
                      className="text-[#1E293B] text-sm md:text-base"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      이사 유형
                    </h4>
                  </div>
                  <div className="space-y-2 text-xs md:text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">유형</span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {aiAnalysis.analysis.moveType.type}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">규모</span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {aiAnalysis.analysis.moveType.level}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">복잡도</span>
                      <span 
                        className="text-[#EF4444]"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        {aiAnalysis.analysis.moveType.complexity}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 가구 정보 */}
                <div className="bg-[#F8FAFC] rounded-xl p-4 md:p-5 border border-[#E2E8F0]">
                  <div className="flex items-center gap-2 mb-3">
                    <Wrench className="w-4 h-4 md:w-5 md:h-5 text-[#6366F1]" />
                    <h4 
                      className="text-[#1E293B] text-sm md:text-base"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      가구 정보
                    </h4>
                  </div>
                  <div className="space-y-2 text-xs md:text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">총 가구 수</span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {aiAnalysis.analysis.furnitureInfo.count}개
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">대형 가구</span>
                      <span 
                        className={aiAnalysis.analysis.furnitureInfo.hasLargeFurniture ? 'text-[#EF4444]' : 'text-[#10B981]'}
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        {aiAnalysis.analysis.furnitureInfo.hasLargeFurniture ? '있음' : '없음'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">고가/파손주의품</span>
                      <span 
                        className={aiAnalysis.analysis.furnitureInfo.hasFragileItems ? 'text-[#EF4444]' : 'text-[#10B981]'}
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        {aiAnalysis.analysis.furnitureInfo.hasFragileItems ? '있음' : '없음'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">분해/조립</span>
                      <span 
                        className={aiAnalysis.analysis.furnitureInfo.needsDisassembly ? 'text-[#F59E0B]' : 'text-[#10B981]'}
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        {aiAnalysis.analysis.furnitureInfo.needsDisassembly ? '필요' : '불필요'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 출발지 건물 정보 */}
                <div className="bg-[#F8FAFC] rounded-xl p-4 md:p-5 border border-[#E2E8F0]">
                  <div className="flex items-center gap-2 mb-3">
                    <Building className="w-4 h-4 md:w-5 md:h-5 text-[#6366F1]" />
                    <h4 
                      className="text-[#1E293B] text-sm md:text-base"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      출발지 건물
                    </h4>
                  </div>
                  <div className="space-y-2 text-xs md:text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">건물 유형</span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {aiAnalysis.analysis.buildingInfo.departure.type}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">층수</span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {aiAnalysis.analysis.buildingInfo.departure.floor}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">엘리베이터</span>
                      <span 
                        className={aiAnalysis.analysis.buildingInfo.departure.elevator ? 'text-[#10B981]' : 'text-[#EF4444]'}
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        {aiAnalysis.analysis.buildingInfo.departure.elevator ? '있음' : '없음'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">주차</span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {aiAnalysis.analysis.buildingInfo.departure.parking}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 도착지 건물 정보 */}
                <div className="bg-[#F8FAFC] rounded-xl p-4 md:p-5 border border-[#E2E8F0]">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="w-4 h-4 md:w-5 md:h-5 text-[#6366F1]" />
                    <h4 
                      className="text-[#1E293B] text-sm md:text-base"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      도착지 건물
                    </h4>
                  </div>
                  <div className="space-y-2 text-xs md:text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">건물 유형</span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {aiAnalysis.analysis.buildingInfo.arrival.type}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">층수</span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {aiAnalysis.analysis.buildingInfo.arrival.floor}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">엘리베이터</span>
                      <span 
                        className={aiAnalysis.analysis.buildingInfo.arrival.elevator ? 'text-[#10B981]' : 'text-[#EF4444]'}
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        {aiAnalysis.analysis.buildingInfo.arrival.elevator ? '있음' : '없음'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">주차</span>
                      <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {aiAnalysis.analysis.buildingInfo.arrival.parking}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 이동 거리 및 차량 정보 */}
              <div className="bg-gradient-to-br from-[#6366F1]/10 to-[#6366F1]/5 rounded-xl p-4 md:p-5 border border-[#6366F1]/20 mb-4 md:mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <Truck className="w-4 h-4 md:w-5 md:h-5 text-[#6366F1]" />
                  <h4 
                    className="text-[#1E293B] text-sm md:text-base"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    이동 거리 및 차량 정보
                  </h4>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 text-xs md:text-sm">
                  <div>
                    <span className="text-[#64748B] block mb-1">거리</span>
                    <span 
                      className="text-[#1E293B] text-base md:text-lg"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {aiAnalysis.analysis.distance.km}km
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block mb-1">예상 시간</span>
                    <span 
                      className="text-[#1E293B] text-base md:text-lg"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {aiAnalysis.analysis.distance.estimatedTime}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block mb-1">장거리 여부</span>
                    <span 
                      className={`text-base md:text-lg ${aiAnalysis.analysis.distance.isLongDistance ? 'text-[#EF4444]' : 'text-[#10B981]'}`}
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {aiAnalysis.analysis.distance.isLongDistance ? '장거리' : '일반'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block mb-1">예상 차량</span>
                    <span 
                      className="text-[#6366F1] text-base md:text-lg"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {getRecommendedVehicle(request.aiDifficulty)}
                    </span>
                  </div>
                </div>
              </div>

              {/* 고객 특별 요청사항 & AI 추천사항 - 한 줄 배치 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mb-4 md:mb-6">
                {/* 고객 특별 요청사항 */}
                <div className="bg-amber-50 rounded-xl p-4 md:p-5 border border-amber-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Info className="w-4 h-4 md:w-5 md:h-5 text-amber-600" />
                    <h4 
                      className="text-[#1E293B] text-sm md:text-base"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      고객 특별 요청사항
                    </h4>
                  </div>
                  <ul className="space-y-2">
                    {aiAnalysis.analysis.specialRequests.map((request, index) => (
                      <li key={index} className="flex items-start gap-2 text-xs md:text-sm text-[#64748B]">
                        <ChevronRight className="w-3 h-3 md:w-4 md:h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                        <span>{request}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* AI 추천사항 */}
                <div className="bg-[#6366F1]/5 rounded-xl p-4 md:p-5 border border-[#6366F1]/20">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-[#6366F1]" />
                    <h4 
                      className="text-[#1E293B] text-sm md:text-base"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      AI 추천사항
                    </h4>
                  </div>
                  <ul className="space-y-2">
                    {aiAnalysis.recommendations.map((recommendation, index) => (
                      <li key={index} className="flex items-start gap-2 text-xs md:text-sm text-[#64748B]">
                        <ChevronRight className="w-3 h-3 md:w-4 md:h-4 text-[#6366F1] mt-0.5 flex-shrink-0" />
                        <span>{recommendation}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>

            {/* 견적서 작성 폼 */}
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              onSubmit={handleSubmit}
              className="space-y-4 md:space-y-6"
            >
              <div>
                <h3 
                  className="text-[#1E293B] text-base md:text-xl mb-4"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  견적 내용 작성
                </h3>
              </div>

              {/* 견적 금액 & 예상 작업 시간 - 한 줄 배치 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                {/* 견적 금액 */}
                <div>
                  <label className="block text-[#1E293B] text-sm md:text-base mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    견적 금액 <span className="text-[#EF4444]">*</span>
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-[#64748B]" />
                    <input
                      type="text"
                      value={estimatedPrice}
                      onChange={(e) => setEstimatedPrice(e.target.value)}
                      placeholder="예: 1,500,000"
                      className="w-full pl-10 md:pl-12 pr-12 md:pr-16 py-3 md:py-4 bg-[#F8FAFC] border-2 border-[#E2E8F0] rounded-xl text-[#1E293B] text-sm md:text-base placeholder:text-[#64748B] focus:outline-none focus:border-[#6366F1] transition-all"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      required
                    />
                    <span className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 text-[#64748B] text-sm md:text-base">원</span>
                  </div>
                </div>

                {/* 작업 소요 시간 */}
                <div>
                  <label className="block text-[#1E293B] text-sm md:text-base mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    예상 작업 시간 <span className="text-[#EF4444]">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-[#64748B]" />
                    <input
                      type="text"
                      value={workDuration}
                      onChange={(e) => setWorkDuration(e.target.value)}
                      placeholder="예: 6-8시간"
                      className="w-full pl-10 md:pl-12 pr-4 py-3 md:py-4 bg-[#F8FAFC] border-2 border-[#E2E8F0] rounded-xl text-[#1E293B] text-sm md:text-base placeholder:text-[#64748B] focus:outline-none focus:border-[#6366F1] transition-all"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* 서비스 상세 내용 & 특이사항(선택) - 한 줄 배치 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                {/* 서비스 상세 내용 */}
                <div>
                  <label className="block text-[#1E293B] text-sm md:text-base mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    서비스 상세 내용 <span className="text-[#EF4444]">*</span>
                  </label>
                  <textarea
                    value={serviceDetails}
                    onChange={(e) => setServiceDetails(e.target.value)}
                    placeholder="포함된 서비스 내용을 상세히 작성해��세요.&#10;예: 포장, 운반, 배치, 정리, 포장재 제공 등"
                    rows={5}
                    className="w-full px-3 md:px-4 py-3 md:py-4 bg-[#F8FAFC] border-2 border-[#E2E8F0] rounded-xl text-[#1E293B] text-sm md:text-base placeholder:text-[#64748B] focus:outline-none focus:border-[#6366F1] transition-all resize-none"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    required
                  />
                </div>

                {/* 특이사항 */}
                <div>
                  <label className="block text-[#1E293B] text-sm md:text-base mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    특이사항 (선택)
                  </label>
                  <textarea
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    placeholder="추가 비용이 발생할 수 있는 경우, 주의사항 등을 작성해주세요."
                    rows={5}
                    className="w-full px-3 md:px-4 py-3 md:py-4 bg-[#F8FAFC] border-2 border-[#E2E8F0] rounded-xl text-[#1E293B] text-sm md:text-base placeholder:text-[#64748B] focus:outline-none focus:border-[#6366F1] transition-all resize-none"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  />
                </div>
              </div>
            </motion.form>
          </div>

          {/* Footer - Sticky */}
          <ModalFooter>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="px-6 py-3 bg-[#F8FAFC] text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:bg-white transition-all"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              취소
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              className="px-6 py-3 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all flex items-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <Send className="w-4 h-4 md:w-5 md:h-5" />
              <span>견적서 제출</span>
            </motion.button>
          </ModalFooter>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}