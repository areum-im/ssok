"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search, Clock, Weight, Package, Check } from "lucide-react";

// --- Interface Definitions ---
interface Layout {
  id: string;
  name: string;
  thumbnail?: string;
  type?: string;
  area?: string;
  createdAt?: string;
  description?: string | null;
  thumbnailImage?: string | null;
  createdDate?: string;
  layoutData?: string;
}

interface EnhancedLayout extends Layout {
  totalVolume: number;
  itemCount: number;
}

interface LayoutSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  layouts: Layout[];
  selectedLayoutId: string;
  onSelectLayout: (layoutId: string) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onClearSelection?: () => void;
}

// --- Utility Functions ---
const calculateLayoutStats = (
  layoutData?: string
): { totalVolume: number; itemCount: number } => {
  if (!layoutData) return { totalVolume: 0, itemCount: 0 };

  try {
    const data = JSON.parse(layoutData);
    // 1. Improved extraction logic (Merge Active & Disposed)
    // - Active items are in 'store.furniture' (or 'placedItems')
    // - Disposed items are removed from canvas, so they ONLY exist in 'inventory' with status='disposed'

    let activeItems: any[] = [];
    if (Array.isArray(data)) {
      activeItems = data;
    } else {
      activeItems =
        data.store?.furniture ||
        data.furniture ||
        data.placedItems ||
        data.items ||
        data.objects ||
        [];
    }

    // Extract disposed items from inventory if available
    let disposedInventoryItems: any[] = [];
    if (data.inventory && Array.isArray(data.inventory)) {
      disposedInventoryItems = data.inventory.filter((item: any) =>
        item.status === 'disposed' ||
        item.status === 'dispose' ||
        item.disposed === true ||
        item.isDisposed === true
      );
    }

    // Merge lists (Active + Disposed)
    const allItems = [...activeItems];
    const activeIds = new Set(activeItems.map((i: any) => i.id));

    disposedInventoryItems.forEach((item) => {
      if (item.id && !activeIds.has(item.id)) {
        allItems.push(item);
      }
    });

    let totalVolume = 0;

    // Filter items to take (exclude disposed and new)
    const itemsToTake = allItems.filter((item: any) => {
      const isDisposed =
        item.status === "disposed" ||
        item.status === "dispose" ||
        item.disposed === true ||
        item.isDisposed === true;

      const isNew =
        item.status === "new" ||
        item.isNew === true;

      return !isDisposed && !isNew;
    });

    itemsToTake.forEach((item: any) => {
      // Helper to normalize units to meters
      const normalizeToMeters = (val: number) => {
        if (val > 500) return val / 1000; // Assume mm
        if (val >= 10) return val / 100;  // Assume cm
        return val; // Assume m
      };

      let volume = 0;
      // New format: direct width, depth, height (cm units)
      if (typeof item.width === 'number' && typeof item.depth === 'number' && typeof item.height === 'number') {
        const width = normalizeToMeters(item.width);
        const height = normalizeToMeters(item.height);
        const depth = normalizeToMeters(item.depth);
        volume = (width * height * depth);
      }
      // Old format with dimensions object
      else if (item.dimensions) {
        let w = 0, h = 0, d = 0;
        if (Array.isArray(item.dimensions)) {
          w = item.dimensions[0]; h = item.dimensions[1]; d = item.dimensions[2];
        } else {
          w = item.dimensions.width; h = item.dimensions.height; d = item.dimensions.depth;
        }
        w = normalizeToMeters(w);
        h = normalizeToMeters(h);
        d = normalizeToMeters(d);
        volume = w * h * d;
      }

      totalVolume += volume;
    });

    return {
      totalVolume: parseFloat(totalVolume.toFixed(1)),
      itemCount: itemsToTake.length,
    };
  } catch (error) {
    console.error("Failed to parse layoutData:", error);
    return { totalVolume: 0, itemCount: 0 };
  }
};

const formatDate = (dateString: string | undefined): string => {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  } catch {
    return "";
  }
};

const ITEMS_PER_PAGE = 4;

// --- Component ---
export default function LayoutSelectModal({
  isOpen,
  onClose,
  layouts,
  selectedLayoutId,
  onSelectLayout,
  searchQuery: propSearchQuery,
  onSearchChange,
  onClearSelection,
}: LayoutSelectModalProps) {
  const [localSearchQuery, setLocalSearchQuery] = useState("");
  const [tempSelectedId, setTempSelectedId] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);

  const searchQuery =
    propSearchQuery !== undefined ? propSearchQuery : localSearchQuery;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (onSearchChange) {
      onSearchChange(newValue);
    } else {
      setLocalSearchQuery(newValue);
    }
  };

  // Layout Stats Calculation
  const enhancedLayouts: EnhancedLayout[] = useMemo(() => {
    return layouts.map((layout) => {
      const stats = calculateLayoutStats(layout.layoutData);
      return {
        ...layout,
        totalVolume: stats.totalVolume,
        itemCount: stats.itemCount,
      };
    });
  }, [layouts]);

  // Layout Filtering
  const filteredPlans = enhancedLayouts.filter((plan) =>
    plan.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredPlans.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentPlans = filteredPlans.slice(startIndex, endIndex);

  // Reset to first page when search changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const handleCardClick = (id: string) => {
    setTempSelectedId(id);
  };

  const handleConfirm = () => {
    if (tempSelectedId) {
      onSelectLayout(tempSelectedId);
      onClose();
      setTempSelectedId("");
      if (!onSearchChange) setLocalSearchQuery("");
    }
  };

  const handleCancel = () => {
    onClose();
    setTempSelectedId("");
    if (!onSearchChange) setLocalSearchQuery("");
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
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    배치도 선택
                  </h2>
                  <p
                    className="text-[#64748B]"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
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
                    onChange={handleSearchChange}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-[#E2E8F0] focus:border-[#6366F1] focus:outline-none transition-colors"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  />
                </div>
              </div>

              {/* 배치도 그리드 */}
              <div className="flex-1 p-6 overflow-y-auto">
                {currentPlans.length > 0 ? (
                  <div className="grid grid-cols-2 gap-4">
                    {currentPlans.map((plan) => (
                      <motion.button
                        key={plan.id}
                        onClick={() => handleCardClick(plan.id)}
                        whileHover={{ y: -4 }}
                        className={`group relative bg-white rounded-xl border-2 overflow-hidden transition-all text-left h-[320px] flex flex-col ${tempSelectedId === plan.id
                            ? "border-[#6366F1] ring-2 ring-[#6366F1]/20"
                            : "border-[#E2E8F0] hover:border-[#6366F1]/50"
                          }`}
                      >
                        {/* 선택 표시 */}
                        {tempSelectedId === plan.id && (
                          <div className="absolute top-3 right-3 z-10 w-7 h-7 bg-[#6366F1] rounded-full flex items-center justify-center shadow-lg">
                            <Check
                              className="w-4 h-4 text-white"
                              strokeWidth={3}
                            />
                          </div>
                        )}

                        {/* 썸네일 */}
                        <div className="relative h-40 overflow-hidden bg-[#F8FAFC]">
                          <img
                            src={
                              plan.thumbnail ||
                              plan.thumbnailImage ||
                              "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=400&h=300&fit=crop"
                            }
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
                            style={{ fontFamily: "GmarketSans, sans-serif" }}
                          >
                            {plan.name}
                          </h3>

                          {/* 생성 날짜 */}
                          <div className="flex items-center gap-2 text-[#64748B] text-sm mb-3">
                            <Clock className="w-3.5 h-3.5" />
                            <span
                              style={{ fontFamily: "GmarketSans, sans-serif" }}
                            >
                              {formatDate(plan.createdDate || plan.createdAt)}
                            </span>
                          </div>

                          {/* 통계 */}
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-[#F8FAFC] rounded-lg px-2.5 py-1.5">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <Weight className="w-3.5 h-3.5 text-[#6366F1]" />
                                <span
                                  className="text-[#64748B] text-xs"
                                  style={{
                                    fontFamily: "GmarketSans, sans-serif",
                                  }}
                                >
                                  무게
                                </span>
                              </div>
                              <p
                                className="text-sm text-[#1E293B]"
                                style={{
                                  fontFamily: "GmarketSans, sans-serif",
                                }}
                              >
                                {plan.totalVolume} CBM
                              </p>
                            </div>
                            <div className="bg-[#F8FAFC] rounded-lg px-2.5 py-1.5">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <Package className="w-3.5 h-3.5 text-[#6366F1]" />
                                <span
                                  className="text-[#64748B] text-xs"
                                  style={{
                                    fontFamily: "GmarketSans, sans-serif",
                                  }}
                                >
                                  아이템
                                </span>
                              </div>
                              <p
                                className="text-sm text-[#1E293B]"
                                style={{
                                  fontFamily: "GmarketSans, sans-serif",
                                }}
                              >
                                {plan.itemCount}개
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 rounded-xl bg-[#F8FAFC] flex items-center justify-center mx-auto mb-4">
                      <Search className="w-8 h-8 text-[#64748B]" />
                    </div>
                    <p
                      className="text-[#64748B]"
                      style={{ fontFamily: "GmarketSans, sans-serif" }}
                    >
                      검색 결과가 없습니다
                    </p>
                  </div>
                )}
              </div>

              {/* 푸터 */}
              <div className="p-6 border-t border-[#E2E8F0] flex items-center justify-between">
                <div>
                  <p
                    className="text-[#1E293B]"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    {tempSelectedId ? "1개 선택됨" : "선택된 배치도 없음"}
                  </p>
                  <p className="text-[#64748B] text-sm">
                    1개의 배치도를 선택하세요
                  </p>
                </div>

                {/* 페이지네이션 */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${currentPage === 1
                        ? "text-[#CBD5E1] cursor-not-allowed"
                        : "text-[#64748B] hover:bg-[#F8FAFC]"
                      }`}
                  >
                    ‹
                  </button>
                  <span
                    className="text-[#1E293B] text-sm px-2"
                    style={{ fontFamily: "GmarketSans, sans-serif" }}
                  >
                    {currentPage} / {totalPages || 1}
                  </span>
                  <button
                    onClick={() =>
                      setCurrentPage(Math.min(totalPages, currentPage + 1))
                    }
                    disabled={currentPage === totalPages || totalPages === 0}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${currentPage === totalPages || totalPages === 0
                        ? "text-[#CBD5E1] cursor-not-allowed"
                        : "text-[#64748B] hover:bg-[#F8FAFC]"
                      }`}
                  >
                    ›
                  </button>
                </div>

                <button
                  onClick={handleConfirm}
                  disabled={!tempSelectedId}
                  className={`px-8 py-3 rounded-xl transition-all ${tempSelectedId
                      ? "bg-[#6366F1] text-white hover:bg-[#5558E3]"
                      : "bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed"
                    }`}
                  style={{ fontFamily: "GmarketSans, sans-serif" }}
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
