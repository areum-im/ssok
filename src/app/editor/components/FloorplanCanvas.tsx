'use client';

import React from 'react';
import { Sofa, Bed, Armchair, Lamp, Layout, ChevronLeft, ChevronRight } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { useEditorStore } from '@/store/editorStore';
import Canvas2D from './Canvas2D';
import Canvas3D from './Canvas3D';

interface FloorplanCanvasProps {
  mode: 'search' | 'upload' | 'draw';
}

// 가구 카테고리
const FURNITURE_CATEGORIES = [
  {
    id: 'living',
    name: '거실',
    icon: Sofa,
    items: [
      { id: 'sofa', name: '소파', icon: Sofa },
      { id: 'tv-stand', name: 'TV 거치대', icon: Layout },
      { id: 'coffee-table', name: '커피 테이블', icon: Layout },
    ]
  },
  {
    id: 'bedroom',
    name: '침실',
    icon: Bed,
    items: [
      { id: 'bed', name: '침대', icon: Bed },
      { id: 'wardrobe', name: '옷장', icon: Layout },
      { id: 'nightstand', name: '협탁', icon: Lamp },
    ]
  },
  {
    id: 'study',
    name: '서재',
    icon: Armchair,
    items: [
      { id: 'desk', name: '책상', icon: Layout },
      { id: 'chair', name: '의자', icon: Armchair },
      { id: 'bookshelf', name: '책장', icon: Layout },
    ]
  }
];

export default function FloorplanCanvas({ mode }: FloorplanCanvasProps) {
  const { viewMode, setViewMode } = useEditorStore();
  const [selectedCategory, setSelectedCategory] = React.useState('living');
  const [isLibraryOpen, setIsLibraryOpen] = React.useState(true);

  return (
    <div className="w-full h-full flex">
      {/* 좌측: 가구 라이브러리 (접기/펼치기 가능) */}
      <div
        className={`bg-card border-r border-border flex flex-col transition-all duration-300 ease-in-out relative ${isLibraryOpen ? 'w-80' : 'w-0'
          }`}
      >
        <div className={`flex flex-col h-full ${isLibraryOpen ? 'opacity-100' : 'opacity-0 overflow-hidden'}`}>
          <div className="p-4 border-b border-border">
            <h3 className="text-lg mb-1">가구 라이브러리</h3>
            <p className="text-xs text-muted">드래그하여 도면에 배치하세요</p>
          </div>

          {/* 카테고리 탭 */}
          <div className="flex border-b border-border">
            {FURNITURE_CATEGORIES.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex-1 flex flex-col items-center gap-1 py-3 transition-colors ${selectedCategory === category.id
                    ? 'bg-primary/10 text-primary border-b-2 border-primary'
                    : 'hover:bg-accent text-muted'
                    }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs">{category.name}</span>
                </button>
              );
            })}
          </div>

          {/* 가구 목록 */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {FURNITURE_CATEGORIES.find(c => c.id === selectedCategory)?.items.map((item) => {
              const ItemIcon = item.icon;
              return (
                <SSoKCard
                  key={item.id}
                  className="p-3 cursor-move hover:shadow-lg transition-all"
                  draggable
                  onDragStart={(e) => {
                    console.log('Drag started for:', item.name); // Debug log
                    e.dataTransfer.setData('furnitureId', item.id);
                    e.dataTransfer.setData('furnitureName', item.name);
                  }}
                  onClick={() => console.log('Clicked furniture:', item.name)} // Debug log
                >
                  <div className="flex items-center gap-3 pointer-events-none"> {/* Prevent children from blocking drag? */}
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <ItemIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm">{item.name}</p>
                      <p className="text-xs text-muted">드래그하여 배치</p>
                    </div>
                  </div>
                </SSoKCard>
              );
            })}
          </div>
        </div>

        {/* 접기/펼치기 버튼 */}
        <button
          onClick={() => setIsLibraryOpen(!isLibraryOpen)}
          className="absolute top-1/2 -right-3 transform -translate-y-1/2 bg-card border border-border rounded-full p-1 shadow-md hover:bg-accent z-10"
          title={isLibraryOpen ? "라이브러리 접기" : "라이브러리 펼치기"}
        >
          {isLibraryOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>

      {/* 중앙: 캔버스 영역 */}
      <div className="flex-1 flex flex-col">
        {/* 2D/3D 캔버스 */}
        {viewMode === '2d' ? (
          <Canvas2D />
        ) : (
          <Canvas3D />
        )}

        {/* 하단: 2D/3D 전환 버튼 */}
        <div className="h-16 bg-card border-t border-border flex items-center justify-center gap-2">
          <SSoKButton
            variant={viewMode === '2d' ? 'primary' : 'ghost'}
            onClick={() => setViewMode('2d')}
          >
            2D 뷰
          </SSoKButton>
          <SSoKButton
            variant={viewMode === '3d' ? 'primary' : 'ghost'}
            onClick={() => setViewMode('3d')}
          >
            3D 뷰
          </SSoKButton>
        </div>
      </div>
    </div>
  );
}
