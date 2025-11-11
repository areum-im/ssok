// src/app/editor/components/EditorToolbar.tsx
'use client';

import React, { useRef } from 'react';
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import {
  Save,
  Download,
  FileImage,
  FileText,
  Trash2,
  Undo,
  Redo,
  FolderOpen,
  Sparkles,
  Camera
} from "lucide-react";

interface EditorToolbarProps {
  onSaveLayout: () => void;
  onSaveCaptures: () => void;
  onDownloadTopDownView: () => void;
  onDownload3DView: () => void;
  onDownloadTopDownViewPDF: () => void;
  onDownload3DViewPDF: () => void;
  onClearAll: () => void;
  onLoadDxf: (fileContent: string) => void;
  onSaveToMyPage: () => void;
}

export default function EditorToolbar({
  onSaveLayout,
  onSaveCaptures,
  onDownloadTopDownView,
  onDownload3DView,
  onDownloadTopDownViewPDF,
  onDownload3DViewPDF,
  onClearAll,
  onLoadDxf,
  onSaveToMyPage
}: EditorToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClearAll = () => {
    if (window.confirm("정말 모든 객체를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
      onClearAll();
    }
  };

  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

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
    event.target.value = '';
  };

  return (
    <header className="flex flex-col lg:flex-row items-start lg:items-center justify-between p-2 lg:p-4 bg-beige-100 text-gray-800 border-b border-beige-300">
      <div className="flex items-center gap-3 mb-2 lg:mb-0">
        <h1 className="text-base sm:text-lg lg:text-xl font-bold text-gray-800">나만의 공간 만들기</h1>
      </div>

      <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 w-full lg:w-auto overflow-x-auto">
        {/* Undo/Redo 버튼 */}
        <div className="hidden sm:flex items-center gap-1 border-r border-beige-300 pr-2">
          <Button
            variant="ghost"
            size="icon"
            disabled
            className="h-9 w-9"
            title="실행 취소"
          >
            <Undo className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            disabled
            className="h-9 w-9"
            title="다시 실행"
          >
            <Redo className="w-4 h-4" />
          </Button>
        </div>

        {/* DXF 불러오기 */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".dxf"
          className="hidden"
        />
        <Button
          onClick={handleFileButtonClick}
          variant="outline"
          size="sm"
          className="whitespace-nowrap"
        >
          <FolderOpen className="w-4 h-4 mr-2" />
          DXF 불러오기
        </Button>

        {/* Export 드롭다운 */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="whitespace-nowrap">
              <Download className="w-4 h-4 mr-2" />
              내보내기
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onDownloadTopDownView}>
              <FileImage className="w-4 h-4 mr-2" />
              평면도 PNG
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDownloadTopDownViewPDF}>
              <FileText className="w-4 h-4 mr-2" />
              평면도 PDF
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onDownload3DView}>
              <FileImage className="w-4 h-4 mr-2" />
              3D 뷰 PNG
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDownload3DViewPDF}>
              <FileText className="w-4 h-4 mr-2" />
              3D 뷰 PDF
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* 캡처 저장 */}
        <Button
          onClick={onSaveCaptures}
          variant="secondary"
          size="sm"
          className="whitespace-nowrap"
        >
          <Camera className="w-4 h-4 mr-2" />
          캡처 저장
        </Button>

        {/* 레이아웃 저장 */}
        <Button
          onClick={onSaveLayout}
          variant="default"
          size="sm"
          className="whitespace-nowrap"
        >
          <Save className="w-4 h-4 mr-2" />
          레이아웃 저장
        </Button>

        {/* 마이페이지에 저장 (보라색 액센트) */}
        <Button
          onClick={onSaveToMyPage}
          size="sm"
          className="bg-purple-600 hover:bg-purple-700 text-white whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          마이페이지에 저장
        </Button>

        {/* 전체 비우기 */}
        <Button
          onClick={handleClearAll}
          variant="destructive"
          size="sm"
          className="whitespace-nowrap"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          전체 비우기
        </Button>
      </div>
    </header>
  );
}
