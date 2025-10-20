// src/app/editor/components/ThreeDCanvas.tsx
'use client';

import React, { RefObject } from 'react';

interface ThreeDCanvasProps {
  mountRef: RefObject<HTMLDivElement | null>;
}

export default function ThreeDCanvas({ mountRef }: ThreeDCanvasProps) {
  return (
    <div ref={mountRef} className="flex-1 bg-gray-800 relative flex items-center justify-center">
      {/* [Three.js 캔버스] TODO: 여기에 Three.js 렌더링 캔버스가 마운트됩니다. */}
      {/* [백엔드 연동] TODO: 3D 씬 배경 이미지 URL을 백엔드에서 가져오거나, Three.js 씬에 직접 배경을 설정합니다. */}
      <div className="absolute top-4 left-4 right-4">
        <div className="relative max-w-sm mx-auto">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">search</span>
          <input className="w-full bg-white/10 dark:bg-black/30 backdrop-blur-sm text-white placeholder-gray-300 dark:placeholder-gray-400 border border-white/20 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Search in canvas" type="text"/>
        </div>
      </div>
      <div className="absolute bottom-4 right-4 flex flex-col items-end gap-3">
        <div className="flex flex-col rounded-lg bg-white/10 dark:bg-black/30 backdrop-blur-sm overflow-hidden border border-white/20">
          <button className="p-2.5 text-white hover:bg-primary/20 transition-colors">
            <span className="material-symbols-outlined">add</span>
          </button>
          <div className="w-full h-[1px] bg-white/20"></div>
          <button className="p-2.5 text-white hover:bg-primary/20 transition-colors">
            <span className="material-symbols-outlined">remove</span>
          </button>
        </div>
        <button className="p-2.5 rounded-lg bg-white/10 dark:bg-black/30 backdrop-blur-sm text-white hover:bg-primary/20 transition-colors border border-white/20">
          <span className="material-symbols-outlined">navigation</span>
        </button>
      </div>
    </div>
  );
}
