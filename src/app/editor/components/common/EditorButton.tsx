'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { EDITOR_FONTS, EDITOR_COLORS } from '@/app/editor/constants/editorTheme';
import { BUTTON_HOVER_LARGE, BUTTON_HOVER_SMALL } from '@/app/editor/constants/editorAnimations';

/**
 * EditorButton 컴포넌트
 * - 일관된 버튼 스타일과 애니메이션
 * - primary, secondary, danger, ghost 4가지 variant
 * - small, medium, large 3가지 size
 */

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'small' | 'medium' | 'large';

interface EditorButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}

const variantStyles: Record<ButtonVariant, { base: string; hover: string; disabled: string }> = {
  primary: {
    base: `bg-[${EDITOR_COLORS.brand.primary}] text-white`,
    hover: `hover:bg-[${EDITOR_COLORS.brand.primaryHover}]`,
    disabled: `bg-[${EDITOR_COLORS.text.disabled}] cursor-not-allowed`,
  },
  secondary: {
    base: `border-2 border-[${EDITOR_COLORS.border.default}] text-[${EDITOR_COLORS.text.primary}]`,
    hover: `hover:bg-[${EDITOR_COLORS.background.secondary}]`,
    disabled: `opacity-50 cursor-not-allowed`,
  },
  danger: {
    base: 'bg-red-500 text-white',
    hover: 'hover:bg-red-600',
    disabled: 'bg-red-300 cursor-not-allowed',
  },
  ghost: {
    base: `text-[${EDITOR_COLORS.text.primary}]`,
    hover: `hover:bg-[${EDITOR_COLORS.background.secondary}]`,
    disabled: 'opacity-50 cursor-not-allowed',
  },
};

const sizeStyles: Record<ButtonSize, string> = {
  small: 'px-3 py-1.5 text-sm',
  medium: 'px-4 py-2',
  large: 'px-6 py-3 text-lg',
};

export default function EditorButton({
  variant = 'primary',
  size = 'medium',
  children,
  onClick,
  disabled = false,
  icon,
  fullWidth = false,
  className = '',
  type = 'button',
}: EditorButtonProps) {
  const styles = variantStyles[variant];
  const sizeStyle = sizeStyles[size];

  // 애니메이션 선택: large size는 큰 애니메이션, 나머지는 작은 애니메이션
  const animation = size === 'large' ? BUTTON_HOVER_LARGE : BUTTON_HOVER_SMALL;

  const baseClassName = `
    ${disabled ? styles.disabled : styles.base}
    ${disabled ? '' : styles.hover}
    ${sizeStyle}
    ${fullWidth ? 'w-full' : ''}
    rounded-xl
    transition-all
    flex items-center justify-center gap-2
    ${className}
  `.trim().replace(/\s+/g, ' ');

  return (
    <motion.button
      type={type}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={baseClassName}
      style={{ fontFamily: EDITOR_FONTS.primary }}
      {...(disabled ? {} : animation)}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </motion.button>
  );
}
