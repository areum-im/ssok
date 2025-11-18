// src/app/review/components/RegionFilterModal.tsx
import React, { useState } from 'react';
import { X, Search } from 'lucide-react';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { REGION_DATA } from '@/app/partners/constants/partnerConstants';

interface RegionFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (region: string | null) => void;
}

export function RegionFilterModal({ isOpen, onClose, onApply }: RegionFilterModalProps) {
  const [tempSelectedRegion, setTempSelectedRegion] = useState('전체');
  const [tempSelectedSubRegion, setTempSelectedSubRegion] = useState('전체');
  const [regionSearchQuery, setRegionSearchQuery] = useState('');

  const handleApply = () => {
    if (tempSelectedRegion === '전체') {
      onApply(null);
    } else {
      const region = tempSelectedSubRegion && tempSelectedSubRegion !== '전체'
        ? `${tempSelectedRegion} ${tempSelectedSubRegion}`
        : tempSelectedRegion;
      onApply(region);
    }
    onClose();
  };

  const handleReset = () => {
    setTempSelectedRegion('전체');
    setTempSelectedSubRegion('전체');
    setRegionSearchQuery('');
  };

  const filteredRegionData = Object.entries(REGION_DATA).filter(([province, data]) => {
    const searchLower = regionSearchQuery.toLowerCase();
    const provinceMatch = province.toLowerCase().includes(searchLower);
    const subRegionMatch = data.subRegions.some(sub => sub.toLowerCase().includes(searchLower));
    return provinceMatch || subRegionMatch;
  });

  if (!isOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 z-40 bg-black/30" 
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div 
          className="fixed sm:absolute bottom-0 sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 bg-card border-t sm:border border-border/30 rounded-t-2xl sm:rounded-xl shadow-2xl sm:shadow-lg w-full sm:w-[480px] h-[60vh] sm:h-[400px] z-20 animate-in slide-in-from-bottom sm:slide-in-from-top-2 fade-in duration-300 sm:duration-200 flex flex-col pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm:hidden flex justify-center pt-2 pb-1 flex-shrink-0">
            <div className="w-10 h-1 bg-border/50 rounded-full" />
          </div>

          <div className="p-4 sm:p-4 border-b border-border/30 flex-shrink-0">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-foreground">지역</h3>
              <button 
                onClick={onClose}
                className="sm:hidden w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-muted" />
              </button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="text"
                placeholder="지역 검색"
                value={regionSearchQuery}
                onChange={(e) => setRegionSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border/30 rounded-xl text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-1 overflow-hidden min-h-0">
            <div className="w-2/5 sm:w-1/2 border-r border-border/30 overflow-y-auto">
              <button
                onClick={() => {
                  setTempSelectedRegion('전체');
                  setTempSelectedSubRegion('전체');
                }}
                className={`w-full text-left px-3 sm:px-4 py-2.5 sm:py-3 hover:bg-accent transition-colors flex items-center gap-2 ${
                  tempSelectedRegion === '전체' ? 'bg-accent' : ''
                }`}
              >
                <span className="text-lg sm:text-xl">🌏</span>
                <span className="text-foreground text-sm sm:text-base">전체</span>
              </button>
              {filteredRegionData.map(([province, data]) => (
                <button
                  key={province}
                  onClick={() => {
                    setTempSelectedRegion(province);
                    setTempSelectedSubRegion('전체');
                  }}
                  className={`w-full text-left px-3 sm:px-4 py-2.5 sm:py-3 hover:bg-accent transition-colors flex items-center gap-2 ${
                    tempSelectedRegion === province ? 'bg-accent' : ''
                  }`}
                >
                  <span className="text-lg sm:text-xl">{data.emoji}</span>
                  <span className="text-foreground text-sm sm:text-base">{province}</span>
                </button>
              ))}
            </div>

            <div className="w-3/5 sm:w-1/2 p-3 overflow-y-auto">
              {tempSelectedRegion === '전체' ? (
                <div className="text-center text-muted py-8 text-sm">
                  시/도를 선택해주세요
                </div>
              ) : (
                <div className="space-y-1.5">
                  <button
                    onClick={() => setTempSelectedSubRegion('전체')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      tempSelectedSubRegion === '전체'
                        ? 'bg-primary text-white'
                        : 'bg-accent text-foreground hover:bg-accent/80'
                    }`}
                  >
                    전체
                  </button>
                  {REGION_DATA[tempSelectedRegion as keyof typeof REGION_DATA]?.subRegions
                    .filter(sub => 
                      regionSearchQuery === '' || 
                      sub.toLowerCase().includes(regionSearchQuery.toLowerCase())
                    )
                    .map((subRegion) => (
                      <button
                        key={subRegion}
                        onClick={() => setTempSelectedSubRegion(subRegion)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                          tempSelectedSubRegion === subRegion
                            ? 'bg-primary text-white'
                            : 'bg-accent text-foreground hover:bg-accent/80'
                        }`}
                      >
                        {subRegion}
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-3 border-t border-border/30 flex justify-between gap-3 flex-shrink-0 bg-card">
            <SSoKButton
              variant="ghost"
              onClick={handleReset}
              className="text-sm text-muted flex-1"
            >
              초기화
            </SSoKButton>
            <SSoKButton
              variant="primary"
              onClick={handleApply}
              className="text-sm flex-1"
            >
              적용
            </SSoKButton>
          </div>
        </div>
      </div>
    </>
  );
}
