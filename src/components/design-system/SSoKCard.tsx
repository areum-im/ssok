import React from 'react';
import { cn } from '@/lib/utils';

interface SSoKCardProps {
  children: React.ReactNode;
  className?: string;
}

export function SSoKCard({ children, className }: SSoKCardProps) {
  return (
    <div className={cn(
      'bg-card rounded-xl p-6 shadow-sm border border-border/30',
      'animate-in fade-in-0 slide-in-from-bottom-4 duration-500',
      className
    )}>
      {children}
    </div>
  );
}