import React from 'react';

interface LogoProps {
  variant?: 'default' | 'white' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export default function Logo({ 
  variant = 'default', 
  size = 'md',
  showText = true,
  className = '' 
}: LogoProps) {
  
  // Size configurations
  const sizeConfig = {
    sm: {
      icon: 24,
      text: 'text-lg',
      gap: 'gap-2'
    },
    md: {
      icon: 32,
      text: 'text-xl',
      gap: 'gap-3'
    },
    lg: {
      icon: 40,
      text: 'text-2xl',
      gap: 'gap-4'
    }
  };

  const config = sizeConfig[size];

  // Color configurations
  const colorConfig = {
    default: {
      primary: '#6366F1',
      secondary: '#8B5CF6',
      text: '#1E293B'
    },
    white: {
      primary: '#FFFFFF',
      secondary: '#F8FAFC',
      text: '#FFFFFF'
    },
    dark: {
      primary: '#1E293B',
      secondary: '#334155',
      text: '#1E293B'
    }
  };

  const colors = colorConfig[variant];

  return (
    <div className={`flex items-center ${config.gap} ${className}`}>
      {/* Logo Icon - 3D Box with Arrow (쏙 개념) */}
      <svg
        width={config.icon}
        height={config.icon}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* 아이소메트릭 박스 - 집/공간 컨셉 */}
        <defs>
          <linearGradient id={`gradient-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.primary} />
            <stop offset="100%" stopColor={colors.secondary} />
          </linearGradient>
        </defs>
        
        {/* 박스 왼쪽면 */}
        <path
          d="M20 8 L8 15 L8 28 L20 35 L20 22 Z"
          fill={`url(#gradient-${variant})`}
          opacity="0.8"
        />
        
        {/* 박스 오른쪽면 */}
        <path
          d="M20 8 L32 15 L32 28 L20 35 L20 22 Z"
          fill={colors.primary}
          opacity="0.95"
        />
        
        {/* 박스 윗면 */}
        <path
          d="M20 8 L8 15 L20 22 L32 15 Z"
          fill={colors.primary}
        />
        
        {/* 화살표 (쏙 들어가는 개념) */}
        <path
          d="M20 16 L20 26 M20 26 L17 23 M20 26 L23 23"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Logo Text */}
      {showText && (
        <span
          className={`${config.text} tracking-tight`}
          style={{ 
            fontFamily: 'GmarketSans, sans-serif',
            fontWeight: 'bold',
            color: colors.text
          }}
        >
          SSoK
        </span>
      )}
    </div>
  );
}

// 심플 버전 - 아이콘만
export function LogoIcon({ 
  variant = 'default', 
  size = 32,
  className = '' 
}: { 
  variant?: 'default' | 'white' | 'dark';
  size?: number;
  className?: string;
}) {
  const colorConfig = {
    default: {
      primary: '#6366F1',
      secondary: '#8B5CF6',
    },
    white: {
      primary: '#FFFFFF',
      secondary: '#F8FAFC',
    },
    dark: {
      primary: '#1E293B',
      secondary: '#334155',
    }
  };

  const colors = colorConfig[variant];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id={`gradient-icon-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={colors.primary} />
          <stop offset="100%" stopColor={colors.secondary} />
        </linearGradient>
      </defs>
      
      <path
        d="M20 8 L8 15 L8 28 L20 35 L20 22 Z"
        fill={`url(#gradient-icon-${variant})`}
        opacity="0.8"
      />
      
      <path
        d="M20 8 L32 15 L32 28 L20 35 L20 22 Z"
        fill={colors.primary}
        opacity="0.95"
      />
      
      <path
        d="M20 8 L8 15 L20 22 L32 15 Z"
        fill={colors.primary}
      />
      
      <path
        d="M20 16 L20 26 M20 26 L17 23 M20 26 L23 23"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// 텍스트 전용 버전
export function LogoText({ 
  variant = 'default',
  size = 'md',
  className = ''
}: {
  variant?: 'default' | 'white' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const colorConfig = {
    default: '#1E293B',
    white: '#FFFFFF',
    dark: '#1E293B'
  };

  const sizeConfig = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl'
  };

  return (
    <span
      className={`${sizeConfig[size]} tracking-tight ${className}`}
      style={{ 
        fontFamily: 'GmarketSans, sans-serif',
        fontWeight: 'bold',
        color: colorConfig[variant]
      }}
    >
      SSoK
    </span>
  );
}
