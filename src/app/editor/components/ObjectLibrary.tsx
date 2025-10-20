// src/app/editor/components/ObjectLibrary.tsx
"use client";

import React from "react";

// [ 1. 앞으로 백엔드에서 받아올 가구 목록 데이터의 예시(mock)를 만듭니다 ]
const FURNITURE_LIST = [
  { modelId: 'chair-modern-01', name: '모던 체어', imageUrl: '/path/to/chair-icon.png' },
  { modelId: 'table-round-01', name: '원형 테이블', imageUrl: '/path/to/table-icon.png' },
  { modelId: 'sofa-fabric-01', name: '패브릭 소파', imageUrl: '/path/to/sofa-icon.png' },
  { modelId: 'bed-king-01', name: '킹 사이즈 침대', imageUrl: '/path/to/bed-icon.png' },
];

// props의 타입 정의
interface ObjectLibraryProps {
  onAddItem: (modelId: string) => void; // onAddItem은 아무 인자도 받지 않고 아무것도 반환 안함
}

export default function ObjectLibrary({ onAddItem }: ObjectLibraryProps) {
  return (
    <aside className="w-80 flex flex-col border-r border-white/10 dark:border-white/10 bg-background-light/5 dark:bg-background-dark/50">
      <h2 className="text-xl font-bold text-black dark:text-white px-6 pt-5 pb-3">
        Object Library
      </h2>
      <div className="px-4 py-3">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">
            search
          </span>
          <input
            className="w-full bg-white/5 dark:bg-black/20 text-black dark:text-white placeholder-gray-400 dark:placeholder-gray-500 border border-white/10 dark:border-white/20 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Search"
            type="text"
          />
        </div>
      </div>
      {/* [ 3. 이제 배열을 순회하며 실제 가구 목록을 렌더링합니다 ] */}
      <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-3">
        {FURNITURE_LIST.map((item) => (
          // [ 4. 클릭 시, 해당 아이템의 modelId를 onAddItem 함수에 전달합니다 ]
          <div 
            key={item.modelId} 
            onClick={() => onAddItem(item.modelId)}
            className="flex items-center gap-3 rounded-lg border border-white/10 dark:border-white/20 bg-white/5 dark:bg-black/20 p-3 cursor-pointer hover:bg-primary/10 dark:hover:bg-primary/20 transition-colors"
          >
            {/* [백엔드 연동] TODO: item.imageUrl을 실제 아이콘 이미지로 사용해야 합니다 */}
            <div className="size-10 rounded-lg bg-gray-500 shrink-0"></div>
            <h3 className="text-sm font-semibold text-black dark:text-white">{item.name}</h3>
          </div>
        ))}
      </div>
    </aside>
  );
}
