'use client';

import React, { useState } from 'react';
import { Search, MapPin, FileText } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';

interface FloorplanSearchModalProps {
  onSelectFloorplan: () => void;
}

// TODO: 실제 데이터는 API에서 가져와야 함
const SAMPLE_FLOORPLANS = [
  {
    id: 1,
    address: '서울시 강남구 역삼동 123-45',
    imageUrl: '/placeholder-floorplan.png',
    lat: 37.5665,
    lng: 126.9780
  },
  {
    id: 2,
    address: '서울시 서초구 서초동 678-90',
    imageUrl: '/placeholder-floorplan.png',
    lat: 37.4833,
    lng: 127.0322
  }
];

export default function FloorplanSearchModal({ onSelectFloorplan }: FloorplanSearchModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFloorplan, setSelectedFloorplan] = useState<any>(null);

  const handleSearch = () => {
    // TODO: 실제 검색 로직 구현
    console.log('검색:', searchQuery);
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center z-50 p-4">
      <div className="absolute inset-0 bg-black/30" />

      <SSoKCard className="relative w-full max-w-4xl h-[600px] p-6 flex flex-col">
        <h2 className="text-2xl mb-4">도면 검색</h2>

        {/* 검색바 */}
        <div className="flex gap-2 mb-6">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="이사 갈 집 주소를 입력하세요 (예: 서울시 강남구 역삼동)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full px-4 py-3 pl-10 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
          </div>
          <SSoKButton variant="primary" onClick={handleSearch}>
            검색
          </SSoKButton>
        </div>

        {/* 지도 + 도면 목록 */}
        <div className="flex-1 grid grid-cols-2 gap-4 overflow-hidden">
          {/* 지도 영역 */}
          <div className="rounded-xl border border-border bg-accent/20 flex items-center justify-center">
            <div className="text-center text-muted">
              <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">지도 영역</p>
              <p className="text-xs mt-1">TODO: 카카오맵/네이버맵 API 연동</p>
            </div>
          </div>

          {/* 도면 목록 */}
          <div className="space-y-3 overflow-y-auto">
            <h3 className="text-sm text-muted mb-3">검색된 도면 ({SAMPLE_FLOORPLANS.length}개)</h3>
            {SAMPLE_FLOORPLANS.map((floorplan) => (
              <SSoKCard
                key={floorplan.id}
                className={`p-4 cursor-pointer transition-all ${
                  selectedFloorplan?.id === floorplan.id
                    ? 'border-2 border-primary bg-primary/5'
                    : 'hover:shadow-lg'
                }`}
                onClick={() => setSelectedFloorplan(floorplan)}
              >
                <div className="flex items-start gap-3">
                  <div className="w-20 h-20 rounded-lg bg-accent/30 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-8 h-8 text-muted" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start gap-2 mb-2">
                      <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm">{floorplan.address}</p>
                    </div>
                  </div>
                </div>
              </SSoKCard>
            ))}
          </div>
        </div>

        {/* 선택된 도면 정보 및 버튼 */}
        {selectedFloorplan && (
          <div className="mt-4 p-4 rounded-xl bg-primary/10 border border-primary/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted mb-1">선택된 주소</p>
                <p className="text-base">{selectedFloorplan.address}</p>
              </div>
              <SSoKButton variant="primary" onClick={onSelectFloorplan}>
                이 도면으로 가구 배치하기
              </SSoKButton>
            </div>
          </div>
        )}
      </SSoKCard>
    </div>
  );
}
