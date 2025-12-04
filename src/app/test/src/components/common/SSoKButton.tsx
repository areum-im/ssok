import React from 'react';
import { cn } from '../ui/utils';

interface SSoKButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost';
  children: React.ReactNode;
}

export function SSoKButton({ 
  variant = 'primary', 
  children, 
  className,
  ...props 
}: SSoKButtonProps) {
  return (
    <button
      className={cn(
        'px-4 py-2.5 rounded-xl transition-all duration-200',
        'flex items-center justify-center',
        'hover:scale-[1.02] active:scale-[0.98]',
        variant === 'primary' && 'bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20',
        variant === 'ghost' && 'border border-transparent text-secondary hover:bg-accent hover:border-border',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
