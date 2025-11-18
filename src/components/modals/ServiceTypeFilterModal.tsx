// src/app/review/components/ServiceTypeFilterModal.tsx
import React from 'react';
import { X } from 'lucide-react';
import { SERVICE_TYPES, SERVICE_DATA } from '@/app/partners/constants/partnerConstants';

interface ServiceTypeFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (serviceType: string | null) => void;
  selectedServiceType: string | null;
}

export function ServiceTypeFilterModal({ isOpen, onClose, onApply, selectedServiceType }: ServiceTypeFilterModalProps) {
  
  const handleSelect = (type: string) => {
    onApply(type);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 z-40 bg-black/30" 
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div 
          className="fixed sm:absolute bottom-0 sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 bg-card border-t sm:border border-border/30 rounded-t-2xl sm:rounded-xl shadow-2xl sm:shadow-lg w-full sm:w-[360px] max-h-[60vh] sm:max-h-[400px] z-20 animate-in slide-in-from-bottom sm:slide-in-from-top-2 fade-in duration-300 sm:duration-200 flex flex-col pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sm:hidden flex justify-center pt-2 pb-1 flex-shrink-0">
            <div className="w-10 h-1 bg-border/50 rounded-full" />
          </div>

          <div className="p-4 sm:p-4 border-b border-border/30 flex-shrink-0">
            <div className="flex items-center justify-between">
              <h3 className="text-foreground">이사 종류</h3>
              <button 
                onClick={onClose}
                className="sm:hidden w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-muted" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            <div className="space-y-2">
              {SERVICE_TYPES.map((service) => (
                <button
                  key={service}
                  onClick={() => {
                    onApply(service === '전체' ? null : service);
                    onClose();
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-200 flex items-center gap-3 ${
                    (selectedServiceType === service || (selectedServiceType === null && service === '전체'))
                      ? 'bg-primary text-white shadow-md'
                      : 'bg-accent text-foreground hover:bg-accent/80'
                  }`}
                >
                  <span className="text-2xl">{SERVICE_DATA[service as keyof typeof SERVICE_DATA].emoji}</span>
                  <div className="flex-1">
                    <div className="text-sm">{service}</div>
                    <div className={`text-xs mt-0.5 ${
                      (selectedServiceType === service || (selectedServiceType === null && service === '전체')) ? 'text-white/80' : 'text-muted'
                    }`}>
                      {SERVICE_DATA[service as keyof typeof SERVICE_DATA].description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
