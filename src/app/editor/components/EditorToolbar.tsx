// src/app/editor/components/EditorToolbar.tsx
'use client';

import React from 'react';
import Link from 'next/link';

interface EditorToolbarProps {
  onSave: () => void;
}


export default function EditorToolbar({ onSave }: EditorToolbarProps) {
  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-white/10 dark:border-white/10 px-6 py-3">
      <div className="flex items-center gap-4 text-white">
        {/* [테마 변경] TODO: primary 색상을 ssok-silver로 변경해야 합니다. */}
        <svg className="size-6 text-primary" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
          <g clipPath="url(#clip0_6_330)">
            <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd"></path>
          </g>
          <defs>
            <clipPath id="clip0_6_330">
              <rect fill="white" height="48" width="48"></rect>
            </clipPath>
          </defs>
        </svg>
        <h1 className="text-xl font-bold text-black dark:text-white">Move3D Editor</h1>
      </div>
      <div className="flex items-center gap-4">
        {/* [백엔드 연동] TODO: 3D 씬 데이터 저장 API 호출 */}
        <button onClick={onSave} className="px-4 py-2 bg-ssok-silver text-black text-sm font-bold rounded-lg hover:bg-ssok-silver/90 transition-colors">
          Save Layout
        </button>
        <button className="px-4 py-2 bg-gray-700 text-white text-sm font-bold rounded-lg hover:bg-gray-600 transition-colors">
          Undo
        </button>
        <button className="px-4 py-2 bg-gray-700 text-white text-sm font-bold rounded-lg hover:bg-gray-600 transition-colors">
          Redo
        </button>
        {/* [백엔드 연동] TODO: 현재 배치도로 견적 요청 API 호출 */}
        <Link href="/request">
          <button className="px-4 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors">
            Request Quote
          </button>
        </Link>
        <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
          <span className="material-symbols-outlined text-white">help</span>
        </button>
        {/* [백엔드 연동] TODO: 사용자 프로필 이미지 URL을 백엔드에서 받아와야 합니다. */}
        <div className="size-10 rounded-full bg-cover bg-center" style={{ backgroundImage: `url('/images/journey/go.png')` }}></div>
      </div>
    </header>
  );
}
