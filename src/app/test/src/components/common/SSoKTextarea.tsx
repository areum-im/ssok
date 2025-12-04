import React from 'react';
import { cn } from '../ui/utils';

interface SSoKTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function SSoKTextarea({ 
  label, 
  error,
  className,
  ...props 
}: SSoKTextareaProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block mb-2 text-foreground">
          {label}
        </label>
      )}
      <textarea
        className={cn(
          'w-full px-4 py-3 bg-input-background border border-input rounded-xl',
          'text-foreground placeholder:text-muted',
          'focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent',
          'transition-all duration-200 resize-none',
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
