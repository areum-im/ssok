import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Step {
  label: string;
  description: string;
}

interface SSoKProgressBarProps {
  steps: Step[];
  currentStep: number;
}

export function SSoKProgressBar({ steps, currentStep }: SSoKProgressBarProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          const isUpcoming = stepNumber > currentStep;

          return (
            <React.Fragment key={index}>
              <div className="flex flex-col items-center flex-1">
                {/* Step Circle */}
                <div
                  className={cn(
                    'w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all duration-300 border-2',
                    isCompleted && 'bg-primary border-primary text-primary-foreground',
                    isCurrent && 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/30',
                    isUpcoming && 'bg-card border-border text-muted'
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5 md:w-6 md:h-6" strokeWidth={3} />
                  ) : (
                    <span className="text-sm md:text-base">{stepNumber}</span>
                  )}
                </div>

                {/* Step Label */}
                <div className="mt-2 md:mt-3 text-center">
                  <p
                    className={cn(
                      'transition-colors duration-300 text-xs md:text-base',
                      (isCompleted || isCurrent) && 'text-foreground',
                      isUpcoming && 'text-muted'
                    )}
                  >
                    {step.label}
                  </p>
                  <p className="text-muted mt-0.5 text-[10px] md:text-xs hidden sm:block">{step.description}</p>
                </div>
              </div>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="flex-1 h-0.5 mx-1 md:mx-2 mb-8 md:mb-12">
                  <div
                    className={cn(
                      'h-full transition-all duration-300 rounded-full',
                      stepNumber < currentStep ? 'bg-primary' : 'bg-border'
                    )}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}