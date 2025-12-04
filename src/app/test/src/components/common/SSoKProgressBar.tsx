import React from 'react';
import { Check } from 'lucide-react';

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
                  className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300 border-2 ${
                    isCompleted 
                      ? 'bg-[#6366F1] border-[#6366F1] text-white shadow-lg' 
                      : isCurrent 
                      ? 'bg-[#6366F1] border-[#6366F1] text-white shadow-xl shadow-[#6366F1]/30' 
                      : 'bg-white border-[#E2E8F0] text-[#94A3B8]'
                  }`}
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {isCompleted ? (
                    <Check className="w-7 h-7" strokeWidth={3} />
                  ) : (
                    <span className="text-xl">{stepNumber}</span>
                  )}
                </div>

                {/* Step Label */}
                <div className="mt-3 text-center">
                  <p
                    className={`transition-colors duration-300 ${
                      (isCompleted || isCurrent) ? 'text-[#1E293B]' : 'text-[#94A3B8]'
                    }`}
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {step.label}
                  </p>
                  <p 
                    className="text-[#64748B] mt-0.5 text-sm" 
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {step.description}
                  </p>
                </div>
              </div>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="flex-1 h-0.5 mx-4 mb-12">
                  <div
                    className={`h-full transition-all duration-300 rounded-full ${
                      stepNumber < currentStep ? 'bg-[#6366F1]' : 'bg-[#E2E8F0]'
                    }`}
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