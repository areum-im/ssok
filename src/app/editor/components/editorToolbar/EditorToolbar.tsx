// src/app/editor/components/EditorToolbar.tsx
'use client';

import React from 'react';

interface EditorToolbarProps {
  onSave: () => void;
  onSaveAsPNG: () => void;
  onSaveAsPDF: () => void;
  interactionMode: 'simple' | 'precision';
  setInteractionMode: (mode: 'simple' | 'precision') => void;
  gizmoMode: 'translate' | 'rotate' | 'scale';
  setGizmoMode: (mode: 'translate' | 'rotate' | 'scale') => void;
}

export default function EditorToolbar({ onSave, onSaveAsPNG, onSaveAsPDF, interactionMode, setInteractionMode, gizmoMode, setGizmoMode }: EditorToolbarProps) {
  return (
    <header className="flex items-center justify-between p-4 bg-gray-800 text-white border-b border-gray-700">
      <h1 className="text-xl font-bold">나만의 공간 만들기</h1>
      <div className="flex items-center space-x-4">
        {/* 모드 전환 버튼 */}
        <div className="flex items-center bg-gray-700 rounded-lg p-1">
          <button
            onClick={() => setInteractionMode('simple')}
            className={`px-3 py-1 text-sm rounded-md ${interactionMode === 'simple' ? 'bg-gray-600' : ''} text-white hover:bg-gray-500`}
          >
            직접 이동
          </button>
          <button
            onClick={() => setInteractionMode('precision')}
            className={`px-3 py-1 text-sm rounded-md ${interactionMode === 'precision' ? 'bg-gray-800' : ''} text-gray-400 hover:bg-gray-700`}
          >
            정밀 조작
          </button>
        </div>

        {/* 정밀 모드일 때만 기즈모 조작 버튼 표시 */}
        {interactionMode === 'precision' && (
<<<<<<< HEAD:src/app/editor/components/EditorToolbar.tsx
          <div className="flex items-center bg-gray-700 rounded-lg p-1">
            <button onClick={() => setGizmoMode('translate')} className={`p-2 rounded-md ${gizmoMode === 'translate' ? 'bg-gray-600' : ''} hover:bg-gray-500`}>
              <span className="material-symbols-outlined">open_with</span>
            </button>
            <button onClick={() => setGizmoMode('rotate')} className={`p-2 rounded-md ${gizmoMode === 'rotate' ? 'bg-gray-600' : ''} hover:bg-gray-500`}>
              <span className="material-symbols-outlined">replay</span>
            </button>
            <button onClick={() => setGizmoMode('scale')} className={`p-2 rounded-md ${gizmoMode === 'scale' ? 'bg-gray-600' : ''} hover:bg-gray-500`}>
              <span className="material-symbols-outlined">zoom_in_map</span>
=======
          <div className="flex items-center bg-gray-700 rounded-lg p-1 space-x-1">
            <button onClick={() => setGizmoMode('translate')} className={`px-3 py-1 text-sm rounded-md ${gizmoMode === 'translate' ? 'bg-blue-600' : ''} hover:bg-blue-700 flex items-center gap-1`}>
              <span className="material-symbols-outlined text-base">open_with</span> 이동
            </button>
            <button onClick={() => setGizmoMode('rotate')} className={`px-3 py-1 text-sm rounded-md ${gizmoMode === 'rotate' ? 'bg-blue-600' : ''} hover:bg-blue-700 flex items-center gap-1`}>
              <span className="material-symbols-outlined text-base">replay</span> 회전
            </button>
            <button onClick={() => setGizmoMode('scale')} className={`px-3 py-1 text-sm rounded-md ${gizmoMode === 'scale' ? 'bg-blue-600' : ''} hover:bg-blue-700 flex items-center gap-1`}>
              <span className="material-symbols-outlined text-base">zoom_in_map</span> 크기
>>>>>>> dev:src/app/editor/components/editorToolbar/EditorToolbar.tsx
            </button>
          </div>
        )}

        <button
          onClick={onSave}
          className="px-4 py-2 bg-gray-700 rounded text-white font-bold hover:bg-gray-600"
        >
          레이아웃 저장
        </button>
        <button
<<<<<<< HEAD:src/app/editor/components/EditorToolbar.tsx
          onClick={onGenerateFloorPlan}
          className="px-4 py-2 bg-amber-600 rounded text-black font-bold hover:bg-amber-700"
=======
          onClick={onSaveAsPNG}
          className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700"
        >
          PNG 저장
        </button>
        <button
          onClick={onSaveAsPDF}
          className="px-4 py-2 bg-purple-600 rounded hover:bg-purple-700"
>>>>>>> dev:src/app/editor/components/editorToolbar/EditorToolbar.tsx
        >
          PDF 저장
        </button>
      </div>
    </header>
  );
}
