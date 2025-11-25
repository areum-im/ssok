import React from 'react';
import { cn } from '@/lib/utils';

interface SSoKButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'outline' | 'error';
  size?: 'sm' | 'md' | 'lg'; // size prop 추가
  children: React.ReactNode;
}

export function SSoKButton({ 
  variant = 'primary', 
  size = 'md', // 기본값 'md'
  children, 
  className,
  ...props 
}: SSoKButtonProps) {
  return (
    <button
      className={cn(
        'rounded-xl transition-all duration-200',
        'hover:scale-[1.02] active:scale-[0.98]',
        size === 'sm' && 'px-3 py-2 text-sm',
        size === 'md' && 'px-4 py-2.5',
        size === 'lg' && 'px-5 py-3 text-lg',
        variant === 'primary' && 'bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20',
        variant === 'ghost' && 'border border-transparent text-secondary hover:bg-accent hover:border-border',
        variant === 'outline' && 'border border-border text-foreground hover:bg-accent',
        variant === 'error' && 'bg-error text-white hover:bg-error/90',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}