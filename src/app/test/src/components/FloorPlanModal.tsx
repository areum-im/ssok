'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Search, Clock, Weight, Package, Layout, Check, ChevronLeft, ChevronRight } from 'lucide-react';

import { FloorPlan } from '../types/floor-plan';
import { Pagination } from './common/Pagination';

interface FloorPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  floorPlans: FloorPlan[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const ITEMS_PER_PAGE = 4;

export function FloorPlanModal({ isOpen, onClose, floorPlans, selectedId, onSelect }: FloorPlanModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [tempSelectedId, setTempSelectedId] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredPlans = floorPlans.filter((plan) =>
    plan.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 페이지네이션 계산
  const totalPages = Math.ceil(filteredPlans.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentPlans = filteredPlans.slice(startIndex, endIndex);

  // 검색어 변경 시 첫 페이지로
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const handleCardClick = (id: string) => {
    setTempSelectedId(id);
  };

  const handleConfirm = () => {
    if (tempSelectedId) {
      onSelect(tempSelectedId);
      onClose();
      setTempSelectedId('');
    }
  };

  const handleCancel = () => {
    onClose();
    setTempSelectedId('');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 배경 오버레이 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />

          {/* 모달 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            onClick={onClose}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-2xl w-full max-w-3xl h-[80vh] flex flex-col overflow-hidden"
            >
              {/* 헤더 */}
              <div className="flex items-center justify-between p-6 border-b border-[#E2E8F0]">
                <div>
                  <h2
                    className="text-2xl text-[#1E293B] mb-1"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    배치도 선택
                  </h2>
                  <p
                    className="text-[#64748B]"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    견적을 요청할 배치도를 선택하세요
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="w-10 h-10 rounded-xl bg-[#F8FAFC] hover:bg-[#E2E8F0] flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-[#64748B]" />
                </button>
              </div>

              {/* 검색바 */}
              <div className="p-6 border-b border-[#E2E8F0]">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#64748B]" />
                  <input
                    type="text"
                    placeholder="배치도 이름으로 검색..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  />
                </div>
              </div>

              {/* 배치도 그리드 */}
              <div className="flex-1 p-6 overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  {currentPlans.map((plan) => (
                    <motion.button
                      key={plan.id}
                      onClick={() => handleCardClick(plan.id)}
                      whileHover={{ y: -4 }}
                      className={`group relative bg-white rounded-xl border-2 overflow-hidden transition-all text-left h-[320px] flex flex-col ${
                        tempSelectedId === plan.id
                          ? 'border-[#6366F1] ring-2 ring-[#6366F1]/20'
                          : 'border-[#E2E8F0] hover:border-[#6366F1]/50'
                      }`}
                    >
                      {/* 선택 표시 */}
                      {tempSelectedId === plan.id && (
                        <div className="absolute top-3 right-3 z-10 w-7 h-7 bg-[#6366F1] rounded-full flex items-center justify-center shadow-lg">
                          <Check className="w-4 h-4 text-white" strokeWidth={3} />
                        </div>
                      )}

                      {/* 썸네일 */}
                      <div className="relative h-40 overflow-hidden bg-[#F8FAFC]">
                        <img
                          src={plan.thumbnail}
                          alt={plan.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                      </div>

                      {/* 정보 */}
                      <div className="p-4">
                        {/* 이름 */}
                        <h3
                          className="text-lg text-[#1E293B] mb-2"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {plan.name}
                        </h3>

                        {/* 생성 날짜 */}
                        <div className="flex items-center gap-2 text-[#64748B] text-sm mb-3">
                          <Clock className="w-3.5 h-3.5" />
                          <span style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            {plan.createdAt}
                          </span>
                        </div>

                        {/* 통계 */}
                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-[#F8FAFC] rounded-lg px-2.5 py-1.5">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <Weight className="w-3.5 h-3.5 text-[#6366F1]" />
                              <span
                                className="text-[#64748B] text-xs"
                                style={{ fontFamily: 'GmarketSans, sans-serif' }}
                              >
                                무게
                              </span>
                            </div>
                            <p
                              className="text-sm text-[#1E293B]"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              {plan.totalWeight} CBM
                            </p>
                          </div>
                          <div className="bg-[#F8FAFC] rounded-lg px-2.5 py-1.5">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <Package className="w-3.5 h-3.5 text-[#6366F1]" />
                              <span
                                className="text-[#64748B] text-xs"
                                style={{ fontFamily: 'GmarketSans, sans-serif' }}
                              >
                                아이템
                              </span>
                            </div>
                            <p
                              className="text-sm text-[#1E293B]"
                              style={{ fontFamily: 'GmarketSans, sans-serif' }}
                            >
                              {plan.itemCount}개
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  ))}

                  {/* 새 배치도 만들기 카드 */}
                  <motion.button
                    onClick={() => {
                      window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'floor-plan' } }));
                      onClose();
                    }}
                    whileHover={{ y: -4 }}
                    className="group relative bg-gradient-to-br from-[#6366F1]/5 to-[#8B5CF6]/5 rounded-xl border-2 border-dashed border-[#6366F1]/30 hover:border-[#6366F1] transition-all h-[320px]"
                  >
                    <div className="h-full flex flex-col items-center justify-center p-6">
                      <div className="w-16 h-16 rounded-xl bg-[#6366F1]/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                        <Layout className="w-8 h-8 text-[#6366F1]" />
                      </div>
                      <h3
                        className="text-lg text-[#1E293B] mb-1"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        새 배치도 만들기
                      </h3>
                      <p
                        className="text-[#64748B] text-center text-sm"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        3D 도면 생성하기
                      </p>
                    </div>
                  </motion.button>
                </div>

                {/* 검색 결과 없음 */}
                {filteredPlans.length === 0 && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 rounded-xl bg-[#F8FAFC] flex items-center justify-center mx-auto mb-4">
                      <Search className="w-8 h-8 text-[#64748B]" />
                    </div>
                    <p
                      className="text-[#64748B]"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      검색 결과가 없습니다
                    </p>
                  </div>
                )}
              </div>

              {/* 페이지네이션 및 버튼 영역 */}
              <div className="p-6 border-t border-[#E2E8F0] flex items-center justify-between">
                <div>
                  <p
                    className="text-[#1E293B]"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {tempSelectedId ? '1개 선택됨' : '선택된 배치도 없음'}
                  </p>
                  <p className="text-[#64748B] text-sm">
                    1개의 배치도를 선택하세요
                  </p>
                </div>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
                <button
                  onClick={handleConfirm}
                  disabled={!tempSelectedId}
                  className={`px-8 py-3 rounded-xl transition-all ${
                    tempSelectedId
                      ? 'bg-[#6366F1] text-white hover:bg-[#5558E3]'
                      : 'bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                  }`}
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  선택 완료
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}