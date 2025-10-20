// src/app/editor/components/ObjectLibrary.tsx
'use client';

import React from 'react';

export default function ObjectLibrary() {
  return (
    <aside className="w-80 flex flex-col border-r border-white/10 dark:border-white/10 bg-background-light/5 dark:bg-background-dark/50">
      <h2 className="text-xl font-bold text-black dark:text-white px-6 pt-5 pb-3">Object Library</h2>
      <div className="px-4 py-3">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">search</span>
          <input className="w-full bg-white/5 dark:bg-black/20 text-black dark:text-white placeholder-gray-400 dark:placeholder-gray-500 border border-white/10 dark:border-white/20 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Search" type="text"/>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-3">
        {/* [백엔드 연동] TODO: 가구 아이콘 목록을 백엔드에서 가져와 동적으로 렌더링 (GLTF/GLB 모델 로딩) */}
        {[...Array(10)].map((_, index) => (
          <div key={index} className="flex items-center gap-3 rounded-lg border border-white/10 dark:border-white/20 bg-white/5 dark:bg-black/20 p-3 cursor-pointer hover:bg-primary/10 dark:hover:bg-primary/20 transition-colors">
            <div className="size-10 rounded-lg bg-cover bg-center shrink-0" style={{ backgroundImage: `url('/images/journey/go.png')` }}></div>
            <h3 className="text-sm font-semibold text-black dark:text-white">Item {index + 1}</h3>
          </div>
        ))}
      </div>
    </aside>
  );
}
