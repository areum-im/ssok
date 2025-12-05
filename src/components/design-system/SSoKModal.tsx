import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

// description prop을 필수(optional이 아님)로 처리할지 여부에 따라 인터페이스는 그대로 둡니다.
interface SSoKModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  description?: string; // Optional prop
}

export function SSoKModal({
  isOpen,
  onClose,
  children,
  title,
  description, // <-- description prop 추가
}: SSoKModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className={cn(
        "relative bg-card rounded-xl shadow-2xl max-w-3xl w-full mx-4 max-h-[85vh] overflow-y-auto",
        "animate-in fade-in-0 zoom-in-95 duration-200"
      )}>
        {/* Header (title이나 description 중 하나라도 있으면 렌더링) */}
        {(title || description) && ( // <-- title이 없어도 description이 있으면 렌더링되도록 조건 수정
          <div className="sticky top-0 bg-card border-b border-border/30 px-6 py-4 flex flex-col rounded-t-xl">
            <div className="flex items-center justify-between w-full mb-2">
              {/* title이 있을 때만 <h2> 렌더링 */}
              {title && <h2 className="text-foreground">{title}</h2>} 
              
              {/* title이 없을 경우를 대비해 placeholder를 비워두거나, 
                  justify-end로 버튼만 오른쪽으로 보내는 방식을 고려할 수 있으나, 
                  여기서는 title이 없을 경우 <h2>를 렌더링하지 않도록 합니다. */}
              
              <button
                onClick={onClose}
                // title이 없을 경우 버튼을 오른쪽 끝으로 보내기 위해 margin-left: auto를 추가할 수 있습니다.
                // 다만 현재 구조에서는 title이 없을 경우 flex의 justify-content: space-between 때문에 버튼이 왼쪽으로 붙을 수 있습니다.
                // 간단히 title이 있을 때만 <h2>를 렌더링하고, 버튼은 항상 오른쪽에 위치하도록 합니다.
                className={cn(
                    "w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors",
                    !title && "ml-auto" // title이 없으면 버튼을 오른쪽 끝으로 밀어줍니다.
                )}
              >
                <X className="w-5 h-5 text-muted" />
              </button>
            </div>
            
            {/* description이 있을 때만 <p> 렌더링 */}
            {description && (
              <p className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {description}
              </p>
            )}
          </div>
        )}
        
        {/* Content */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}