import React from 'react';
import { FurnitureItem } from '../data/types';
import EditorModal from '@/app/editor/components/common/EditorModal';
import EditorButton from '@/app/editor/components/common/EditorButton';
import EditorText from '@/app/editor/components/common/EditorText';
import { EDITOR_FONTS, EDITOR_COLORS, EDITOR_BORDERS } from '@/app/editor/constants/editorTheme';

interface MemoModalProps {
  show: boolean;
  selectedItem: FurnitureItem | null;
  currentMemo: string;
  onClose: () => void;
  onMemoChange: (value: string) => void;
  onSave: () => void;
}

export default function MemoModal({
  show,
  selectedItem,
  currentMemo,
  onClose,
  onMemoChange,
  onSave,
}: MemoModalProps) {
  if (!show || !selectedItem) return null;

  return (
    <EditorModal
      show={show}
      onClose={onClose}
      title={`메모 추가: ${selectedItem.name}`}
      size="sm"
      footer={
        <div className="flex gap-2">
          <EditorButton variant="secondary" onClick={onClose} fullWidth>
            취소
          </EditorButton>
          <EditorButton variant="primary" onClick={onSave} fullWidth>
            저장
          </EditorButton>
        </div>
      }
    >
      <textarea
        value={currentMemo}
        onChange={(e) => onMemoChange(e.target.value)}
        placeholder='예: "머리 방향 창문 쪽", "파손 주의"'
        className={`w-full h-32 p-3 ${EDITOR_BORDERS.thick} rounded-xl focus:border-[${EDITOR_COLORS.brand.primary}] focus:outline-none resize-none`}
        style={{ fontFamily: EDITOR_FONTS.primary }}
      />
    </EditorModal>
  );
}
