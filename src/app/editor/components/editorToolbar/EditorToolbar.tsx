// src/app/editor/components/EditorToolbar.tsx
'use client';

import React from 'react';

interface EditorToolbarProps {
  onSave: () => void;
  onSaveAsPNG: () => void;
  onSaveAsPDF: () => void;
}

export default function EditorToolbar({ onSave, onSaveAsPNG, onSaveAsPDF }: EditorToolbarProps) {
  return (
    <header className="flex items-center justify-between p-4 bg-gray-800 text-white border-b border-gray-700">
      <h1 className="text-xl font-bold">나만의 공간 만들기</h1>
      <div className="flex items-center space-x-4">
        <button
          onClick={onSave}
          className="px-4 py-2 bg-gray-700 rounded text-white font-bold hover:bg-gray-600"
        >
          레이아웃 저장
        </button>
        <button
          onClick={onSaveAsPNG}
          className="px-4 py-2 bg-amber-600 rounded hover:bg-amber-700"
        >
          PNG 저장
        </button>
        <button
          onClick={onSaveAsPDF}
          className="px-4 py-2 bg-amber-600 rounded hover:bg-amber-700"
        >
          PDF 저장
        </button>
      </div>
    </header>
  );
}
