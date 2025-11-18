// src/components/design-system/SSoKSortButton.tsx
import React from 'react';
import { cn } from '@/lib/utils';

interface SSoKSortButtonProps {
  label: string;
  icon: React.ReactElement<{ className?: string }>;
  isActive: boolean;
  onClick: () => void;
  size?: 'sm' | 'md';
  className?: string;
}

export const SSoKSortButton: React.FC<SSoKSortButtonProps> = ({
  label,
  icon,
  isActive,
  onClick,
  size = 'md',
  className,
}) => {
  const sizeClasses = {
    sm: 'px-3 py-2 text-xs gap-1.5',
    md: 'px-3 py-2 text-sm gap-1.5',
  };

  const iconSizeClasses = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        'rounded-xl border transition-all flex-shrink-0 flex items-center',
        sizeClasses[size],
        isActive
          ? 'bg-primary text-white border-primary shadow-md'
          : 'bg-card text-foreground border-border/30 hover:bg-accent',
        className
      )}
    >
      {React.cloneElement(icon, { className: cn(icon.props.className, iconSizeClasses[size]) })}
      <span>{label}</span>
    </button>
  );
};
