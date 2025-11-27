'use client';

import React, { useState } from 'react';
import type { Layout2DData, Layout3DData, Item } from '../../../types/partner.types';
import Layout2DViewer from './Layout2DViewer';
import Layout3DViewer from './Layout3DViewer';

interface LayoutViewerProps {
  layout2D: Layout2DData;
  layout3D: Layout3DData;
  items: Item[];
}

type ViewMode = '2D' | '3D';

export default function LayoutViewer({ layout2D, layout3D, items }: LayoutViewerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('2D');

  return (
    <div className="space-y-4">
      {/* 뷰 모드 전환 버튼 */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-[#1E293B]">공간 레이아웃</h3>
        
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('2D')}
            className={`
              px-4 py-2 rounded-lg font-medium transition-all
              ${viewMode === '2D' 
                ? 'bg-[#6366F1] text-white shadow-md' 
                : 'bg-white text-[#64748B] border border-[#A3B3C1]/30 hover:bg-[#F8FAFC]'
              }
            `}
            type="button"
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
              <span>2D 평면도</span>
            </div>
          </button>

          <button
            onClick={() => setViewMode('3D')}
            className={`
              px-4 py-2 rounded-lg font-medium transition-all
              ${viewMode === '3D' 
                ? 'bg-[#6366F1] text-white shadow-md' 
                : 'bg-white text-[#64748B] border border-[#A3B3C1]/30 hover:bg-[#F8FAFC]'
              }
            `}
            type="button"
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <span>3D 뷰</span>
            </div>
          </button>
        </div>
      </div>

      {/* 현재 모드 표시 */}
      <div className="flex items-center gap-2 text-sm text-[#64748B]">
        <div className={`
          w-2 h-2 rounded-full
          ${viewMode === '2D' ? 'bg-[#6366F1]' : 'bg-[#10B981]'}
        `} />
        <span>
          {viewMode === '2D' ? '평면도 모드' : '3D 입체 모드'}로 보고 있습니다
        </span>
      </div>

      {/* 뷰어 컴포넌트 */}
      <div className="relative">
        {viewMode === '2D' ? (
          <Layout2DViewer layout={layout2D} items={items} />
        ) : (
          <Layout3DViewer layout={layout3D} items={items} />
        )}
      </div>

      {/* 도움말 */}
      <div className="bg-[#F8FAFC] border border-[#A3B3C1]/30 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-0.5">
            <svg className="w-5 h-5 text-[#6366F1]" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-[#1E293B] mb-1">
              레이아웃 보기 팁
            </h4>
            <ul className="text-xs text-[#64748B] space-y-1">
              {viewMode === '2D' ? (
                <>
                  <li>• 마우스 드래그로 레이아웃을 이동할 수 있습니다</li>
                  <li>• 우측 상단 버튼으로 확대/축소/초기화가 가능합니다</li>
                  <li>• 각 물품 위에 마우스를 올리면 상세 정보를 볼 수 있습니다</li>
                </>
              ) : (
                <>
                  <li>• 마우스 드래그로 3D 뷰를 회전할 수 있습니다</li>
                  <li>• 마우스 휠로 확대/축소가 가능합니다</li>
                  <li>• 자동 회전 버튼으로 360도 뷰를 확인할 수 있습니다</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}