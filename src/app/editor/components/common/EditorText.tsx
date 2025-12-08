'use client';

import React from 'react';
import { EDITOR_FONTS, EDITOR_COLORS } from '@/app/editor/constants/editorTheme';

/**
 * EditorText 컴포넌트
 * - 모든 에디터 텍스트에 일관된 폰트 적용
 * - 색상 variant 지원
 */

type TextVariant = 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label';
type TextColor = 'primary' | 'secondary' | 'disabled' | 'brand';
type TextElement = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';

interface EditorTextProps {
  variant?: TextVariant;
  color?: TextColor;
  children: React.ReactNode;
  className?: string;
  as?: TextElement;
}

const variantStyles: Record<TextVariant, string> = {
  h1: 'text-2xl font-bold',
  h2: 'text-xl font-semibold',
  h3: 'text-lg font-semibold',
  body: 'text-base',
  caption: 'text-sm',
  label: 'text-sm font-medium',
};

const colorStyles: Record<TextColor, string> = {
  primary: `text-[${EDITOR_COLORS.text.primary}]`,
  secondary: `text-[${EDITOR_COLORS.text.secondary}]`,
  disabled: `text-[${EDITOR_COLORS.text.disabled}]`,
  brand: `text-[${EDITOR_COLORS.brand.primary}]`,
};

export default function EditorText({
  variant = 'body',
  color = 'primary',
  children,
  className = '',
  as,
}: EditorTextProps) {
  // as prop이 있으면 그것을 사용, 없으면 variant에 따라 자동 결정
  const defaultElement: Record<TextVariant, TextElement> = {
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    body: 'p',
    caption: 'span',
    label: 'span',
  };

  const Element = as || defaultElement[variant];

  const combinedClassName = `${variantStyles[variant]} ${colorStyles[color]} ${className}`.trim();

  return (
    <Element className={combinedClassName} style={{ fontFamily: EDITOR_FONTS.primary }}>
      {children}
    </Element>
  );
}
