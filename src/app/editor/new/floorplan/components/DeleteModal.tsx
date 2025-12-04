import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { FurnitureItem } from '../data/types';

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
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-[#1E293B] text-lg" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                가구 삭제 확인
              </h3>
              <p className="text-[#64748B] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                배치된 가구를 제거합니다
              </p>
            </div>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              <strong className="text-red-600">"{itemToDelete.name}"</strong>을(를) 도면에서 제거하시겠습니까?
            </p>
            <p className="text-[#64748B] text-sm mt-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              가구는 이삿짐 목록에 남아있으며, 언제든 다시 배치할 수 있습니다.
            </p>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={onClose}
              className="flex-1 py-2 border-2 border-[#E2E8F0] rounded-xl hover:bg-[#F8FAFC] transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              취소
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              삭제
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
