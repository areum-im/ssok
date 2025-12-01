import React from 'react';
import { cn } from '@/lib/utils';

interface SSoKCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

export function SSoKCard({ children, className, ...props }: SSoKCardProps) {
  return (
    <div
      className={cn(
        'bg-card rounded-xl p-6 shadow-sm border border-border/30',
        'animate-in fade-in-0 slide-in-from-bottom-4 duration-500',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}