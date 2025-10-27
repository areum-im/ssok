// src/app/editor/components/EditorToolbar.tsx
'use client';

import React from 'react';

interface EditorToolbarProps {
  onSaveLayout: () => void;
  onSaveCaptures: () => void;
  onDownloadTopDownView: () => void; // [수정]
  onDownload3DView: () => void;    // [추가]
  onClearAll: () => void;
}

export default function EditorToolbar({ onSaveLayout, onSaveCaptures, onDownloadTopDownView, onDownload3DView, onClearAll }: EditorToolbarProps) {
  const handleClearAll = () => {
    if (window.confirm("정말 모든 객체를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
      onClearAll();
    }
  };

  return (
    <header className="flex items-center justify-between p-4 bg-gray-800 text-white border-b border-gray-700">
      <h1 className="text-xl font-bold">나만의 공간 만들기</h1>
      <div className="flex items-center space-x-4">
        <button
          onClick={onDownloadTopDownView}
          className="px-4 py-2 bg-amber-600 rounded hover:bg-amber-700"
        >
          평면도 다운로드
        </button>
        <button
          onClick={onDownload3DView}
          className="px-4 py-2 bg-amber-600 rounded hover:bg-amber-700"
        >
          3D 뷰 다운로드
        </button>
        <button
          onClick={onSaveCaptures}
          className="px-4 py-2 bg-gray-700 rounded text-white font-bold hover:bg-gray-600"
        >
          캡처 저장
        </button>
        <button
          onClick={onSaveLayout}
          className="px-4 py-2 bg-blue-600 rounded text-white font-bold hover:bg-blue-700"
        >
          레이아웃 저장
        </button>
        <button
          onClick={handleClearAll}
          className="px-4 py-2 bg-red-600 rounded text-white font-bold hover:bg-red-700"
        >
          전체 비우기
        </button>
      </div>
    </header>
  );
}
