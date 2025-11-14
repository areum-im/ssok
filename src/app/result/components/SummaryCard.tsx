'use client';

import React from 'react';

interface SummaryCardProps {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  isSelected: boolean;
  onClick: () => void;
}

export default function SummaryCard({ title, subtitle, icon, isSelected, onClick }: SummaryCardProps) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full p-6 text-left rounded-3xl 
        shadow-[0px_2px_8px_rgba(0,0,0,0.2)]
        transition-all duration-300 ease-in-out border-2
        ${isSelected 
          ? 'bg-white border-[#6841E3]' 
          : 'bg-[#FAFAFA] border-transparent hover:bg-white hover:border-[#D360F0]/50'
        }
      `}
    >
      <div className="flex items-center gap-4">
        <div className={`flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-xl ${isSelected ? 'bg-[#F5EBE4]' : 'bg-gray-200'}`}>
          {icon}
        </div>
        <div>
          <h3 className={`font-bold text-lg text-[#212121]`}>
            {title}
          </h3>
          {subtitle && (
            <p className="text-sm text-[#5D5753]">{subtitle}</p>
          )}
        </div>
      </div>
    </button>
  );
}
