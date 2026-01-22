import React from 'react';

interface ModalFooterProps {
  children: React.ReactNode;
}

export default function ModalFooter({ children }: ModalFooterProps) {
  return (
    <div className="sticky bottom-0 bg-white border-t border-[#E2E8F0] px-6 py-8 z-10 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
      <div className="max-w-6xl mx-auto flex justify-end gap-3">
        {children}
      </div>
    </div>
  );
}
