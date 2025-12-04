import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Search, Star, MapPin, Truck, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Pagination } from './common/Pagination';

interface Company {
  id: string;
  name: string;
  rating: number;
  reviewCount: number;
  location: string;
  experience: string;
  completedMoves: number;
  specialties: string[];
  thumbnail: string;
}

interface CompanySelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  companies: Company[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
}

const ITEMS_PER_PAGE = 4;

export function CompanySelectModal({ isOpen, onClose, companies, selectedIds, onToggleSelect }: CompanySelectModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredCompanies = companies.filter((company) =>
    company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    company.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 페이지네이션 계산
  const totalPages = Math.ceil(filteredCompanies.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentCompanies = filteredCompanies.slice(startIndex, endIndex);

  // 색어 변경 시 첫 페이지로
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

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
                    업체 선택
                  </h2>
                  <p
                    className="text-[#64748B]"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    견적을 받을 업체를 선택하세요 (최대 5개)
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
                    placeholder="업체 이름 또는 지역으로 검색..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  />
                </div>
              </div>

              {/* 업체 리스트 */}
              <div className="flex-1 p-6 overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  {currentCompanies.map((company) => {
                    const isSelected = selectedIds.includes(company.id);
                    const canSelect = selectedIds.length < 5 || isSelected;

                    return (
                      <motion.button
                        key={company.id}
                        onClick={() => canSelect && onToggleSelect(company.id)}
                        whileHover={canSelect ? { y: -4 } : {}}
                        disabled={!canSelect}
                        className={`group relative bg-white rounded-xl border-2 overflow-hidden transition-all text-left h-[320px] flex flex-col ${
                          isSelected
                            ? 'border-[#6366F1] ring-2 ring-[#6366F1]/20'
                            : canSelect
                            ? 'border-[#E2E8F0] hover:border-[#6366F1]/50'
                            : 'border-[#E2E8F0] opacity-50 cursor-not-allowed'
                        }`}
                      >
                        {/* 선택 표시 */}
                        {isSelected && (
                          <div className="absolute top-3 right-3 z-10 w-7 h-7 bg-[#6366F1] rounded-full flex items-center justify-center shadow-lg">
                            <Check className="w-4 h-4 text-white" strokeWidth={3} />
                          </div>
                        )}

                        {/* 썸네일 */}
                        <div className="relative h-40 overflow-hidden bg-[#F8FAFC]">
                          <img
                            src={company.thumbnail}
                            alt={company.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                        </div>

                        {/* 정보 */}
                        <div className="p-4 flex-1 flex flex-col">
                          {/* 이름 */}
                          <h3
                            className="text-lg text-[#1E293B] mb-2"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            {company.name}
                          </h3>

                          {/* 평점 */}
                          <div className="flex items-center gap-2 mb-3">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                              <span
                                className="text-sm text-[#1E293B]"
                                style={{ fontFamily: 'GmarketSans, sans-serif' }}
                              >
                                {company.rating}
                              </span>
                            </div>
                            <span className="text-[#64748B] text-sm">
                              ({company.reviewCount})
                            </span>
                          </div>

                          {/* 위치 & 경력 */}
                          <div className="space-y-2 mt-auto">
                            <div className="flex items-center gap-2 text-[#64748B] text-sm">
                              <MapPin className="w-3.5 h-3.5" />
                              <span style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                {company.location}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[#64748B] text-sm">
                              <Truck className="w-3.5 h-3.5" />
                              <span style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                {company.experience} · {company.completedMoves}건
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {/* 검색 결과 없음 */}
                {filteredCompanies.length === 0 && (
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

              {/* 페이지네이션 */}
              <div className="p-6 border-t border-[#E2E8F0] flex items-center justify-between">
                <div>
                  <p
                    className="text-[#1E293B]"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {selectedIds.length}개 선택됨
                  </p>
                  <p className="text-[#64748B] text-sm">
                    최대 5개까지 선택 가능
                  </p>
                </div>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
                <button
                  onClick={onClose}
                  disabled={selectedIds.length === 0}
                  className={`px-8 py-3 rounded-xl transition-all ${
                    selectedIds.length > 0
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