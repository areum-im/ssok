'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { EDITOR_FONTS } from '@/app/editor/constants/editorTheme';
import {
  MODAL_BACKDROP_VARIANTS,
  MODAL_CONTENT_VARIANTS,
  CLOSE_BUTTON_HOVER,
} from '@/app/editor/constants/editorAnimations';

/**
 * EditorModal 컴포넌트
 * - 일관된 모달 구조와 애니메이션
 * - sm, md, lg, xl 4가지 size
 * - 선택적 헤더 그라데이션, 아이콘, 푸터
 */

type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

interface EditorModalProps {
  show: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  size?: ModalSize;
  headerGradient?: boolean;
  headerIcon?: React.ReactNode;
  footer?: React.ReactNode;
  closeButton?: boolean;
  closeOnBackdropClick?: boolean;
}

const sizeStyles: Record<ModalSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-2xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
};

export default function EditorModal({
  show,
  onClose,
  title,
  subtitle,
  children,
  size = 'md',
  headerGradient = false,
  headerIcon,
  footer,
  closeButton = true,
  closeOnBackdropClick = true,
}: EditorModalProps) {
  if (!show) return null;

  const handleBackdropClick = () => {
    if (closeOnBackdropClick) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          variants={MODAL_BACKDROP_VARIANTS}
          initial="initial"
          animate="animate"
          exit="exit"
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleBackdropClick}
        >
          <motion.div
            variants={MODAL_CONTENT_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className={`bg-white rounded-xl shadow-2xl ${sizeStyles[size]} w-full overflow-hidden flex flex-col max-h-[90vh]`}
          >
            {/* 헤더 */}
            {(title || headerIcon || closeButton) && (
              <div
                className={`
                  px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between
                  ${headerGradient ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white' : ''}
                `}
              >
                <div className="flex items-center gap-3">
                  {headerIcon && <span className="flex-shrink-0">{headerIcon}</span>}
                  <div>
                    {title && (
                      <h2
                        className={`text-xl font-semibold ${headerGradient ? 'text-white' : 'text-[#1E293B]'}`}
                        style={{ fontFamily: EDITOR_FONTS.primary }}
                      >
                        {title}
                      </h2>
                    )}
                    {subtitle && (
                      <p
                        className={`text-sm mt-1 ${headerGradient ? 'text-white/80' : 'text-[#64748B]'}`}
                        style={{ fontFamily: EDITOR_FONTS.primary }}
                      >
                        {subtitle}
                      </p>
                    )}
                  </div>
                </div>
                {closeButton && (
                  <motion.button
                    onClick={onClose}
                    className={`p-2 rounded-lg transition-colors ${
                      headerGradient
                        ? 'hover:bg-white/20'
                        : 'hover:bg-[#F8FAFC]'
                    }`}
                    {...CLOSE_BUTTON_HOVER}
                  >
                    <X className={`w-5 h-5 ${headerGradient ? 'text-white' : 'text-[#64748B]'}`} />
                  </motion.button>
                )}
              </div>
            )}

            {/* 본문 */}
            <div className="p-6 overflow-y-auto flex-1">{children}</div>

            {/* 푸터 */}
            {footer && (
              <div className="px-6 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC]">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
