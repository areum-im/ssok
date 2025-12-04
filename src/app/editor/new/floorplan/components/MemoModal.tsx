import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FurnitureItem } from '../data/types';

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
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0.9 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6"
        >
          <h3 className="text-[#1E293B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
            메모 추가: {selectedItem.name}
          </h3>
          <textarea
            value={currentMemo}
            onChange={(e) => onMemoChange(e.target.value)}
            placeholder='예: "머리 방향 창문 쪽", "파손 주의"'
            className="w-full h-32 p-3 border-2 border-[#E2E8F0] rounded-xl focus:border-[#6366F1] focus:outline-none resize-none"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          />
          <div className="flex gap-2 mt-4">
            <button
              onClick={onClose}
              className="flex-1 py-2 border-2 border-[#E2E8F0] rounded-xl hover:bg-[#F8FAFC] transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              취소
            </button>
            <button
              onClick={onSave}
              className="flex-1 py-2 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              저장
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
