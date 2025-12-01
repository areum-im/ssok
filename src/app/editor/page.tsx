'use client';

import React, { useState } from 'react';
import EditorSelectionModal from './components/EditorSelectionModal';
import EditorLayout from './components/EditorLayout';

export default function EditorPage() {
  const [showSelectionModal, setShowSelectionModal] = useState(true);
  const [editorMode, setEditorMode] = useState<'search' | 'upload' | 'draw' | null>(null);

  const handleModeSelect = (mode: 'search' | 'upload' | 'draw') => {
    setEditorMode(mode);
    setShowSelectionModal(false);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-background">
      {/* 배경 그리드 (블러 처리) */}
      <div className={`absolute inset-0 ${showSelectionModal ? 'blur-sm' : ''} transition-all duration-300`}>
        <div className="w-full h-full" style={{
          backgroundImage: `
            linear-gradient(to right, rgb(229 231 235 / 0.3) 1px, transparent 1px),
            linear-gradient(to bottom, rgb(229 231 235 / 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}>
          {!showSelectionModal && editorMode && (
            <EditorLayout mode={editorMode} />
          )}
        </div>
      </div>

      {/* 첫 화면 선택 모달 */}
      {showSelectionModal && (
        <EditorSelectionModal onSelect={handleModeSelect} />
      )}
    </div>
  );
}
