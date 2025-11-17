// src/app/review/components/ServiceTypeFilterModal.tsx
import React from 'react';
import { X, Package, Building2, Globe } from 'lucide-react';

interface ServiceTypeFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (serviceType: string | null) => void;
  selectedServiceType: string | null;
}

const serviceTypeDetails: Record<string, { icon: React.ReactNode; description: string }> = {
  '포장이사': { icon: <Package className="w-6 h-6" />, description: '짐 포장부터 정리까지 전문가가' },
  '일반이사': { icon: <Package className="w-6 h-6" />, description: '기본 이사 서비스' },
  '원룸이사': { icon: <Building2 className="w-6 h-6" />, description: '원룸, 오피스텔 이사' },
  '사무실이사': { icon: <Building2 className="w-6 h-6" />, description: '사무실, 상업 공간 이사' },
  '보관이사': { icon: <Package className="w-6 h-6" />, description: '보관 서비스 포함' }
};

export function ServiceTypeFilterModal({ isOpen, onClose, onApply, selectedServiceType }: ServiceTypeFilterModalProps) {
  
  const handleSelect = (type: string | null) => {
    onApply(type);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 bg-foreground/40 z-40" 
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div 
          className="w-full max-w-sm bg-card rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[500px] pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-5 py-4 border-b border-border/30 flex items-center justify-between">
            <h4 className="text-foreground">이사 종류</h4>
            <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors">
              <X className="w-5 h-5 text-muted" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <button
              onClick={() => handleSelect(null)}
              className={`w-full mb-3 p-4 rounded-xl border transition-all flex items-center gap-3 ${
                selectedServiceType === null
                  ? 'bg-primary text-white border-primary'
                  : 'bg-card border-border/30 hover:bg-accent'
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                selectedServiceType === null ? 'bg-white/20' : 'bg-primary/10'
              }`}>
                <Globe className={`w-5 h-5 ${selectedServiceType === null ? 'text-white' : 'text-primary'}`} />
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm mb-0.5">전체</div>
                <div className={`text-xs ${selectedServiceType === null ? 'text-white/80' : 'text-muted'}`}>
                  모든 이사 서비스
                </div>
              </div>
            </button>
            {Object.entries(serviceTypeDetails).map(([type, details]) => (
              <button
                key={type}
                onClick={() => handleSelect(type)}
                className={`w-full mb-3 p-4 rounded-xl border transition-all flex items-center gap-3 ${
                  selectedServiceType === type
                    ? 'bg-primary text-white border-primary'
                    : 'bg-card border-border/30 hover:bg-accent'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  selectedServiceType === type ? 'bg-white/20' : 'bg-primary/10'
                }`}>
                  <div className={selectedServiceType === type ? 'text-white' : 'text-primary'}>
                    {details.icon}
                  </div>
                </div>
                <div className="flex-1 text-left">
                  <div className="text-sm mb-0.5">{type}</div>
                  <div className={`text-xs ${selectedServiceType === type ? 'text-white/80' : 'text-muted'}`}>
                    {details.description}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
