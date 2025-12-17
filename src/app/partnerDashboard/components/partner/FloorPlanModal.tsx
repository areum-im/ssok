import React, { useState } from 'react';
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
  ChevronRight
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

interface FloorPlanModalProps {
  isOpen: boolean;
  request: {
    id: number;
    type: 'auction' | 'direct';
    customer: string;
    location: string;
    moveDate: string;
    moveType: string;
    size: string;
    furniture: number;
    pdfUrl: string;
    description: string;
    aiDifficulty: 'high' | 'medium' | 'low';
    competingCompanies?: number;
    reason?: string;
  };
  onClose: () => void;
  onOpenQuoteForm?: () => void;
}

export default function FloorPlanModal({ isOpen, request, onClose, onOpenQuoteForm }: FloorPlanModalProps) {
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [selectedNote, setSelectedNote] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [currentFurniturePage, setCurrentFurniturePage] = useState(0);

  if (!isOpen) return null;

  // 예시 가구 목록 - 구체적인 이름 포함 (실제로는 request에서 받아옴)
  const furnitureList = [
    { icon: Bed, name: '침대 1 (안방)', size: '퀸 사이즈' },
    { icon: Bed, name: '침대 2 (작은방)', size: '퀸 사이즈' },
    { icon: Sofa, name: '소파', size: '3인용' },
    { icon: UtensilsCrossed, name: '식탁', size: '4인용' },
    { icon: Shirt, name: '옷장 1 (안방)', size: '대형' },
    { icon: Shirt, name: '옷장 2 (작은방)', size: '대형' },
    { icon: Monitor, name: 'TV', size: '65인치' },
  ];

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

  // 도면 위 가구별 메모 (실제로는 request에서 받아옴)
  const furnitureNotes: FurnitureNote[] = [
    {
      id: 1,
      furnitureName: '침대 (안방)',
      icon: Bed,
      note: '침대 머리를 벽쪽으로 붙여주세요. 침대 프레임 조립 필요합니다.',
      position: { x: 25, y: 30 },
      priority: 'normal'
    },
    {
      id: 2,
      furnitureName: '소파',
      icon: Sofa,
      note: '파손 주의! 가죽 소파로 긁힘에 민감합니다.',
      position: { x: 60, y: 45 },
      priority: 'high'
    },
    {
      id: 3,
      furnitureName: '식탁',
      icon: UtensilsCrossed,
      note: '유리 상판이라 특별히 조심해주세요. 포장 꼼꼼히 부탁드립니다.',
      position: { x: 45, y: 65 },
      priority: 'high'
    },
    {
      id: 4,
      furnitureName: '옷장 (작은방)',
      icon: Shirt,
      note: '문짝 분리해서 이사 후 재조립 부탁드립니다.',
      position: { x: 75, y: 25 },
      priority: 'normal'
    },
  ];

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
                      <span
                        className={`px-3 py-1 rounded-full text-xs text-white ${request.type === 'auction' ? 'bg-[#6366F1]' : 'bg-emerald-500'
                          }`}
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        {request.type === 'auction' ? '역경매' : '직접선택'}
                      </span>
                    </div>
                    <h2
                      className="text-[#1E293B] text-xl md:text-2xl"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {request.customer} 고객님의 이사 도면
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
                  {/* 2D/3D 토글 + 도면 뷰어 */}
                  <div className="bg-[#F8FAFC] rounded-xl p-6 border-2 border-[#E2E8F0]">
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
                          onClick={() => setIsZoomed(true)}
                          className="px-4 py-2 bg-white text-[#6366F1] rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] transition-all flex items-center gap-2"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          <ZoomIn className="w-4 h-4" />
                          <span className="hidden md:inline">확대</span>
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-4 py-2 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all flex items-center gap-2"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          <Download className="w-4 h-4" />
                          <span className="hidden md:inline">다운로드</span>
                        </motion.button>
                      </div>
                    </div>

                    {/* 도면 뷰어 */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={viewMode}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="bg-white rounded-xl overflow-hidden border-2 border-[#E2E8F0] aspect-video relative"
                      >
                        {/* 도면 배경 */}
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                          <div className="text-center p-8">
                            {viewMode === '2d' ? (
                              <>
                                <Maximize2 className="w-16 h-16 text-[#6366F1] mx-auto mb-4 opacity-20" />
                                <p
                                  className="text-[#64748B] text-sm"
                                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                >
                                  {request.size} · {request.moveType}
                                </p>
                              </>
                            ) : (
                              <>
                                <Box className="w-16 h-16 text-[#6366F1] mx-auto mb-4 opacity-20" />
                                <p
                                  className="text-[#64748B] text-sm"
                                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                >
                                  3D 인터랙티브 뷰
                                </p>
                              </>
                            )}
                          </div>
                        </div>

                        {/* 도면 위에 메모 마커 표시 */}
                        {furnitureNotes.map((note, index) => {
                          const Icon = note.icon;
                          const isSelected = selectedNote === note.id;

                          return (
                            <div
                              key={note.id}
                              className="absolute"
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
                                className={`relative group ${note.priority === 'high'
                                  ? 'bg-red-500 ring-4 ring-red-500/20'
                                  : 'bg-[#6366F1] ring-4 ring-[#6366F1]/20'
                                  } text-white rounded-full p-2.5 shadow-lg hover:shadow-xl transition-all cursor-pointer z-10`}
                              >
                                <Icon className="w-4 h-4" />
                                {note.priority === 'high' && (
                                  <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5">
                                    <AlertCircle className="w-3 h-3 text-red-500" />
                                  </div>
                                )}
                              </motion.button>

                              {/* 메모 팝오버 */}
                              <AnimatePresence>
                                {isSelected && (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0.9, y: -5 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.9, y: -5 }}
                                    transition={{ duration: 0.15 }}
                                    className="absolute left-1/2 -translate-x-1/2 bottom-full mb-3 w-64 z-20"
                                  >
                                    <div className="bg-white rounded-xl shadow-2xl border-2 border-[#E2E8F0] p-4">
                                      <div className="flex items-start gap-2 mb-2">
                                        <div
                                          className={`p-1.5 rounded-lg ${note.priority === 'high' ? 'bg-red-500' : 'bg-[#6366F1]'
                                            }`}
                                        >
                                          <Icon className="w-3.5 h-3.5 text-white" />
                                        </div>
                                        <div className="flex-1">
                                          <p
                                            className="text-[#1E293B] text-sm mb-1"
                                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                          >
                                            {note.furnitureName}
                                          </p>
                                          {note.priority === 'high' && (
                                            <div className="flex items-center gap-1 mb-2">
                                              <AlertCircle className="w-3 h-3 text-red-500" />
                                              <span
                                                className="text-red-500 text-xs"
                                                style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                              >
                                                중요
                                              </span>
                                            </div>
                                          )}
                                          <p className="text-[#64748B] text-xs leading-relaxed">
                                            {note.note}
                                          </p>
                                        </div>
                                      </div>
                                      {/* 화살표 */}
                                      <div
                                        className={`absolute left-1/2 -translate-x-1/2 top-full w-3 h-3 ${note.priority === 'high' ? 'bg-white' : 'bg-white'
                                          } border-r-2 border-b-2 border-[#E2E8F0] rotate-45 -mt-1.5`}
                                      />
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </motion.div>
                    </AnimatePresence>

                    {/* 메모 안내 */}
                    <div className="mt-4 flex items-center gap-2 text-[#64748B] text-sm">
                      <MessageSquare className="w-4 h-4" />
                      <span>도면 위 아이콘을 클릭하면 고객이 남긴 메모를 확인할 수 있습니다</span>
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

                  {/* 가구별 주의사항 */}
                  {furnitureNotes.length > 0 && (
                    <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                      <h3
                        className="text-[#1E293B] text-lg mb-4"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        가구별 주의사항
                      </h3>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* 일반 메모 */}
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-2 h-2 rounded-full bg-[#6366F1]"></div>
                            <span
                              className="text-[#64748B] text-sm"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              일반 메모
                            </span>
                          </div>
                          <div className="space-y-2.5">
                            {furnitureNotes
                              .filter(note => note.priority !== 'high')
                              .map((noteItem) => {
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
                            {furnitureNotes.filter(note => note.priority !== 'high').length === 0 && (
                              <div className="text-center py-8 text-[#64748B] text-sm">
                                일반 메모가 없습니다
                              </div>
                            )}
                          </div>
                        </div>

                        {/* 중요 메모 */}
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-2 h-2 rounded-full bg-red-500"></div>
                            <span
                              className="text-[#64748B] text-sm"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              중요 메모
                            </span>
                          </div>
                          <div className="space-y-2.5">
                            {furnitureNotes
                              .filter(note => note.priority === 'high')
                              .map((noteItem) => {
                                const Icon = noteItem.icon;

                                return (
                                  <div
                                    key={noteItem.id}
                                    className="flex items-start gap-3 p-3 rounded-xl border bg-red-50 border-red-200 hover:border-red-300 transition-all"
                                  >
                                    <div className="p-1.5 rounded-lg flex-shrink-0 bg-red-500">
                                      <Icon className="w-4 h-4 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 mb-1">
                                        <p
                                          className="text-[#1E293B] text-sm"
                                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                        >
                                          {noteItem.furnitureName}
                                        </p>
                                        <span className="px-1.5 py-0.5 bg-red-500 text-white text-xs rounded flex items-center gap-1 flex-shrink-0">
                                          <AlertCircle className="w-3 h-3" />
                                          중요
                                        </span>
                                      </div>
                                      <p className="text-[#64748B] text-sm leading-relaxed">
                                        {noteItem.note}
                                      </p>
                                    </div>
                                  </div>
                                );
                              })}
                            {furnitureNotes.filter(note => note.priority === 'high').length === 0 && (
                              <div className="text-center py-8 text-[#64748B] text-sm">
                                중요 메모가 없습니다
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 추가 설명 */}
                  <div className="bg-white rounded-xl p-6 border-2 border-[#E2E8F0]">
                    <h3
                      className="text-[#1E293B] text-lg mb-3"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      고객 요청사항
                    </h3>
                    <p className="text-[#64748B] leading-relaxed">
                      {request.description}
                    </p>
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
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 확대 모달 (풀스크린) */}
      {isZoomed && (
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
                    {request.customer} 고객님 · {viewMode === '2d' ? '2D 도면' : '3D 뷰'}
                  </h3>
                  <p className="text-white/70 text-sm">
                    {request.size} · {request.moveType}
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
                    {/* 도면 배경 */}
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                      <div className="text-center p-8">
                        {viewMode === '2d' ? (
                          <>
                            <Maximize2 className="w-24 h-24 text-[#6366F1] mx-auto mb-6 opacity-20" />
                            <p
                              className="text-[#64748B] text-lg"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              {request.size} · {request.moveType}
                            </p>
                            <p className="text-[#64748B] text-sm mt-2">
                              2D 평면도 고해상도 이미지
                            </p>
                          </>
                        ) : (
                          <>
                            <Box className="w-24 h-24 text-[#6366F1] mx-auto mb-6 opacity-20" />
                            <p
                              className="text-[#64748B] text-lg"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              3D 인터랙티브 뷰
                            </p>
                            <p className="text-[#64748B] text-sm mt-2">
                              마우스로 회전하며 살펴보세요
                            </p>
                          </>
                        )}
                      </div>
                    </div>

                    {/* 도면 위에 메모 마커 표시 (확대된 버전) */}
                    {furnitureNotes.map((note) => {
                      const Icon = note.icon;
                      const isSelected = selectedNote === note.id;

                      return (
                        <div
                          key={note.id}
                          className="absolute"
                          style={{
                            left: `${note.position.x}%`,
                            top: `${note.position.y}%`,
                            transform: 'translate(-50%, -50%)'
                          }}
                        >
                          {/* 메모 마커 */}
                          <motion.button
                            whileHover={{ scale: 1.15 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSelectedNote(isSelected ? null : note.id)}
                            className={`relative group ${note.priority === 'high'
                              ? 'bg-red-500 ring-6 ring-red-500/30'
                              : 'bg-[#6366F1] ring-6 ring-[#6366F1]/30'
                              } text-white rounded-full p-3.5 shadow-2xl hover:shadow-3xl transition-all cursor-pointer z-10`}
                          >
                            <Icon className="w-5 h-5" />
                            {note.priority === 'high' && (
                              <div className="absolute -top-1.5 -right-1.5 bg-white rounded-full p-0.5">
                                <AlertCircle className="w-4 h-4 text-red-500" />
                              </div>
                            )}
                          </motion.button>

                          {/* 메모 팝오버 */}
                          <AnimatePresence>
                            {isSelected && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.9, y: -5 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: -5 }}
                                transition={{ duration: 0.15 }}
                                className="absolute left-1/2 -translate-x-1/2 bottom-full mb-4 w-80 z-20"
                              >
                                <div className="bg-white rounded-xl shadow-2xl border-2 border-[#E2E8F0] p-5">
                                  <div className="flex items-start gap-3 mb-2">
                                    <div
                                      className={`p-2 rounded-lg ${note.priority === 'high' ? 'bg-red-500' : 'bg-[#6366F1]'
                                        }`}
                                    >
                                      <Icon className="w-4 h-4 text-white" />
                                    </div>
                                    <div className="flex-1">
                                      <p
                                        className="text-[#1E293B] mb-1"
                                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                      >
                                        {note.furnitureName}
                                      </p>
                                      {note.priority === 'high' && (
                                        <div className="flex items-center gap-1 mb-2">
                                          <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                                          <span
                                            className="text-red-500 text-sm"
                                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                          >
                                            중요
                                          </span>
                                        </div>
                                      )}
                                      <p className="text-[#64748B] text-sm leading-relaxed">
                                        {note.note}
                                      </p>
                                    </div>
                                  </div>
                                  {/* 화살표 */}
                                  <div
                                    className="absolute left-1/2 -translate-x-1/2 top-full w-3 h-3 bg-white border-r-2 border-b-2 border-[#E2E8F0] rotate-45 -mt-1.5"
                                  />
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* 하단 안내 */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/50 to-transparent">
                <div className="flex items-center justify-center gap-3 text-white/90 text-sm">
                  <MessageSquare className="w-4 h-4" />
                  <span>도면 위 아이콘을 클릭하면 가구별 메모를 확인할 수 있습니다</span>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </>
  );
}