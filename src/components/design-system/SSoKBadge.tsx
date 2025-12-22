import React from 'react';
import { cn } from '@/lib/utils';

interface SSoKBadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error' | 'new' | 'info';
  icon?: React.ReactNode;
  className?: string;
}

export function SSoKBadge({
  children,
  variant = 'default',
  icon,
  className
}: SSoKBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs transition-all duration-200',
        variant === 'default' && 'bg-accent text-muted border border-border',
        variant === 'primary' && 'bg-primary/10 text-primary border border-primary/20',
        variant === 'success' && 'bg-green-50 text-green-700 border border-green-200',
        variant === 'warning' && 'bg-amber-50 text-amber-700 border border-amber-200',
        variant === 'error' && 'bg-red-50 text-red-700 border border-red-200',
        variant === 'new' && 'bg-[#6366F1] text-white',
        variant === 'info' && 'bg-blue-50 text-blue-600 border border-blue-200',
        className
      )}
    >
      {icon}
      {children}
    </span>
  );
}
