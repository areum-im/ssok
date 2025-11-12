'use client';

import React from 'react';
import { Box, Search } from 'lucide-react';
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
}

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
  const filteredLayouts = layouts.filter(layout =>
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
                  className={`relative rounded-xl overflow-hidden cursor-pointer border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group ${
                    selectedLayoutId === layout.id
                      ? 'border-primary shadow-lg'
                      : 'border-input hover:border-primary/50'
                  }`}
                >
                  {/* 썸네일 */}
                  <div className="relative aspect-video overflow-hidden bg-muted">
                    <img
                      src={layout.thumbnail || layout.thumbnailImage || 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=400&h=300&fit=crop'}
                      alt={layout.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {selectedLayoutId === layout.id && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center animate-in zoom-in-0 duration-200">
                          <svg
                            className="w-7 h-7 text-primary-foreground"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={3}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 정보 */}
                  <div className="p-4 bg-card">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-foreground">{layout.name}</h3>
                      <Box className="w-5 h-5 text-primary flex-shrink-0" />
                    </div>
                    <div className="flex items-center gap-3 text-muted">
                      <span className="px-2 py-0.5 bg-primary/10 text-primary rounded text-xs">
                        {layout.type}
                      </span>
                      <span className="text-xs">{layout.area}</span>
                      <span className="text-xs">•</span>
                      <span className="text-xs">{layout.createdAt}</span>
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
