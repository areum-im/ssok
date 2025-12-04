import React from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '../ui/utils';

interface SSoKAlertProps {
  children: React.ReactNode;
  className?: string;
}

export function SSoKAlert({ children, className }: SSoKAlertProps) {
  return (
    <div className={cn(
      'bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3',
      'animate-in fade-in-0 slide-in-from-top-2 duration-300',
      className
    )}>
      <AlertCircle className="w-5 h-5 text-amber-700 mt-0.5 flex-shrink-0" />
      <div className="text-amber-700">
        {children}
      </div>
    </div>
  );
}
