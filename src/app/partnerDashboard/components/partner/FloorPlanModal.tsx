import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Download,
  ZoomIn,
  Sofa,
  Bed,
  UtensilsCrossed,
  Shirt,
  Monitor,
  Box,
  Maximize2,
  MessageSquare,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Wand2,
  Loader2
} from 'lucide-react';
import ModalFooter from '../common/ModalFooter';

interface FurnitureNote {
  id: number;
  furnitureName: string;
  icon: any;
  note: string;
  position: { x: number; y: number }; // 도면 위 위치 (%)
  priority?: 'high' | 'normal';
}

import { PartnerEstimateDisplayData } from '@/types';

interface FloorPlanModalProps {
  isOpen: boolean;
  request: PartnerEstimateDisplayData; // 실제 데이터 타입 사용
  onClose: () => void;
  onOpenQuoteForm?: () => void;
}

import { api } from '@/app/api/authConfig';
import Canvas3D from '@/app/editor/components/Canvas3D';

// ... (imports)

export default function FloorPlanModal({ isOpen, request, onClose, onOpenQuoteForm }: FloorPlanModalProps) {
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [selectedNote, setSelectedNote] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [currentFurniturePage, setCurrentFurniturePage] = useState(0);

  // 가구 메모 데이터 상태 관리
  const [furnitureNotes, setFurnitureNotes] = useState<FurnitureNote[]>([]);
  // 전체 가구 목록 상태 관리
  const [allFurnitureList, setAllFurnitureList] = useState<{ icon: any; name: string; size: string }[]>([]);
  // 방 크기 정보 상태 (도면 뷰어의 Aspect Ratio 설정용)
  const [layoutInfo, setLayoutInfo] = useState<{ width: number; depth: number } | null>(null);
  // 실제 이미지 크기 상태 (정확한 좌표 계산용)
  const [actualImageSize, setActualImageSize] = useState<{ width: number; height: number } | null>(null);
  // 이미지 컨테이너의 실제 렌더링 크기 (가구 마커 위치 계산용)
  const [containerSize, setContainerSize] = useState<{ width: number; height: number } | null>(null);

  // 2D 도면 팬/줌 상태
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // 3D 뷰어용 layoutData 상태
  const [layoutData, setLayoutData] = useState<{ walls: any[]; rooms: any[]; furniture: any[] } | null>(null);

  // 2D 도면 컨테이너 ref (wheel 이벤트용)
  const floorPlanContainerRef = React.useRef<HTMLDivElement>(null);

  // 다운로드 처리 상태
  const [isDownloading, setIsDownloading] = useState(false);

  // Wheel 이벤트 처리 (passive 에러 방지)
  useEffect(() => {
    const container = floorPlanContainerRef.current;
    if (!container || !isZoomed) return; // isZoomed일 때만 활성화

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      const newScale = Math.max(0.5, Math.min(3, scale * delta));
      setScale(newScale);
    };

    // non-passive로 등록
    container.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      container.removeEventListener('wheel', handleWheel);
    };
  }, [scale, isZoomed]);

  // 뷰 모드 전환 시 2D 도면 상태 초기화
  useEffect(() => {
    if (viewMode === '2d') {
      setScale(1);
      setPosition({ x: 0, y: 0 });
    }
  }, [viewMode]);

  // 확대 모드 종료 시 팬/줌 상태 초기화
  useEffect(() => {
    if (!isZoomed) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
    }
  }, [isZoomed]);

  useEffect(() => {
    if (isOpen && request.layoutId) {
      const fetchLayoutData = async () => {
        try {
          // 1. 레이아웃 상세 데이터 조회
          const response = await api.get(`/layouts/${request.layoutId}`);
          const layout = response.data;

          if (layout && layout.layoutData) {
            const parsedData = JSON.parse(layout.layoutData);

            // 2. 가구 리스트 추출 (store.furniture 최우선)
            const objects = parsedData.store?.furniture || parsedData.furniture || parsedData.sceneObjects || [];
            const roomSize = parsedData.roomSize || parsedData.store?.roomSize || { width: 5, depth: 5 };
            // 캔버스 크기 (픽셀) - furniture의 position은 캔버스 픽셀 좌표
            const canvasSize = parsedData.canvasSize || parsedData.imageSize || { width: 800, height: 600 };

            // 좌표 계산 기준 크기 결정
            // 1. 원본 데이터의 캔버스 크기 (가구 position의 기준)
            const effectiveCanvasSize = actualImageSize || canvasSize;

            // 2. 실제 렌더링되는 컨테이너 크기
            const renderSize = containerSize || { width: 800, height: 400 };

            console.log('🎯 좌표 계산 기준:', {
              canvasSize,
              actualImageSize,
              containerSize,
              effectiveCanvasSize,
              renderSize,
              '원본 기준': actualImageSize ? '실제 이미지 크기' : 'canvasSize (기본값)',
              '렌더링 기준': containerSize ? '컨테이너 실제 크기' : '기본값 (800x400)'
            });

            setLayoutInfo(roomSize);

            // 3D 뷰어용 데이터 저장
            setLayoutData({
              walls: parsedData.store?.walls || parsedData.walls || [],
              rooms: parsedData.store?.rooms || parsedData.rooms || [],
              furniture: objects
            });

            console.log('📐 Layout Info:', {
              roomSize,
              canvasSize,
              actualImageSize,
              effectiveCanvasSize,
              furnitureCount: objects.length,
              usingStoreFurniture: !!parsedData.store?.furniture,
              usingFurniture: !parsedData.store?.furniture && !!parsedData.furniture,
              usingSceneObjects: !parsedData.store?.furniture && !parsedData.furniture && !!parsedData.sceneObjects
            });

            // (1) 전체 가구 목록 생성 (무게 정보 포함)
            const allList = objects.map((obj: any) => {
              // 치수 정보 추출 (width, height, depth -> cm 가정)
              const w = obj.width || (obj.scale ? obj.scale.x * 100 : 0);
              const h = obj.height || (obj.scale ? obj.scale.y * 100 : 0);
              const d = obj.depth || (obj.scale ? obj.scale.z * 100 : 0);

              let sizeStr = '';
              let cbmStr = ''; // 변수 미리 선언

              if (w || d) {
                sizeStr = `${Math.round(w)}x${Math.round(d)}`;
                if (h) sizeStr += `x${Math.round(h)}`;
                sizeStr += 'cm';
              }

              // CBM 계산: (w * h * d) / 1,000,000
              if (w && h && d) {
                const cbm = (w * h * d) / 1000000;
                cbmStr = `${cbm.toFixed(3)} CBM`;
              }

              // 정보 문자열 조합
              let infoStr = sizeStr;
              if (sizeStr && cbmStr) infoStr += ` · ${cbmStr}`;
              else if (cbmStr) infoStr = cbmStr;
              else if (!sizeStr) infoStr = '-';

              return {
                icon: getFurnitureIcon(obj.modelId || obj.name),
                name: obj.name || obj.modelId || '가구',
                size: infoStr
              };
            });

            if (allList.length > 0) {
              setAllFurnitureList(allList);
            } else {
              // 실제 데이터가 비어있으면 빈 배열 그대로 저장 (Mock 사용 안 함)
              setAllFurnitureList([]);
            }

            const notes = objects
              .filter((obj: any) => obj.memo && obj.memo.trim() !== '') // 메모 있는 가구만
              .map((obj: any, index: number) => {
                // [좌표 계산 - furniture의 2D 픽셀 좌표 우선 사용]
                let xPercent = 50; // 기본값: 중앙
                let yPercent = 50;
                let coordSource = 'default';

                console.log(`[가구 ${index + 1}] ${obj.name || obj.type}:`, {
                  position: obj.position,
                  width: obj.width,
                  depth: obj.depth,
                  effectiveCanvasSize,
                });

                // 1순위: furniture의 position (픽셀 좌표)
                if (obj.position && obj.position.x !== undefined && obj.position.y !== undefined) {
                  const posX = obj.position.x;
                  const posY = obj.position.y;

                  // object-contain 방식으로 렌더링될 때의 실제 이미지 영역 계산
                  const imageAspect = effectiveCanvasSize.width / effectiveCanvasSize.height;
                  const containerAspect = renderSize.width / renderSize.height;

                  let actualImageWidth, actualImageHeight, offsetX, offsetY;

                  if (imageAspect > containerAspect) {
                    // 이미지가 더 넓음 - 가로를 기준으로 맞춤
                    actualImageWidth = renderSize.width;
                    actualImageHeight = renderSize.width / imageAspect;
                    offsetX = 0;
                    offsetY = (renderSize.height - actualImageHeight) / 2;
                  } else {
                    // 이미지가 더 높음 - 세로를 기준으로 맞춤
                    actualImageHeight = renderSize.height;
                    actualImageWidth = renderSize.height * imageAspect;
                    offsetX = (renderSize.width - actualImageWidth) / 2;
                    offsetY = 0;
                  }

                  // 원본 픽셀 좌표를 렌더링된 이미지 내 픽셀로 변환
                  const scaledX = (posX / effectiveCanvasSize.width) * actualImageWidth + offsetX;
                  const scaledY = (posY / effectiveCanvasSize.height) * actualImageHeight + offsetY;

                  // 컨테이너 기준 퍼센트로 변환
                  xPercent = (scaledX / renderSize.width) * 100;
                  yPercent = (scaledY / renderSize.height) * 100;
                  coordSource = `furniture position (${posX}px, ${posY}px)`;

                  console.log(`  좌표: (${posX}px, ${posY}px) → (${xPercent.toFixed(1)}%, ${yPercent.toFixed(1)}%)`, {
                    effectiveCanvasSize,
                    renderSize,
                    actualImageWidth,
                    actualImageHeight,
                    offsetX,
                    offsetY,
                    scaledX,
                    scaledY
                  });
                }
                // 2순위: 직접 x, y 필드
                else if (obj.x !== undefined && obj.y !== undefined) {
                  xPercent = (obj.x / effectiveCanvasSize.width) * 100;
                  yPercent = (obj.y / effectiveCanvasSize.height) * 100;
                  coordSource = `obj.x/y (${obj.x}px, ${obj.y}px)`;
                }
                // 3순위: position2D 필드
                else if (obj.position2D) {
                  xPercent = obj.position2D.x || 50;
                  yPercent = obj.position2D.y || 50;
                  coordSource = 'position2D';
                }
                // 4순위: 3D 좌표 변환 (fallback)
                else if (obj.position && (obj.position.x !== undefined || obj.position.z !== undefined)) {
                  const centerX = obj.position.x || 0;
                  const centerZ = obj.position.z || 0;

                  if (centerX === 0 && centerZ === 0) {
                    // 원형 분산 배치
                    const angle = (index * (360 / objects.filter((o: any) => o.memo).length)) * (Math.PI / 180);
                    const radius = 25;
                    xPercent = 50 + radius * Math.cos(angle);
                    yPercent = 50 + radius * Math.sin(angle);
                    coordSource = `임시 분산 배치`;
                    console.warn(`  ⚠️ 좌표 데이터 없음 → 임시 배치`);
                  } else {
                    xPercent = ((centerX + (roomSize.width / 2)) / roomSize.width) * 100;
                    yPercent = ((centerZ + (roomSize.depth / 2)) / roomSize.depth) * 100;
                    coordSource = `3D position`;
                  }
                }
                // 좌표 데이터가 전혀 없는 경우
                else {
                  const angle = (index * (360 / objects.filter((o: any) => o.memo).length)) * (Math.PI / 180);
                  const radius = 30;
                  xPercent = 50 + radius * Math.cos(angle);
                  yPercent = 50 + radius * Math.sin(angle);
                  coordSource = '데이터 없음 - 임시 분산';
                }

                // 좌표 범위 제한
                xPercent = Math.max(5, Math.min(95, xPercent));
                yPercent = Math.max(5, Math.min(95, yPercent));

                console.log(`  → 최종 좌표: (${xPercent.toFixed(1)}%, ${yPercent.toFixed(1)}%) [출처: ${coordSource}]`);

                return {
                  id: obj.id || index + 1,
                  furnitureName: obj.name || obj.type || '가구',
                  icon: getFurnitureIcon(obj.type || obj.modelId || obj.name),
                  note: obj.memo,
                  position: { x: xPercent, y: yPercent },
                };
              });

            setFurnitureNotes(notes);
          }
        } catch (error) {
          console.error('레이아웃 데이터 로드 실패:', error);
          // 실패 시 Mock 데이터 fallback
          const mockList = [
            { icon: Bed, name: '침대 (예시)', size: '퀸 사이즈' },
            { icon: Sofa, name: '소파 (예시)', size: '3인용' }
          ];
          setAllFurnitureList(mockList);

          setFurnitureNotes([
            {
              id: 1,
              furnitureName: '침대 (예시)',
              icon: Bed,
              note: '데이터 로딩 실패로 인한 예시입니다.',
              position: { x: 50, y: 50 },
              priority: 'normal' as 'normal' | 'high'
            }
          ]);
        }
      };

      fetchLayoutData();
    } else {
      // Mock 데이터 초기화 (레이아웃 ID 없을 때)
      const mockNotes = [
        {
          id: 1,
          furnitureName: '침대 (안방)',
          icon: Bed,
          note: '침대 머리를 벽쪽으로 붙여주세요. 침대 프레임 조립 필요합니다.',
          position: { x: 25, y: 30 },
          priority: 'normal' as 'normal' | 'high'
        },
        // ... (기타 Mock 데이터)
      ];
      setFurnitureNotes(mockNotes);

      setAllFurnitureList([
        { icon: Bed, name: '침대 1 (안방)', size: '퀸 사이즈' },
        { icon: Bed, name: '침대 2 (작은방)', size: '슈퍼싱글' },
        { icon: Sofa, name: '소파', size: '3인용' },
        { icon: UtensilsCrossed, name: '식탁', size: '4인용' },
        { icon: Shirt, name: '옷장', size: '대형' },
        { icon: Monitor, name: 'TV', size: '65인치' },
      ]);
    }
  }, [isOpen, request.layoutId, actualImageSize, containerSize]); // containerSize 추가로 컨테이너 크기 변경 시 재계산

  // 아이콘 매핑 헬퍼 함수
  const getFurnitureIcon = (modelId: string) => {
    if (!modelId) return Box;
    const lowerId = modelId.toLowerCase();
    if (lowerId.includes('bed')) return Bed;
    if (lowerId.includes('sofa') || lowerId.includes('couch')) return Sofa;
    if (lowerId.includes('table') || lowerId.includes('desk')) return UtensilsCrossed;
    if (lowerId.includes('wardrobe') || lowerId.includes('closet')) return Shirt;
    if (lowerId.includes('tv') || lowerId.includes('monitor')) return Monitor;
    return Box;
  };

  if (!isOpen) return null;

  // 가구 목록은 전체 가구 리스트 사용
  const furnitureList = allFurnitureList.length > 0
    ? allFurnitureList
    : furnitureNotes.map(n => ({
      icon: n.icon,
      name: n.furnitureName,
      size: '-'
    }));

  // 캐러셀: 한 페이지에 5개씩
  const itemsPerPage = 5;
  const totalPages = Math.ceil(furnitureList.length / itemsPerPage);
  const currentFurnitureItems = furnitureList.slice(
    currentFurniturePage * itemsPerPage,
    (currentFurniturePage + 1) * itemsPerPage
  );

  const handlePrevPage = () => {
    setCurrentFurniturePage((prev) => (prev > 0 ? prev - 1 : totalPages - 1));
  };

  const handleNextPage = () => {
    setCurrentFurniturePage((prev) => (prev < totalPages - 1 ? prev + 1 : 0));
  };




  return (
    <>
      <AnimatePresence>
        {isOpen && (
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
              {/* Header - Sticky */}
              <div className="sticky top-0 z-10 bg-white border-b border-[#E2E8F0] px-4 md:px-8 py-4 md:py-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      {/* 신청 방식 배지 */}
                      <span
                        className={`px-3 py-1 rounded-full text-xs text-white ${
                          // requestMethod 우선 사용, 없으면 quotesReceived로 추측
                          (request.requestMethod === 'AUCTION' ||
                            (!request.requestMethod && request.quotesReceived !== undefined && request.quotesReceived > 0))
                            ? 'bg-[#6366F1]'
                            : 'bg-emerald-500'
                          }`}
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        {(request.requestMethod === 'AUCTION' ||
                          (!request.requestMethod && request.quotesReceived !== undefined && request.quotesReceived > 0))
                          ? '역경매'
                          : '직접선택'}
                      </span>
                    </div>
                    <h2
                      className="text-[#1E293B] text-xl md:text-2xl"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {request.customerName} 고객님의 이사 도면
                    </h2>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={onClose}
                    className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-all"
                  >
                    <X className="w-6 h-6 text-[#64748B]" />
                  </motion.button>
                </div>
              </div>

              {/* Content - Scrollable */}
              <div className="overflow-y-auto px-4 md:px-8 py-6 pb-8" style={{ maxHeight: 'calc(90vh - 240px)' }}>
                <div className="space-y-6">
                  {/* 도면 뷰어 (전체 화면 사용) */}
                  <div className="w-full space-y-6">
                    {/* 도면 뷰어 */}
                    <div className="w-full bg-[#F8FAFC] rounded-xl p-6 border-2 border-[#E2E8F0]">
                      <div className="flex items-center justify-between mb-4">
                        {/* 2D/3D 토글 */}
                        <div className="flex items-center gap-2 bg-white rounded-xl p-1 border border-[#E2E8F0]">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setViewMode('2d')}
                            className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${viewMode === '2d'
                              ? 'bg-[#6366F1] text-white shadow-lg'
                              : 'bg-transparent text-[#64748B] hover:bg-[#F8FAFC]'
                              }`}
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            <Maximize2 className="w-4 h-4" />
                            <span>2D 도면</span>
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setViewMode('3d')}
                            className={`px-4 py-2 rounded-lg transition-all flex items-center gap-2 ${viewMode === '3d'
                              ? 'bg-[#6366F1] text-white shadow-lg'
                              : 'bg-transparent text-[#64748B] hover:bg-[#F8FAFC]'
                              }`}
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            <Box className="w-4 h-4" />
                            <span>3D 뷰</span>
                          </motion.button>
                        </div>

                        {/* 액션 버튼들 */}
                        <div className="flex gap-2">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            disabled={isDownloading}
                            onClick={async () => {
                              if (!request.imageUrl || isDownloading) return;

                              setIsDownloading(true);
                              try {
                                // 1. 이미지 로드 (CORS 처리)
                                const img = new Image();
                                img.crossOrigin = "anonymous";
                                img.src = request.imageUrl;

                                await new Promise((resolve, reject) => {
                                  img.onload = resolve;
                                  img.onerror = reject;
                                });

                                // 2. 캔버스 생성
                                const canvas = document.createElement('canvas');
                                canvas.width = img.naturalWidth;
                                canvas.height = img.naturalHeight;
                                const ctx = canvas.getContext('2d');
                                if (!ctx) throw new Error('Canvas context failed');

                                // 흰색 배경 채우기 (투명 배경 방지)
                                ctx.fillStyle = '#FFFFFF';
                                ctx.fillRect(0, 0, canvas.width, canvas.height);

                                // 이미지 그리기
                                ctx.drawImage(img, 0, 0);

                                // 3. 픽셀 데이터 조작 (보정)
                                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                                const data = imageData.data;

                                // 도면 최적화 알고리즘
                                for (let i = 0; i < data.length; i += 4) {
                                  const r = data[i];
                                  const g = data[i + 1];
                                  const b = data[i + 2];

                                  // Grayscale 변환
                                  const gray = 0.299 * r + 0.587 * g + 0.114 * b;

                                  // 보정 로직: 배경 노이즈 제거 및 선 선명화
                                  if (gray > 200) {
                                    // 밝은 회색 잡티는 완전 흰색으로 (Thresholding)
                                    data[i] = 255;
                                    data[i + 1] = 255;
                                    data[i + 2] = 255;
                                  } else {
                                    // 선은 조금 더 진하게 (Contrast Boost)
                                    // 원래 색상보다 20% 더 어둡게 처리하여 선명도 향상
                                    data[i] = Math.max(0, r * 0.8);
                                    data[i + 1] = Math.max(0, g * 0.8);
                                    data[i + 2] = Math.max(0, b * 0.8);
                                  }
                                }

                                ctx.putImageData(imageData, 0, 0);

                                // 4. 다운로드 실행
                                canvas.toBlob((blob) => {
                                  if (!blob) throw new Error('Blob output failed');
                                  const url = window.URL.createObjectURL(blob);
                                  const link = document.createElement('a');
                                  link.href = url;
                                  link.download = `floor-plan-clean-${request.customerName || 'ssok'}.png`;
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                  window.URL.revokeObjectURL(url);
                                  setIsDownloading(false);
                                }, 'image/png');

                              } catch (e) {
                                console.error('Enhanced download failed, falling back to original', e);
                                // 실패 시 원본 다운로드 시도
                                try {
                                  const response = await fetch(request.imageUrl);
                                  const blob = await response.blob();
                                  const url = window.URL.createObjectURL(blob);
                                  const link = document.createElement('a');
                                  link.href = url;
                                  link.download = `floor-plan-${request.customerName || 'image'}.png`;
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                  window.URL.revokeObjectURL(url);
                                } catch (fallbackError) {
                                  window.open(request.imageUrl, '_blank');
                                }
                                setIsDownloading(false);
                              }
                            }}
                            className="px-4 py-2 bg-white text-[#6366F1] rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] transition-all flex items-center gap-2 group"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            {isDownloading ? (
                              <Loader2 className="w-4 h-4 animate-spin text-[#6366F1]" />
                            ) : (
                              <Wand2 className="w-4 h-4 group-hover:text-[#6366F1] transition-colors" />
                            )}
                            <span className="hidden md:inline">보정 다운로드</span>
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsZoomed(true)}
                            className="px-4 py-2 bg-white text-[#6366F1] rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] transition-all flex items-center gap-2"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            <ZoomIn className="w-4 h-4" />
                            <span className="hidden md:inline">확대</span>
                          </motion.button>
                        </div>
                      </div>

                      {/* 도면 뷰어 컨텐츠 */}
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={viewMode}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          className="bg-white rounded-xl border-2 border-[#E2E8F0] relative"
                          style={{
                            width: '100%',
                            height: '400px'
                          }}
                        >
                          {/* 실제 이미지 또는 플레이스홀더 */}
                          {request.imageUrl ? (
                            <div
                              className="relative w-full h-full"
                            >
                              <div
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  position: 'relative',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  backgroundColor: '#F8FAFC'
                                }}
                              >
                                <img
                                  src={request.imageUrl}
                                  alt="도면 이미지"
                                  className="max-w-full max-h-full object-contain"
                                  draggable={false}
                                  onLoad={(e) => {
                                    const img = e.currentTarget;
                                    setActualImageSize({
                                      width: img.naturalWidth,
                                      height: img.naturalHeight
                                    });

                                    // 컨테이너의 실제 렌더링 크기 측정
                                    // (인라인 뷰어에서는 확대 기능을 안 쓰므로 ref 제거됨, 필요시 다시 연결)
                                  }}
                                />

                                {/* 도면 위 메모 마커 - transform 내부에 배치 */}
                                {furnitureNotes.map((note, index) => {
                                  const Icon = note.icon;
                                  const isSelected = selectedNote === note.id;

                                  return (
                                    <div
                                      key={note.id}
                                      className={`absolute ${isSelected ? 'z-[9999]' : 'z-20'}`}
                                      style={{
                                        left: `${note.position.x}%`,
                                        top: `${note.position.y}%`,
                                        transform: 'translate(-50%, -50%)'
                                      }}
                                    >
                                      {/* 메모 마커 */}
                                      <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setSelectedNote(isSelected ? null : note.id)}
                                        className="relative group bg-[#6366F1] ring-4 ring-[#6366F1]/20 text-white rounded-full p-2.5 shadow-lg hover:shadow-xl transition-all cursor-pointer"
                                      >
                                        <Icon className="w-4 h-4" />
                                      </motion.button>

                                      {/* 메모 팝오버 */}
                                      <AnimatePresence>
                                        {isSelected && (
                                          <motion.div
                                            initial={{ opacity: 0, scale: 0.9, y: -5 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.9, y: -5 }}
                                            transition={{ duration: 0.15 }}
                                            className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-64 z-[9999]"
                                          >
                                            <div className="bg-white rounded-xl shadow-2xl border-2 border-[#E2E8F0] p-4 text-left">
                                              <div className="flex items-start gap-2 mb-2">
                                                <div className="p-1.5 rounded-lg bg-[#6366F1]">
                                                  <Icon className="w-3.5 h-3.5 text-white" />
                                                </div>
                                                <div className="flex-1">
                                                  <p
                                                    className="text-[#1E293B] text-sm mb-1"
                                                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                                  >
                                                    {note.furnitureName}
                                                  </p>
                                                  <p className="text-[#64748B] text-xs leading-relaxed">
                                                    {note.note}
                                                  </p>
                                                </div>
                                              </div>
                                              {/* 말풍선 화살표 */}
                                              <div className="absolute left-1/2 -translate-x-1/2 top-full w-3 h-3 bg-white border-r-2 border-b-2 border-[#E2E8F0] rotate-45 -mt-1.5" />
                                            </div>
                                          </motion.div>
                                        )}
                                      </AnimatePresence>
                                    </div>
                                  );
                                })}
                              </div>

                              {/* 3D 뷰어 오버레이 */}
                              {viewMode === '3d' && layoutData && (
                                <div className="absolute inset-0 bg-white">
                                  <Canvas3D
                                    readOnly={true}
                                    initialData={layoutData}
                                  />
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                              <div className="text-center p-8">
                                {viewMode === '2d' ? (
                                  <>
                                    <Maximize2 className="w-16 h-16 text-[#6366F1] mx-auto mb-4 opacity-20" />
                                    <p className="text-[#64748B] text-sm font-bold opacity-50">이미지가 없습니다</p>
                                  </>
                                ) : (
                                  <>
                                    <Box className="w-16 h-16 text-[#6366F1] mx-auto mb-4 opacity-20" />
                                    <p className="text-[#64748B] text-sm font-bold opacity-50">3D 데이터 처리 중</p>
                                  </>
                                )}
                                <p className="text-[#64748B] text-sm mt-2 font-medium" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                  {request.totalVolume || 0}톤 · {request.moveType}
                                </p>
                              </div>
                            </div>
                          )}

                        </motion.div>
                      </AnimatePresence>

                      <div className="mt-4 flex items-center gap-2 text-[#64748B] text-sm">
                        <ZoomIn className="w-4 h-4" />
                        <span>확대 버튼을 눌러 도면을 자세히 볼 수 있습니다.</span>
                      </div>
                    </div>


                  </div>

                  {/* 가구 목록 + 메모 통합 */}
                  <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                    <div className="flex items-center justify-between mb-4">
                      <h3
                        className="text-[#1E293B] text-lg"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        가구 목록 ({furnitureList.length}개)
                      </h3>
                      {totalPages > 1 && (
                        <div className="flex items-center gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={handlePrevPage}
                            className="p-1.5 bg-[#F8FAFC] text-[#64748B] rounded-lg border border-[#E2E8F0] hover:bg-white transition-all"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </motion.button>
                          <span className="text-xs text-[#64748B] px-2">
                            {currentFurniturePage + 1} / {totalPages}
                          </span>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={handleNextPage}
                            className="p-1.5 bg-[#F8FAFC] text-[#64748B] rounded-lg border border-[#E2E8F0] hover:bg-white transition-all"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </motion.button>
                        </div>
                      )}
                    </div>

                    {/* 가구 캐러셀 */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={currentFurniturePage}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.2 }}
                          className="col-span-2 md:col-span-3 lg:col-span-5 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3"
                        >
                          {currentFurnitureItems.map((item, index) => {
                            const Icon = item.icon;
                            return (
                              <div
                                key={currentFurniturePage * itemsPerPage + index}
                                className="flex flex-col items-center gap-2 p-4 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]"
                              >
                                <div className="p-2.5 bg-[#6366F1] rounded-lg">
                                  <Icon className="w-5 h-5 text-white" />
                                </div>
                                <div className="text-center">
                                  <p
                                    className="text-[#1E293B] text-sm mb-0.5"
                                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                  >
                                    {item.name}
                                  </p>
                                  <p className="text-[#64748B] text-xs">
                                    {item.size}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* 가구별 주의사항 & 고객 요청사항 */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* 가구별 주의사항 */}
                    {furnitureNotes.length > 0 && (
                      <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0] flex flex-col">
                        <h3
                          className="text-[#1E293B] text-lg mb-4"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          가구별 주의사항
                        </h3>

                        {/* 가구 메모 */}
                        <div className="flex-1 overflow-auto">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-2 h-2 rounded-full bg-[#6366F1]"></div>
                            <span
                              className="text-[#64748B] text-sm"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              가구 메모
                            </span>
                          </div>
                          <div className="space-y-2.5">
                            {furnitureNotes.map((noteItem) => {
                              const Icon = noteItem.icon;

                              return (
                                <div
                                  key={noteItem.id}
                                  className="flex items-start gap-3 p-3 rounded-xl border bg-blue-50 border-blue-200 hover:border-blue-300 transition-all"
                                >
                                  <div className="p-1.5 rounded-lg flex-shrink-0 bg-[#6366F1]">
                                    <Icon className="w-4 h-4 text-white" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p
                                      className="text-[#1E293B] text-sm mb-1"
                                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                    >
                                      {noteItem.furnitureName}
                                    </p>
                                    <p className="text-[#64748B] text-sm leading-relaxed">
                                      {noteItem.note}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                            {furnitureNotes.length === 0 && (
                              <div className="text-center py-8 text-[#64748B] text-sm">
                                가구 메모가 없습니다
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 고객 요청사항 */}
                    <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0] flex flex-col">
                      <h3
                        className="text-[#1E293B] text-lg mb-4"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        고객 요청사항
                      </h3>
                      <div className="flex-1 overflow-auto">
                        <div className="p-4 rounded-xl border bg-blue-50 border-blue-200 h-full">
                          <p className="text-[#1E293B] text-sm leading-relaxed whitespace-pre-wrap">
                            {request.additionalRequests || '특별한 요청사항이 없습니다.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>


                </div>
              </div>

              {/* Footer */}
              <ModalFooter>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onClose}
                  className="px-6 py-3 bg-[#F8FAFC] text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:bg-white transition-all"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  닫기
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onOpenQuoteForm}
                  className="px-6 py-3 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  견적서 작성하기
                </motion.button>
              </ModalFooter>
            </motion.div >
          </div >
        )
        }
      </AnimatePresence >

      {/* 확대 모달 (풀스크린) */}
      {
        isZoomed && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsZoomed(false)}
              className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[60]"
            />

            {/* 확대된 도면 */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative w-full h-full max-w-7xl mx-auto">
                {/* 헤더 */}
                <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-4 bg-gradient-to-b from-black/50 to-transparent z-10">
                  <div>
                    <h3
                      className="text-white text-lg md:text-xl mb-1"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {request.customerName} 고객님 · {viewMode === '2d' ? '2D 도면' : '3D 뷰'}
                    </h3>
                    <p className="text-white/70 text-sm">
                      {request.totalVolume || 5}톤 · {request.moveType}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* 2D/3D 토글 */}
                    <div className="flex items-center gap-1 bg-black/30 backdrop-blur-md rounded-xl p-1 border border-white/20">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setViewMode('2d')}
                        className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 text-sm ${viewMode === '2d'
                          ? 'bg-[#6366F1] text-white shadow-lg'
                          : 'bg-transparent text-white/70 hover:text-white'
                          }`}
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span className="hidden md:inline">2D</span>
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setViewMode('3d')}
                        className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 text-sm ${viewMode === '3d'
                          ? 'bg-[#6366F1] text-white shadow-lg'
                          : 'bg-transparent text-white/70 hover:text-white'
                          }`}
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        <Box className="w-3.5 h-3.5" />
                        <span className="hidden md:inline">3D</span>
                      </motion.button>
                    </div>

                    {/* 닫기 버튼 */}
                    <motion.button
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setIsZoomed(false)}
                      className="p-2 bg-black/30 backdrop-blur-md hover:bg-black/50 rounded-xl transition-all border border-white/20"
                    >
                      <X className="w-5 h-5 text-white" />
                    </motion.button>
                  </div>
                </div>

                {/* 도면 이미지 */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={viewMode}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="w-full h-full flex items-center justify-center"
                  >
                    <div className="relative w-full h-full bg-white rounded-xl shadow-2xl overflow-hidden">
                      {/* 도면 내용 */}
                      {viewMode === '2d' && request.imageUrl ? (
                        <div
                          ref={floorPlanContainerRef}
                          className={`w-full h-full flex items-center justify-center bg-gray-50 overflow-hidden ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                            setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
                          }}
                          onMouseMove={(e) => {
                            if (!isDragging) return;
                            e.preventDefault();
                            setPosition({
                              x: e.clientX - dragStart.x,
                              y: e.clientY - dragStart.y
                            });
                          }}
                          onMouseUp={() => setIsDragging(false)}
                          onMouseLeave={() => setIsDragging(false)}
                        >
                          <img
                            src={request.imageUrl}
                            alt="도면 이미지 (확대)"
                            className="max-w-none max-h-none object-contain transition-transform duration-75"
                            style={{
                              transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                            }}
                            draggable={false}
                          />
                        </div>
                      ) : viewMode === '3d' && layoutData ? (
                        <div className="w-full h-full">
                          <Canvas3D
                            readOnly={true}
                            initialData={layoutData}
                          />
                        </div>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                          <div className="text-center p-8">
                            {viewMode === '2d' ? (
                              <>
                                <Maximize2 className="w-24 h-24 text-[#6366F1] mx-auto mb-6 opacity-20" />
                                <p
                                  className="text-[#64748B] text-lg"
                                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                >
                                  도면 이미지가 없습니다
                                </p>
                              </>
                            ) : (
                              <>
                                <Box className="w-24 h-24 text-[#6366F1] mx-auto mb-6 opacity-20" />
                                <p
                                  className="text-[#64748B] text-lg"
                                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                >
                                  3D 데이터를 불러오는 중...
                                </p>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </>
        )
      }
    </>
  );
}