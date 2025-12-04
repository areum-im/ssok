import React from 'react';
import { cn } from '@/lib/utils';

interface SSoKInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function SSoKInput({ 
  label, 
  error,
  className,
  ...props 
}: SSoKInputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block mb-2 text-foreground" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
          {label}
        </label>
      )}
      <input
        className={cn(
          'w-full px-4 py-3 bg-input-background border border-input rounded-xl',
          'text-foreground placeholder:text-muted',
          'focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent',
          'transition-all duration-200',
          'hover:border-primary/50',
          error && 'border-destructive focus:ring-destructive',
          className
        )}
        {...props}
      />
      {error && (
        <p className="mt-1 text-destructive animate-in fade-in-0 slide-in-from-top-1 duration-200">{error}</p>
      )}
    </div>
  );
}