'use client';

import React, { useMemo } from 'react';
import { Box, Search, Clock, Weight, Package, Check } from 'lucide-react';
import { SSoKModal } from '@/components/design-system/SSoKModal';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKInput } from '@/components/design-system/SSoKInput';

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
  totalWeight: number;
  itemCount: number;
}

// Calculate weight and item count from layoutData
const calculateLayoutStats = (layoutData?: string): { totalWeight: number; itemCount: number } => {
  if (!layoutData) return { totalWeight: 0, itemCount: 0 };

  try {
    const data = JSON.parse(layoutData);
    const items = data.items || data.objects || [];

    let totalWeight = 0;
    items.forEach((item: any) => {
      if (item.dimensions) {
        const { width = 0, height = 0, depth = 0 } = item.dimensions;
        // Calculate volume in CBM (cubic meters)
        const volume = (width * height * depth) / 1000000; // Convert from mm³ to m³
        totalWeight += volume;
      }
    });

    return {
      totalWeight: parseFloat(totalWeight.toFixed(2)),
      itemCount: items.length
    };
  } catch (error) {
    console.error('Failed to parse layoutData:', error);
    return { totalWeight: 0, itemCount: 0 };
  }
};

interface LayoutSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  layouts: Layout[];
  selectedLayoutId: string;
  onSelectLayout: (layoutId: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onClearSelection: () => void;
}

export default function LayoutSelectModal({
  isOpen,
  onClose,
  layouts,
  selectedLayoutId,
  onSelectLayout,
  searchQuery,
  onSearchChange,
  onClearSelection
}: LayoutSelectModalProps) {
  // Transform layouts to include calculated stats
  const enhancedLayouts: EnhancedLayout[] = useMemo(() => {
    return layouts.map(layout => {
      const stats = calculateLayoutStats(layout.layoutData);
      return {
        ...layout,
        totalWeight: stats.totalWeight,
        itemCount: stats.itemCount
      };
    });
  }, [layouts]);

  const filteredLayouts = enhancedLayouts.filter(layout =>
    layout.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleConfirm = () => {
    onClose();
    onSearchChange('');
  };

  const handleClearAndClose = () => {
    onClearSelection();
    onClose();
    onSearchChange('');
  };

  return (
    <SSoKModal
      isOpen={isOpen}
      onClose={onClose}
      title="3D 배치 선택"
    >
      <div className="space-y-6">
        <div className="relative">
          <SSoKInput
            label="배치 검색"
            name="layoutSearchQuery"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="배치 이름을 입력하세요"
          />
          <Search className="absolute right-4 top-11 w-5 h-5 text-muted pointer-events-none" />
        </div>

        {/* 고정 높이의 스크롤 영역 */}
        <div className="h-[500px] overflow-y-auto pr-2 -mr-2">
          {filteredLayouts.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {filteredLayouts.map((layout) => (
                <div
                  key={layout.id}
                  onClick={() => onSelectLayout(layout.id)}
                  className={`relative rounded-xl overflow-hidden cursor-pointer border-2 transition-all duration-300 hover:-translate-y-4 hover:shadow-xl group h-[320px] flex flex-col ${
                    selectedLayoutId === layout.id
                      ? 'border-[#6366F1] ring-2 ring-[#6366F1]/20'
                      : 'border-[#E2E8F0] hover:border-[#6366F1]/50'
                  }`}
                >
                  {/* 선택 표시 */}
                  {selectedLayoutId === layout.id && (
                    <div className="absolute top-3 right-3 z-10 w-7 h-7 bg-[#6366F1] rounded-full flex items-center justify-center shadow-lg">
                      <Check className="w-4 h-4 text-white" strokeWidth={3} />
                    </div>
                  )}

                  {/* 썸네일 */}
                  <div className="relative h-40 overflow-hidden bg-[#F8FAFC]">
                    <img
                      src={layout.thumbnail || layout.thumbnailImage || 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=400&h=300&fit=crop'}
                      alt={layout.name}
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
                      {layout.name}
                    </h3>

                    {/* 생성 날짜 */}
                    <div className="flex items-center gap-2 text-[#64748B] text-sm mb-3">
                      <Clock className="w-3.5 h-3.5" />
                      <span style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {layout.createdAt || new Date(layout.createdDate || '').toLocaleDateString()}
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
                          {layout.totalWeight} CBM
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
                          {layout.itemCount}개
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Box className="w-16 h-16 text-muted/30 mb-4" />
              <p className="text-foreground mb-2">검색 결과가 없습니다</p>
              <p className="text-muted text-sm">다른 키워드로 검색해보세요</p>
            </div>
          )}
        </div>

        {/* 선택된 배치 수 표시 */}
        {selectedLayoutId && (
          <div className="bg-primary/10 rounded-xl p-4 text-center">
            <p className="text-primary">
              <span className="font-semibold">1개</span> 배치 선택됨
            </p>
          </div>
        )}

        {/* 모달 버튼 */}
        <div className="flex gap-3 justify-end pt-4 border-t border-border/30">
          {selectedLayoutId ? (
            <>
              <SSoKButton
                type="button"
                variant="ghost"
                onClick={handleClearAndClose}
              >
                선택 안함
              </SSoKButton>
              <SSoKButton
                type="button"
                variant="primary"
                onClick={handleConfirm}
              >
                선택 완료
              </SSoKButton>
            </>
          ) : (
            <SSoKButton
              type="button"
              variant="ghost"
              onClick={() => {
                onClose();
                onSearchChange('');
              }}
            >
              닫기
            </SSoKButton>
          )}
        </div>
      </div>
    </SSoKModal>
  );
}
