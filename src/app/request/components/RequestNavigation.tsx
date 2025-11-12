'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SSoKButton } from '@/components/design-system/SSoKButton';

interface RequestNavigationProps {
  currentStep: number;
  totalSteps: number;
  onPrevious: () => void;
  onNext: () => void;
}

export default function RequestNavigation({
  currentStep,
  totalSteps,
  onPrevious,
  onNext
}: RequestNavigationProps) {
  return (
    <div className="flex gap-3 justify-between mt-8">
      <SSoKButton
        type="button"
        variant="ghost"
        onClick={onPrevious}
        disabled={currentStep === 1}
        className="!py-3 !px-6"
      >
        <ChevronLeft className="w-4 h-4 mr-2" />
        이전
      </SSoKButton>
      <SSoKButton
        type="button"
        variant="primary"
        onClick={onNext}
        className="!py-3 !px-6"
      >
        {currentStep === totalSteps ? '최종 확인' : '다음'}
        {currentStep !== totalSteps && <ChevronRight className="w-4 h-4 ml-2" />}
      </SSoKButton>
    </div>
  );
}
