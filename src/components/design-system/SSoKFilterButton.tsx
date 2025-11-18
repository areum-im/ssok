// src/components/design-system/SSoKFilterButton.tsx
import React from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, Filter, MapPin, Package } from 'lucide-react'; // Assuming these icons are used

interface SSoKFilterButtonProps {
  label: string;
  value?: string; // Current selected value to display
  subLabel?: string; // Additional descriptive text
  icon: React.ReactElement<{ className?: string }>;
  isActive: boolean;
  isMobile: boolean;
  onClick: () => void;
  showChevron?: boolean; // To show/hide ChevronDown icon
  isDropdownOpen?: boolean; // To control ChevronDown rotation
  className?: string;
}

export const SSoKFilterButton: React.FC<SSoKFilterButtonProps> = ({
  label,
  value,
  subLabel,
  icon,
  isActive,
  isMobile,
  onClick,
  showChevron = false,
  isDropdownOpen = false,
  className,
}) => {
  const iconColorClass = isActive ? 'text-white' : 'text-primary';
  const chevronColorClass = isActive ? 'text-white' : 'text-muted';

  const renderIcon = React.cloneElement(icon, {
    className: cn(icon.props.className, 'w-4 h-4 flex-shrink-0', iconColorClass),
  });

  const renderChevron = showChevron && (
    <ChevronDown
      className={cn(
        'w-4 h-4 flex-shrink-0 transition-transform',
        chevronColorClass,
        isDropdownOpen ? 'rotate-180' : ''
      )}
    />
  );

  if (isMobile) {
    return (
      <button
        onClick={onClick}
        className={cn(
          'px-3 py-2 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2 text-sm',
          isActive
            ? 'bg-primary text-white border-primary shadow-md'
            : 'bg-card text-foreground border-border/30 hover:bg-accent',
          className
        )}
      >
        {renderIcon}
        <span className="whitespace-nowrap">{value || label}</span>
        {renderChevron}
      </button>
    );
  }

  // Desktop view
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-4 py-3 rounded-xl border transition-all flex-shrink-0 flex items-center gap-2.5 min-w-[140px]',
        isActive
          ? 'bg-primary text-white border-primary shadow-md'
          : 'bg-card text-foreground border-border/30 hover:bg-accent',
        className
      )}
    >
      <div
        className={cn(
          'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
          isActive ? 'bg-white/20' : 'bg-primary/10'
        )}
      >
        {renderIcon}
      </div>
      <div className="flex flex-col items-start flex-1">
        <span className="text-sm">{value || label}</span>
        <span
          className={cn(
            'text-xs',
            isActive ? 'text-white/80' : 'text-muted'
          )}
        >
          {subLabel || (isActive ? '선택됨' : `${label} 선택`)}
        </span>
      </div>
      {renderChevron}
    </button>
  );
};
