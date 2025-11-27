import React from 'react';
import { cn } from '@/lib/utils';

interface SSoKSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function SSoKSelect({
  label,
  error,
  options,
  className,
  ...props
}: SSoKSelectProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block mb-2 text-foreground">
          {label}
        </label>
      )}
      <select
        className={cn(
          'w-full px-4 py-3 bg-input-background border border-input rounded-xl',
          'text-foreground',
          'focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent',
          'transition-all duration-200',
          'hover:border-primary/50',
          'cursor-pointer',
          error && 'border-destructive focus:ring-destructive',
          className
        )}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-1 text-destructive animate-in fade-in-0 slide-in-from-top-1 duration-200">{error}</p>
      )}
    </div>
  );
}
