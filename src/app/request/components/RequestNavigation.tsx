'use client';

import React from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';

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
    <div className="flex justify-between pt-6">
      <button
        onClick={onPrevious}
        disabled={currentStep === 1}
        className={`px-6 py-3 rounded-xl border-2 transition-all ${
          currentStep === 1
            ? 'bg-[#E2E8F0] text-[#94A3B8] border-[#E2E8F0] cursor-not-allowed'
            : 'bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#6366F1]'
        }`}
        style={{ fontFamily: 'GmarketSans, sans-serif' }}
      >
        <ArrowLeft className="w-5 h-5 inline mr-2" />
        이전
      </button>
      <button
        onClick={onNext}
        className="px-8 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all shadow-lg"
        style={{ fontFamily: 'GmarketSans, sans-serif' }}
      >
        {currentStep === totalSteps ? '견적 요청 완료하기' : '다음'}
        {currentStep !== totalSteps && <ChevronRight className="w-5 h-5 inline ml-2" />}
      </button>
    </div>
  );
}
