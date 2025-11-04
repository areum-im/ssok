// src/app/editor/components/EditorToolbar.tsx
'use client';

import React, { useRef } from 'react';

interface EditorToolbarProps {
  onSaveLayout: () => void;
  onSaveCaptures: () => void;
  onDownloadTopDownView: () => void;
  onDownload3DView: () => void;
  onDownloadTopDownViewPDF: () => void; // HW가 추가
  onDownload3DViewPDF: () => void; // HW가 추가
  onClearAll: () => void;
  onLoadDxf: (fileContent: string) => void; // [추가]
  onSaveToMyPage: () => void; // HW가 추가 - 마이페이지에 저장
}

export default function EditorToolbar({
  onSaveLayout,
  onSaveCaptures,
  onDownloadTopDownView,
  onDownload3DView,
  onDownloadTopDownViewPDF, // HW가 추가
  onDownload3DViewPDF, // HW가 추가
  onClearAll,
  onLoadDxf, // [추가]
  onSaveToMyPage // HW가 추가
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
    <header className="flex flex-col lg:flex-row items-start lg:items-center justify-between p-2 lg:p-4 bg-gray-800 text-white border-b border-gray-700">
      <h1 className="text-base sm:text-lg lg:text-xl font-bold mb-2 lg:mb-0">나만의 공간 만들기</h1>
      <div className="flex flex-wrap lg:flex-nowrap items-center gap-1 sm:gap-2 lg:gap-4 w-full lg:w-auto overflow-x-auto">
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
          className="px-2 py-1 sm:px-3 sm:py-2 lg:px-4 text-xs sm:text-sm bg-green-600 rounded text-white font-bold hover:bg-green-700 whitespace-nowrap"
        >
          DXF 불러오기
        </button>
        {/* HW가 수정 - PNG/PDF 분리 */}
        <button
          onClick={onDownloadTopDownView}
          className="px-2 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm bg-amber-600 rounded hover:bg-amber-700 whitespace-nowrap"
        >
          평면도 PNG
        </button>
        <button
          onClick={onDownloadTopDownViewPDF}
          className="px-2 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm bg-amber-700 rounded hover:bg-amber-800 whitespace-nowrap"
        >
          평면도 PDF
        </button>
        <button
          onClick={onDownload3DView}
          className="px-2 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm bg-amber-600 rounded hover:bg-amber-700 whitespace-nowrap"
        >
          3D 뷰 PNG
        </button>
        <button
          onClick={onDownload3DViewPDF}
          className="px-2 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm bg-amber-700 rounded hover:bg-amber-800 whitespace-nowrap"
        >
          3D 뷰 PDF
        </button>
        <button
          onClick={onSaveCaptures}
          className="px-2 py-1 sm:px-3 sm:py-2 lg:px-4 text-xs sm:text-sm bg-gray-700 rounded text-white font-bold hover:bg-gray-600 whitespace-nowrap"
        >
          캡처 저장
        </button>
        <button
          onClick={onSaveLayout}
          className="px-2 py-1 sm:px-3 sm:py-2 lg:px-4 text-xs sm:text-sm bg-blue-600 rounded text-white font-bold hover:bg-blue-700 whitespace-nowrap"
        >
          레이아웃 저장
        </button>
        {/* HW가 추가 - 마이페이지에 저장 버튼 (userMyPage 스타일 적용) */}
        <button
          onClick={onSaveToMyPage}
          className="px-2 py-1 sm:px-3 sm:py-2 lg:px-4 text-xs sm:text-sm bg-ssok-silver rounded text-white font-bold hover:opacity-90 border border-ssok-silver/50 whitespace-nowrap"
        >
          마이페이지에 저장
        </button>
        <button
          onClick={handleClearAll}
          className="px-2 py-1 sm:px-3 sm:py-2 lg:px-4 text-xs sm:text-sm bg-red-600 rounded text-white font-bold hover:bg-red-700 whitespace-nowrap"
        >
          전체 비우기
        </button>
      </div>
    </header>
  );
}
