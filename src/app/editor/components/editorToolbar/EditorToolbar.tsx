// src/app/editor/components/EditorToolbar.tsx
'use client';

import React, { useRef } from 'react';

interface EditorToolbarProps {
  onSaveLayout: () => void;
  onSaveCaptures: () => void;
  onDownloadTopDownView: () => void;
  onDownload3DView: () => void;
  onClearAll: () => void;
  onLoadDxf: (fileContent: string) => void; // [추가]
}

export default function EditorToolbar({ 
  onSaveLayout, 
  onSaveCaptures, 
  onDownloadTopDownView, 
  onDownload3DView, 
  onClearAll,
  onLoadDxf // [추가]
}: EditorToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null); // [추가]

  const handleClearAll = () => {
    if (window.confirm("정말 모든 객체를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
      onClearAll();
    }
  };

  // [추가] 파일 선택 버튼 클릭 핸들러
  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

  // [추가] 파일 선택 시 처리 핸들러
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        onLoadDxf(content);
      };
      reader.readAsText(file);
    }
    // 같은 파일을 다시 선택할 수 있도록 입력 값을 초기화
    event.target.value = '';
  };

  return (
    <header className="flex items-center justify-between p-4 bg-gray-800 text-white border-b border-gray-700">
      <h1 className="text-xl font-bold">나만의 공간 만들기</h1>
      <div className="flex items-center space-x-4">
        {/* [추가] DXF 불러오기 기능 */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".dxf"
          className="hidden"
        />
        <button
          onClick={handleFileButtonClick}
          className="px-4 py-2 bg-green-600 rounded text-white font-bold hover:bg-green-700"
        >
          DXF 불러오기
        </button>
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
