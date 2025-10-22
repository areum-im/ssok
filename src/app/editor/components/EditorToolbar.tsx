// src/app/editor/components/EditorToolbar.tsx
'use client';

import React from 'react';
import Link from 'next/link';

interface EditorToolbarProps {
  onSave: () => void;
  interactionMode: 'simple' | 'precision'; // [추가] 현재 상호작용 모드
  setInteractionMode: (mode: 'simple' | 'precision') => void; // [추가] 상호작용 모드 설정 함수
}

export default function EditorToolbar({ onSave, interactionMode, setInteractionMode }: EditorToolbarProps) {
  return (
    <header className="flex items-center justify-between p-4 bg-gray-800 text-white border-b border-gray-700">
      <h1 className="text-xl font-bold">3D Editor</h1>
      <div className="flex items-center space-x-4">
        {/* [추가] 모드 전환 버튼 */}
        <button
          onClick={() => setInteractionMode('simple')}
          className={`px-3 py-1 rounded ${interactionMode === 'simple' ? 'bg-blue-600' : 'bg-gray-700'} hover:bg-blue-700`}
        >
          간편 모드
        </button>
        <button
          onClick={() => setInteractionMode('precision')}
          className={`px-3 py-1 rounded ${interactionMode === 'precision' ? 'bg-blue-600' : 'bg-gray-700'} hover:bg-blue-700`}
        >
          정밀 모드
        </button>
        <button
          onClick={onSave}
          className="px-4 py-2 bg-green-600 rounded hover:bg-green-700"
        >
          Save Layout
        </button>
      </div>
    </header>
  );
}
