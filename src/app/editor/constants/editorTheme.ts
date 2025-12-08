/**
 * 에디터 테마 상수
 * - 색상, 폰트, 애니메이션 등 모든 디자인 토큰 정의
 * - 모든 에디터 관련 컴포넌트에서 이 상수들을 import하여 사용
 */

/**
 * 색상 정의
 * - 하드코딩된 색상 값들을 중앙에서 관리
 */
export const EDITOR_COLORS = {
  // 텍스트 색상
  text: {
    primary: '#1E293B',      // 주요 텍스트 (헤더, 제목) - 37회 사용
    secondary: '#64748B',    // 보조 텍스트 (설명, 라벨) - 42회 사용
    disabled: '#94A3B8',     // 비활성 상태 - 3회 사용
  },

  // 브랜드 색상
  brand: {
    primary: '#6366F1',      // 주 브랜드 컬러 - 73회 사용
    primaryHover: '#5558E3', // hover 상태 - 15회 사용
    secondary: '#8B5CF6',    // 보조 브랜드 컬러 - 8회 사용
  },

  // 배경 색상
  background: {
    primary: '#FFFFFF',      // 기본 배경
    secondary: '#F8FAFC',    // 페이지/카드 배경 - 45회 사용
    tertiary: '#E2E8F0',     // 비활성 영역 - 12회 사용
  },

  // 테두리 색상
  border: {
    default: '#E2E8F0',      // 기본 테두리 - 52회 사용
    focus: '#6366F1',        // 포커스 상태 - 19회 사용
  },

  // 상태 색상
  status: {
    success: '#10B981',
    successDark: '#059669',
    error: '#EF4444',
    errorDark: '#DC2626',
    errorLight: '#FEE2E2',
    warning: '#F59E0B',
    info: '#3B82F6',
  },
} as const;

/**
 * 폰트 정의
 */
export const EDITOR_FONTS = {
  primary: 'GmarketSans, sans-serif',  // 143회 사용
} as const;

/**
 * 자주 사용되는 spacing 조합
 */
export const EDITOR_SPACING = {
  // 카드 패딩
  cardPadding: 'p-4',
  cardPaddingLarge: 'p-6',
  cardPaddingXLarge: 'p-8',

  // 버튼 패딩
  buttonSmall: 'px-3 py-1.5',
  buttonMedium: 'px-4 py-2',
  buttonLarge: 'px-6 py-3',

  // 아이콘 버튼
  iconButton: 'p-2',

  // 간격
  gapSmall: 'gap-2',
  gapMedium: 'gap-4',
  gapLarge: 'gap-6',
} as const;

/**
 * 테두리 관련 클래스
 */
export const EDITOR_BORDERS = {
  default: 'border border-[#E2E8F0]',
  thick: 'border-2 border-[#E2E8F0]',
  focus: 'focus:border-[#6366F1]',
  hover: 'hover:border-[#6366F1]',
  rounded: {
    small: 'rounded-lg',
    medium: 'rounded-xl',
    large: 'rounded-2xl',
    full: 'rounded-full',
  },
} as const;

/**
 * 그림자 효과
 */
export const EDITOR_SHADOWS = {
  small: 'shadow-sm',
  medium: 'shadow-md',
  large: 'shadow-lg',
  xl: 'shadow-xl',
  xxl: 'shadow-2xl',
} as const;

/**
 * 그라데이션 조합
 */
export const EDITOR_GRADIENTS = {
  brandPrimary: 'from-[#6366F1] to-[#8B5CF6]',        // 7회 사용
  blueIndigo: 'from-blue-500 to-indigo-600',          // 1회 사용
  purplePink: 'from-purple-500 to-pink-600',          // 2회 사용
  greenSuccess: 'from-[#10B981] to-[#059669]',        // 1회 사용
  redError: 'from-[#EF4444] to-[#DC2626]',            // 1회 사용
} as const;

/**
 * 트랜지션 효과
 */
export const EDITOR_TRANSITIONS = {
  all: 'transition-all',
  colors: 'transition-colors',
  transform: 'transition-transform',
  default: 'transition-all duration-200',
} as const;
