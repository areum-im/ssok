/**
 * 에디터 애니메이션 상수
 * - Framer Motion variants 정의
 * - 모든 애니메이션 효과를 중앙에서 관리
 */

import { Variants } from 'framer-motion';

/**
 * 버튼 hover/tap 애니메이션
 */

// 기본 버튼 - 가장 많이 사용 (34회)
export const BUTTON_HOVER_LARGE = {
  whileHover: { scale: 1.05 },
  whileTap: { scale: 0.95 },
} as const;

// 작은 버튼 (17회 사용)
export const BUTTON_HOVER_SMALL = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.98 },
} as const;

// 아이콘 버튼 (4회 사용)
export const ICON_BUTTON_HOVER = {
  whileHover: { scale: 1.1 },
  whileTap: { scale: 0.9 },
} as const;

// Close 버튼 - 회전 효과
export const CLOSE_BUTTON_HOVER = {
  whileHover: { scale: 1.1, rotate: 90 },
  whileTap: { scale: 0.9 },
} as const;

/**
 * 모달 애니메이션
 */

// 모달 Backdrop - 페이드인/아웃 (8회 사용)
export const MODAL_BACKDROP_VARIANTS: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

// 모달 Content - 기본 스케일 (7회 사용)
export const MODAL_CONTENT_VARIANTS: Variants = {
  initial: { scale: 0.9, y: 20 },
  animate: { scale: 1, y: 0 },
  exit: { scale: 0.9, y: 20 },
};

// 모달 Content - 큰 y 이동 (2회 사용)
export const MODAL_CONTENT_VARIANTS_LARGE: Variants = {
  initial: { scale: 0.9, y: 30 },
  animate: { scale: 1, y: 0 },
  exit: { scale: 0.9, y: 30 },
};

/**
 * 리스트/카드 애니메이션
 */

// 리스트 아이템 Stagger (5회 사용)
export const LIST_ITEM_VARIANTS: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

// 카드 Hover 효과 (3회 사용)
export const CARD_HOVER = {
  whileHover: { y: -4, scale: 1.02 },
} as const;

// 체크마크 등장 애니메이션 (4회 사용)
export const CHECK_APPEAR_VARIANTS: Variants = {
  initial: { scale: 0 },
  animate: { scale: 1 },
};

/**
 * 일반 애니메이션
 */

// 페이드인
export const FADE_IN_VARIANTS: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};

// 슬라이드 업
export const SLIDE_UP_VARIANTS: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

// 슬라이드 다운
export const SLIDE_DOWN_VARIANTS: Variants = {
  initial: { opacity: 0, y: -20 },
  animate: { opacity: 1, y: 0 },
};

/**
 * 로딩/스피너 애니메이션
 */

// 로딩 스피너 회전
export const SPINNER_ROTATE = {
  animate: { rotate: 360 },
  transition: { duration: 2, repeat: Infinity, ease: 'linear' },
} as const;

// Pulse 애니메이션
export const PULSE_ANIMATION = {
  animate: { scale: [1, 1.05, 1] },
  transition: { duration: 2, repeat: Infinity },
} as const;

/**
 * Stagger Children 설정
 */

// 리스트용 - 0.1초 간격
export const STAGGER_CONTAINER_VARIANTS: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

// 빠른 Stagger - 0.05초 간격
export const STAGGER_FAST_VARIANTS: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};
