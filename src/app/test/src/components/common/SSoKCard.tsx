import React from 'react';
import { cn } from '../ui/utils';

interface SSoKCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export function SSoKCard({ children, className, onClick, style }: SSoKCardProps) {
  return (
    <div 
      className={cn(
        'bg-card rounded-xl p-6 shadow-sm border border-border/30',
        'animate-in fade-in-0 slide-in-from-bottom-4 duration-500',
        className
      )}
      onClick={onClick}
      style={style}
    >
      {children}
    </div>
  );
}
