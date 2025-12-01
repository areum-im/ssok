'use client';

import React, { useEffect } from 'react';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import FloorplanSearchModal from './FloorplanSearchModal';
import FloorplanUploadModal from './FloorplanUploadModal';
import FloorplanCanvas from './FloorplanCanvas';
import { useEditorStore } from '@/store/editorStore';
import { api } from '@/app/api/authConfig';

interface EditorLayoutProps {
  mode: 'search' | 'upload' | 'draw';
}

export default function EditorLayout({ mode }: EditorLayoutProps) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [lastSaved, setLastSaved] = React.useState<Date | null>(null);

  const { getLayoutData } = useEditorStore();

  // 자동 저장 시뮬레이션 (5초마다)
  useEffect(() => {
    if (!isEditing) return;

    const interval = setInterval(() => {
      // 실제로는 여기서 API 호출을 하거나 로컬 스토리지에 저장
      console.log('Auto-saving layout...', new Date().toLocaleTimeString());
      setLastSaved(new Date());
    }, 30000); // 30초마다

    return () => clearInterval(interval);
  }, [isEditing]);

  const handleSave = async () => {
    const layoutData = getLayoutData();

    // 데이터 검증
    if (layoutData.walls.length === 0 && layoutData.rooms.length === 0 && layoutData.furniture.length === 0) {
      alert('저장할 내용이 없습니다. 벽이나 방을 그려주세요.');
      return;
    }

    const title = prompt('도면 이름을 입력해주세요:', `나의 도면 ${new Date().toLocaleDateString()}`);
    if (!title) return;

    setIsSaving(true);

    try {
      // [백엔드 연동] 도면 저장 API 호출
      // POST /api/v1/layouts
      const payload = {
        name: title,
        layoutData: JSON.stringify(layoutData), // 전체 데이터를 JSON 문자열로 변환하여 저장
        thumbnailImage: '', // TODO: 캔버스 캡처 이미지 (선택 사항)
        description: '', // 선택 사항
      };

      await api.post('/layouts', payload);

      alert('도면이 성공적으로 저장되었습니다!');
      window.location.href = '/userMyPage'; // 마이페이지로 이동
    } catch (error) {
      console.error('Failed to save layout:', error);
      alert('도면 저장에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsSaving(false);
    }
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
          <span className="text-xs text-muted">
            {lastSaved ? `마지막 자동 저장: ${lastSaved.toLocaleTimeString()}` : '자동 저장 대기 중...'}
          </span>
          <SSoKButton
            variant="primary"
            onClick={handleSave}
            disabled={isSaving}
            className="gap-2"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {isSaving ? '저장 중...' : '저장하기'}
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
