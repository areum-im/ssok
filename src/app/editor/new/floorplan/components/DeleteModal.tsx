import React from 'react';
import { Trash2 } from 'lucide-react';
import { FurnitureItem } from '../data/types';
import EditorModal from '@/app/editor/components/common/EditorModal';
import EditorButton from '@/app/editor/components/common/EditorButton';
import EditorText from '@/app/editor/components/common/EditorText';

interface DeleteModalProps {
  show: boolean;
  itemToDelete: FurnitureItem | null;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteModal({
  show,
  itemToDelete,
  onClose,
  onConfirm,
}: DeleteModalProps) {
  if (!show || !itemToDelete) return null;

  return (
    <EditorModal
      show={show}
      onClose={onClose}
      size="sm"
      footer={
        <div className="flex gap-2">
          <EditorButton variant="secondary" onClick={onClose} fullWidth>
            취소
          </EditorButton>
          <EditorButton variant="danger" onClick={onConfirm} fullWidth>
            삭제
          </EditorButton>
        </div>
      }
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
          <Trash2 className="w-6 h-6 text-red-600" />
        </div>
        <div>
          <EditorText variant="h3" color="primary">
            가구 삭제 확인
          </EditorText>
          <EditorText variant="caption" color="secondary">
            배치된 가구를 제거합니다
          </EditorText>
        </div>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <EditorText variant="body" color="primary">
          <strong className="text-red-600">"{itemToDelete.name}"</strong>을(를) 도면에서 제거하시겠습니까?
        </EditorText>
        <EditorText variant="caption" color="secondary" className="mt-2">
          가구는 이삿짐 목록에 남아있으며, 언제든 다시 배치할 수 있습니다.
        </EditorText>
      </div>
    </EditorModal>
  );
}
