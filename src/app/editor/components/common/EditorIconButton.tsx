'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ICON_BUTTON_HOVER } from '@/app/editor/constants/editorAnimations';

/**
 * EditorIconButton 컴포넌트
 * - 아이콘 전용 버튼
 * - default, danger 2가지 variant
 * - small, medium, large 3가지 size
 */

type IconButtonVariant = 'default' | 'danger';
type IconButtonSize = 'small' | 'medium' | 'large';

interface EditorIconButtonProps {
  icon: React.ReactNode;
  onClick?: () => void;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  className?: string;
  disabled?: boolean;
  title?: string;
}

const variantStyles: Record<IconButtonVariant, string> = {
  default: 'hover:bg-[#F8FAFC] text-[#64748B] hover:text-[#1E293B]',
  danger: 'hover:bg-red-50 text-red-500 hover:text-red-600',
};

const sizeStyles: Record<IconButtonSize, string> = {
  small: 'p-1',
  medium: 'p-2',
  large: 'p-3',
};

export default function EditorIconButton({
  icon,
  onClick,
  variant = 'default',
  size = 'medium',
  className = '',
  disabled = false,
  title,
}: EditorIconButtonProps) {
  const baseClassName = `
    ${variantStyles[variant]}
    ${sizeStyles[size]}
    rounded-xl
    transition-colors
    flex items-center justify-center
    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  return (
    <motion.button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={baseClassName}
      title={title}
      {...(disabled ? {} : ICON_BUTTON_HOVER)}
    >
      {icon}
    </motion.button>
  );
}
