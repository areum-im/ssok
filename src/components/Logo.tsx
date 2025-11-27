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
      <svg
        width={config.icon}
        height={config.icon}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`gradient-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.primary} />
            <stop offset="100%" stopColor={colors.secondary} />
          </linearGradient>
        </defs>
        
        <path
          d="M20 8 L8 15 L8 28 L20 35 L20 22 Z"
          fill={`url(#gradient-${variant})`}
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
