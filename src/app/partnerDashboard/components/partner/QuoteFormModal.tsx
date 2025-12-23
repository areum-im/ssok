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

import { PartnerEstimateDisplayData } from '@/types';

interface QuoteFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSuccess?: () => void;
  request: PartnerEstimateDisplayData;
}

export default function QuoteFormModal({ isOpen, onClose, onSubmitSuccess, request }: QuoteFormModalProps) {
  const [estimatedPrice, setEstimatedPrice] = useState('');
  const [serviceDetails, setServiceDetails] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');
  const [workDuration, setWorkDuration] = useState('');
  const [workersCount, setWorkersCount] = useState(''); // 작업 인원 수

  // 에러 상태 관리
  const [errors, setErrors] = useState({
    price: '',
    duration: '',
    workers: '',
    details: ''
  });

  // 숫자에 쉼표 구분자 추가
  const formatNumber = (value: string): string => {
    const numbers = value.replace(/[^\d]/g, '');
    if (!numbers) return '';
    return parseInt(numbers).toLocaleString('ko-KR');
  };

  // 견적 금액 입력 핸들러
  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatNumber(e.target.value);
    setEstimatedPrice(formatted);
  };


  // AI 분석 상태
  const [aiAnalysisData, setAiAnalysisData] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [distanceInfo, setDistanceInfo] = useState<any>(null);
  const [isLoadingDistance, setIsLoadingDistance] = useState(false);

  // 모달이 열릴 때 AI 분석 실행
  React.useEffect(() => {
    if (isOpen && request) {
      analyzeRequestComplexity();
      // calculateDistance(); // 이미 request.distanceKm에 데이터가 있으므로 불필요

      // layoutId가 있으면 layoutData 가져오기
      if (request.layoutId && !request.layoutData) {
        fetchLayoutData(request.layoutId);
      }
    }
  }, [isOpen, request.id]);

  // layoutData 가져오기
  const fetchLayoutData = async (layoutId: string) => {
    try {
      const response = await fetch(`/api/layout/${layoutId}`);
      if (response.ok) {
        const data = await response.json();
        console.log('📦 Layout 데이터 가져오기 성공:', data);
        // request 객체에 layoutData 추가 (임시)
        (request as any).layoutData = data.layoutData;
      }
    } catch (error) {
      console.error('Layout 데이터 가져오기 실패:', error);
    }
  };

  // Gemini AI 난이도 분석 API 호출
  const analyzeRequestComplexity = async () => {
    setIsAnalyzing(true);
    try {
      // layoutData에서 가구 목록 추출
      let furnitureList: any[] = [];
      try {
        const layoutData = typeof request.layoutData === 'string'
          ? JSON.parse(request.layoutData)
          : request.layoutData;

        if (layoutData && layoutData.furniture) {
          furnitureList = layoutData.furniture.map((item: any) => ({
            type: item.type || '가구',
            dimensions: item.dimensions || {},
            memo: item.memo || ''
          }));
          console.log(`📦 가구 ${furnitureList.length}개를 Gemini에 전송`);
        }
      } catch (e) {
        console.warn('가구 목록 추출 실패:', e);
      }

      const response = await fetch('/api/v1/gemini/analyze-request-complexity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          additionalRequests: request.additionalRequests || '',
          volumeInfo: request.volumeInfo || `${request.totalVolume || 0}m³`,
          fromBuildingInfo: {
            floor: request.fromBuildingInfo?.floor || 1,
            isElevatorAvailable: request.fromBuildingInfo?.isElevatorAvailable || false,
            isParkingAvailable: request.fromBuildingInfo?.isParkingAvailable || false,
            requiredStairsWork: request.fromBuildingInfo?.requiredStairsWork || false,
          },
          toBuildingInfo: {
            floor: request.toBuildingInfo?.floor || 1,
            isElevatorAvailable: request.toBuildingInfo?.isElevatorAvailable || false,
            isParkingAvailable: request.toBuildingInfo?.isParkingAvailable || false,
            requiredStairsWork: request.toBuildingInfo?.requiredStairsWork || false,
          },
          moveType: request.moveType || '가정이사',
          furnitureList: furnitureList,  // 가구 목록 추가
        }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('🤖 Gemini 분석 결과:', data);
        setAiAnalysisData(data);
      }
    } catch (error) {
      console.error('AI 분석 오류:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 카카오 네비 API로 거리/시간 계산
  const calculateDistance = async () => {
    if (!request.fromAddress || !request.toAddress) return;

    setIsLoadingDistance(true);
    try {
      // Spring Boot API를 통해 카카오 네비 호출
      const response = await fetch(`/api/v1/distance?origin=${encodeURIComponent(request.fromAddress)}&destination=${encodeURIComponent(request.toAddress)}`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setDistanceInfo(data);
      }
    } catch (error) {
      console.error('거리 계산 오류:', error);
    } finally {
      setIsLoadingDistance(false);
    }
  };

  // 난이도별 AI 분석 데이터 (Fallback용 - 실제 request 데이터 기반)
  const getAIAnalysisByDifficulty = (difficulty: 'high' | 'medium' | 'low') => {
    // 실제 request 데이터 사용
    const totalVolume = request.totalVolume || 0; // m³ 단위
    const isLongDistance = (request.distanceKm || 0) > 50;

    // layoutData에서 실제 가구 정보 추출
    let furnitureCount = 0;
    let hasLargeFurniture = false;
    let hasFragileItems = false;
    let needsDisassembly = false;

    try {
      console.log('🔍 layoutData 원본:', request.layoutData);
      console.log('🔍 layoutData 타입:', typeof request.layoutData);

      const layoutData = typeof request.layoutData === 'string'
        ? JSON.parse(request.layoutData)
        : request.layoutData;

      console.log('🔍 파싱된 layoutData:', layoutData);
      console.log('🔍 furniture 배열:', layoutData?.furniture);

      if (layoutData && layoutData.furniture) {
        furnitureCount = layoutData.furniture.length;
        console.log(`✅ 가구 개수: ${furnitureCount}개`);

        // 가구 분석
        layoutData.furniture.forEach((item: any) => {
          const width = item.dimensions?.width || 0;
          const depth = item.dimensions?.depth || 0;
          const height = item.dimensions?.height || 0;
          const volume = width * depth * height;

          console.log(`  - ${item.type || '가구'}: ${volume.toFixed(2)}m³`);

          // 대형 가구 판단 (부피 1m³ 이상)
          if (volume > 1.0) hasLargeFurniture = true;

          // 가구 타입 또는 메모로 파손주의품 판단
          const furnitureType = (item.type || '').toLowerCase();
          const memo = (item.memo || '').toLowerCase();
          if (furnitureType.includes('piano') || furnitureType.includes('glass') ||
            memo.includes('주의') || memo.includes('조심') || memo.includes('fragile')) {
            hasFragileItems = true;
          }

          // 분해 필요 가구 판단
          if (furnitureType.includes('bed') || furnitureType.includes('wardrobe') ||
            furnitureType.includes('침대') || furnitureType.includes('장롱') ||
            memo.includes('분해') || memo.includes('조립')) {
            needsDisassembly = true;
          }
        });
      } else {
        console.warn('⚠️ layoutData.furniture가 없습니다');
      }
    } catch (e) {
      console.error('❌ layoutData 파싱 실패:', e);
      furnitureCount = Math.ceil(totalVolume * 3); // fallback: m³당 약 3개 가구 추정
      console.log(`📦 Fallback 가구 개수: ${furnitureCount}개`);
    }

    return {
      difficultyLevel: difficulty,
      difficultyLabel: difficulty === 'high' ? '상' : difficulty === 'medium' ? '중' : '하',
      difficultyScore: difficulty === 'high' ? 85 : difficulty === 'medium' ? 55 : 30,
      tags: aiAnalysisData?.classifiedTags || [request.moveType, `${totalVolume.toFixed(1)}m³`],
      analysis: {
        moveType: {
          type: request.moveType,
          level: `${totalVolume.toFixed(1)}m³`,
          complexity: difficulty === 'high' ? '높음' : difficulty === 'medium' ? '보통' : '낮음'
        },
        furnitureInfo: {
          count: furnitureCount,
          hasLargeFurniture: aiAnalysisData?.furnitureAnalysis?.hasLargeFurniture ?? hasLargeFurniture,
          hasFragileItems: aiAnalysisData?.furnitureAnalysis?.hasFragileItems ?? hasFragileItems,
          needsDisassembly: aiAnalysisData?.furnitureAnalysis?.needsDisassembly ?? needsDisassembly
        },
        buildingInfo: {
          departure: {
            type: request.fromBuildingInfo?.floor ? (request.fromBuildingInfo.floor > 5 ? '아파트' : '빌라') : '주택',
            floor: `${request.fromBuildingInfo?.floor || 1}층`,
            elevator: request.fromBuildingInfo?.isElevatorAvailable || false,
            parking: request.fromBuildingInfo?.isParkingAvailable ? '가능' : '협소',
            ladderTruck: request.fromBuildingInfo?.requiredStairsWork ? '필요' : '불필요'
          },
          arrival: {
            type: request.toBuildingInfo?.floor ? (request.toBuildingInfo.floor > 5 ? '아파트' : '빌라') : '주택',
            floor: `${request.toBuildingInfo?.floor || 1}층`,
            elevator: request.toBuildingInfo?.isElevatorAvailable || false,
            parking: request.toBuildingInfo?.isParkingAvailable ? '가능' : '협소',
            ladderTruck: request.toBuildingInfo?.requiredStairsWork ? '필요' : '불필요'
          }
        },
        distance: {
          km: distanceInfo?.distanceKm || request.distanceKm || 0,
          estimatedTime: distanceInfo?.estimatedTime || request.estimatedTravelTime || '계산 중',
          isLongDistance: isLongDistance
        },
        specialRequests: (request.additionalRequests || '').split('\n').filter((r: string) => r.trim()) || ['특별 요청사항 없음']
      },
      recommendations: [
        `총 부피 ${totalVolume.toFixed(1)}m³ 기준 트럭 준비`,
        `작업 인력 ${Math.max(2, Math.ceil(totalVolume / 5))}명 배치 권장`,
        `예상 소요 시간 ${Math.ceil(totalVolume * 0.5 + 2)}시간`,
        difficulty === 'high' ? '전문 장비 및 포장재 필수' : '기본 장비로 진행 가능'
      ]
    };
  };

  // AI 분석 데이터 사용 (Gemini API 결과 우선, 없으면 fallback)
  const estimatedDifficulty: 'high' | 'medium' | 'low' =
    aiAnalysisData?.difficultyLevel || (
      (request.totalVolume || 0) > 5 ? 'high' :
        (request.totalVolume || 0) > 2 ? 'medium' : 'low'
    );

  const aiAnalysis = aiAnalysisData ? {
    ...getAIAnalysisByDifficulty(estimatedDifficulty),
    // Gemini AI 분석 결과 우선 사용
    tags: aiAnalysisData.classifiedTags?.map((tag: string) => ({
      label: tag,
      color: '#6366F1'
    })) || getAIAnalysisByDifficulty(estimatedDifficulty).tags,
    difficultyLevel: aiAnalysisData.difficultyLevel || estimatedDifficulty,
    difficultyScore: aiAnalysisData.difficultyScore || getAIAnalysisByDifficulty(estimatedDifficulty).difficultyScore,
    recommendations: aiAnalysisData.recommendations || getAIAnalysisByDifficulty(estimatedDifficulty).recommendations,
    // Gemini가 생성한 요약 정보를 specialRequests에 추가
    analysis: {
      ...getAIAnalysisByDifficulty(estimatedDifficulty).analysis,
      specialRequests: aiAnalysisData.summarizedRequests
        ? [aiAnalysisData.summarizedRequests, ...(request.additionalRequests || '').split('\n').filter((r: string) => r.trim())]
        : (request.additionalRequests || '').split('\n').filter((r: string) => r.trim()) || ['특별 요청사항 없음']
    }
  } : getAIAnalysisByDifficulty(estimatedDifficulty);

  // 콘솔에 AI 분석 결과 출력 (디버깅용)
  React.useEffect(() => {
    if (aiAnalysisData) {
      console.log('🤖 Gemini AI 분석 결과:', {
        classifiedTags: aiAnalysisData.classifiedTags,
        summarizedRequests: aiAnalysisData.summarizedRequests
      });
    }
  }, [aiAnalysisData]);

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

  // 견적 제출 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 에러 초기화
    const newErrors = {
      price: '',
      duration: '',
      workers: '',
      details: ''
    };

    let hasError = false;

    // 유효성 검사
    const priceNumber = parseInt(estimatedPrice.replace(/,/g, ''));
    if (!estimatedPrice || priceNumber <= 0) {
      newErrors.price = '견적 금액을 입력해주세요';
      hasError = true;
    }

    if (!workDuration) {
      newErrors.duration = '예상 작업 시간을 입력해주세요';
      hasError = true;
    }

    if (!workersCount || parseInt(workersCount) <= 0) {
      newErrors.workers = '작업 인원 수를 입력해주세요';
      hasError = true;
    }

    if (!serviceDetails || serviceDetails.trim() === '') {
      newErrors.details = '서비스 상세 내용을 입력해주세요';
      hasError = true;
    }

    // 에러가 있으면 상태 업데이트하고 종료
    if (hasError) {
      setErrors(newErrors);
      toast.error('필수 입력 항목을 확인해주세요');
      return;
    }

    try {
      // 요청 데이터 로그
      console.log('📤 견적 제출 요청:', {
        requestId: request.id,
        quotePrice: parseInt(estimatedPrice.replace(/,/g, '')),
        estimatedDuration: workDuration
      });

      // API 호출
      const response = await fetch('/api/v1/vendors/quotes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('jwtToken')}`,
        },
        credentials: 'include',
        body: JSON.stringify({
          requestId: request.id,
          quotePrice: parseInt(estimatedPrice.replace(/,/g, '')),
          vendorMessage: serviceDetails || undefined,
          estimatedDuration: workDuration,
          availableTime: specialNotes || undefined,
          workersCount: parseInt(workersCount),
        }),
      });

      console.log('📥 응답 상태:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ 에러 응답:', errorText);
        let errorMessage = '견적 제출에 실패했습니다';
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorMessage;
        } catch { }
        throw new Error(errorMessage);
      }

      toast.success('견적이 성공적으로 제출되었습니다!');

      // 폼 초기화
      setEstimatedPrice('');
      setServiceDetails('');
      setSpecialNotes('');
      setWorkDuration('');
      setWorkersCount('');

      // 성공 콜백 호출
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }

      // 모달 닫기
      onClose();
    } catch (error) {
      console.error('견적 제출 오류:', error);
      toast.error(error instanceof Error ? error.message : '견적 제출 중 오류가 발생했습니다');
    }
  };

  // 난이도에 따른 추천 차량
  const getRecommendedVehicle = (difficulty: 'high' | 'medium' | 'low') => {
    const volume = request.totalVolume || 0;
    if (volume > 5 || difficulty === 'high') return '5톤 트럭';
    if (volume > 2 || difficulty === 'medium') return '2.5톤 트럭';
    return '1톤 트럭';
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
                  {request.customerName} 고객님의 이사 건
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
                <span className="text-xs text-[#64748B] bg-[#F8FAFC] px-2 py-1 rounded-full flex items-center gap-1">
                  {isAnalyzing ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-3 h-3 border-2 border-[#6366F1] border-t-transparent rounded-full"
                      />
                      분석 중...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3 text-[#6366F1]" />
                      Powered by Gemini
                    </>
                  )}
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
                        {aiAnalysis.tags.map((tag: any, index: number) => (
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
                      {getRecommendedVehicle(estimatedDifficulty)}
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
                    {aiAnalysis.recommendations.map((recommendation: string, index: number) => (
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

              {/* 견적 금액, 예상 작업 시간, 작업 인원 수 - 한 줄 배치 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                {/* 견적 금액 */}
                <motion.div
                  animate={errors.price ? { x: [0, -10, 10, -10, 0] } : {}}
                  transition={{ duration: 0.4 }}
                >
                  <label className="block text-[#1E293B] text-sm md:text-base mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    견적 금액 <span className="text-[#EF4444]">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-[#64748B] text-sm md:text-base">₩</span>
                    <input
                      type="text"
                      value={estimatedPrice}
                      onChange={(e) => {
                        handlePriceChange(e);
                        if (errors.price) setErrors(prev => ({ ...prev, price: '' }));
                      }}
                      placeholder="예: 1,500,000"
                      className={`w-full pl-8 md:pl-10 pr-12 md:pr-16 py-3 md:py-4 bg-[#F8FAFC] border-2 rounded-xl text-[#1E293B] text-sm md:text-base placeholder:text-[#64748B] focus:outline-none focus:border-[#6366F1] transition-all ${errors.price ? 'border-red-500' : 'border-[#E2E8F0]'
                        }`}
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      required
                    />
                    <span className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 text-[#64748B] text-sm md:text-base">원</span>
                  </div>
                  {errors.price && (
                    <p className="text-red-500 text-xs mt-1.5 ml-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.price}
                    </p>
                  )}
                </motion.div>

                {/* 작업 소요 시간 */}
                <motion.div
                  animate={errors.duration ? { x: [0, -10, 10, -10, 0] } : {}}
                  transition={{ duration: 0.4 }}
                >
                  <label className="block text-[#1E293B] text-sm md:text-base mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    예상 작업 시간 <span className="text-[#EF4444]">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-[#64748B]" />
                    <input
                      type="text"
                      value={workDuration}
                      onChange={(e) => {
                        setWorkDuration(e.target.value);
                        if (errors.duration) setErrors(prev => ({ ...prev, duration: '' }));
                      }}
                      placeholder="예: 6-8시간"
                      className={`w-full pl-10 md:pl-12 pr-4 py-3 md:py-4 bg-[#F8FAFC] border-2 rounded-xl text-[#1E293B] text-sm md:text-base placeholder:text-[#64748B] focus:outline-none focus:border-[#6366F1] transition-all ${errors.duration ? 'border-red-500' : 'border-[#E2E8F0]'
                        }`}
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      required
                    />
                  </div>
                  {errors.duration && (
                    <p className="text-red-500 text-xs mt-1.5 ml-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.duration}
                    </p>
                  )}
                </motion.div>

                {/* 작업 인원 수 */}
                <motion.div
                  animate={errors.workers ? { x: [0, -10, 10, -10, 0] } : {}}
                  transition={{ duration: 0.4 }}
                >
                  <label className="block text-[#1E293B] text-sm md:text-base mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    작업 인원 수 <span className="text-[#EF4444]">*</span>
                  </label>
                  <div className="relative">
                    <Wrench className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-4 h-4 md:w-5 md:h-5 text-[#64748B]" />
                    <input
                      type="number"
                      value={workersCount}
                      onChange={(e) => {
                        setWorkersCount(e.target.value);
                        if (errors.workers) setErrors(prev => ({ ...prev, workers: '' }));
                      }}
                      placeholder="예: 3"
                      min="1"
                      max="20"
                      className={`w-full pl-10 md:pl-12 pr-12 md:pr-16 py-3 md:py-4 bg-[#F8FAFC] border-2 rounded-xl text-[#1E293B] text-sm md:text-base placeholder:text-[#64748B] focus:outline-none focus:border-[#6366F1] transition-all ${errors.workers ? 'border-red-500' : 'border-[#E2E8F0]'
                        }`}
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      required
                    />
                    <span className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 text-[#64748B] text-sm md:text-base">명</span>
                  </div>
                  {errors.workers ? (
                    <p className="text-red-500 text-xs mt-1.5 ml-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.workers}
                    </p>
                  ) : (
                    <p className="text-xs text-[#64748B] mt-1.5 ml-1">
                      💡 AI 추천: {Math.max(2, Math.ceil((request.totalVolume || 0) / 5))}명
                    </p>
                  )}
                </motion.div>
              </div>

              {/* 서비스 상세 내용 & 특이사항(선택) - 한 줄 배치 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                {/* 서비스 상세 내용 */}
                <motion.div
                  animate={errors.details ? { x: [0, -10, 10, -10, 0] } : {}}
                  transition={{ duration: 0.4 }}
                >
                  <label className="block text-[#1E293B] text-sm md:text-base mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    서비스 상세 내용 <span className="text-[#EF4444]">*</span>
                  </label>
                  <textarea
                    value={serviceDetails}
                    onChange={(e) => {
                      setServiceDetails(e.target.value);
                      if (errors.details) setErrors(prev => ({ ...prev, details: '' }));
                    }}
                    placeholder="포함된 서비스 내용을 상세히 작성해주세요.&#10;예: 포장, 운반, 배치, 정리, 포장재 제공 등"
                    rows={5}
                    className={`w-full px-3 md:px-4 py-3 md:py-4 bg-[#F8FAFC] border-2 rounded-xl text-[#1E293B] text-sm md:text-base placeholder:text-[#64748B] focus:outline-none focus:border-[#6366F1] transition-all resize-none ${errors.details ? 'border-red-500' : 'border-[#E2E8F0]'
                      }`}
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    required
                  />
                  {errors.details && (
                    <p className="text-red-500 text-xs mt-1.5 ml-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.details}
                    </p>
                  )}
                </motion.div>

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