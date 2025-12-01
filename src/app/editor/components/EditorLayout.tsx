'use client';

import React from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import FloorplanSearchModal from './FloorplanSearchModal';
import FloorplanUploadModal from './FloorplanUploadModal';
import FloorplanCanvas from './FloorplanCanvas';

interface EditorLayoutProps {
  mode: 'search' | 'upload' | 'draw';
}

export default function EditorLayout({ mode }: EditorLayoutProps) {
  const [isEditing, setIsEditing] = React.useState(false);

  const handleSave = () => {
    // TODO: 저장 로직 구현
    alert('도면이 저장되었습니다!');
    // 마이페이지로 이동
    window.location.href = '/mypage';
  };

  const handleBack = () => {
    if (confirm('작업을 취소하시겠습니까? 저장하지 않은 내용은 사라집니다.')) {
      window.location.href = '/';
    }
  };

  // 도면 검색 모드
  if (mode === 'search' && !isEditing) {
    return <FloorplanSearchModal onSelectFloorplan={() => setIsEditing(true)} />;
  }

  // 도면 업로드 모드
  if (mode === 'upload' && !isEditing) {
    return <FloorplanUploadModal onUploadComplete={() => setIsEditing(true)} />;
  }

  // 에디터 화면 (도면 그리기 또는 선택/업로드 후)
  return (
    <div className="w-full h-full flex flex-col">
      {/* 상단 툴바 */}
      <div className="h-16 bg-card border-b border-border flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <SSoKButton
            variant="ghost"
            onClick={handleBack}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            뒤로가기
          </SSoKButton>
          <div className="h-6 w-px bg-border" />
          <h1 className="text-lg">도면 에디터</h1>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">자동 저장됨</span>
          <SSoKButton
            variant="primary"
            onClick={handleSave}
            className="gap-2"
          >
            <Save className="w-4 h-4" />
            저장하기
          </SSoKButton>
        </div>
      </div>

      {/* 메인 에디터 영역 */}
      <div className="flex-1 flex overflow-hidden">
        <FloorplanCanvas mode={mode} />
      </div>
    </div>
  );
}
