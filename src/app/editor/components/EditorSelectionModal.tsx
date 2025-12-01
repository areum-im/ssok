'use client';

import React from 'react';
import { Search, Upload, PencilRuler } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';

interface EditorSelectionModalProps {
  onSelect: (mode: 'search' | 'upload' | 'draw') => void;
}

export default function EditorSelectionModal({ onSelect }: EditorSelectionModalProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-black/30" />

      <SSoKCard className="relative w-full max-w-2xl mx-4 p-8 animate-fadeIn">
        <div className="text-center mb-8">
          <h2 className="text-3xl mb-3">도면을 어떻게 만드시겠습니까?</h2>
          <p className="text-muted text-sm">
            아래 세 가지 방법 중 하나를 선택해주세요
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 도면 검색 */}
          <button
            onClick={() => onSelect('search')}
            className="group p-6 rounded-xl border-2 border-border hover:border-primary hover:bg-primary/5 transition-all duration-200 text-center"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
              <Search className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg mb-2 group-hover:text-primary transition-colors">
              도면 검색
            </h3>
            <p className="text-sm text-muted">
              주소로 기존 도면 찾기
            </p>
          </button>

          {/* 도면 이미지 업로드 */}
          <button
            onClick={() => onSelect('upload')}
            className="group p-6 rounded-xl border-2 border-border hover:border-primary hover:bg-primary/5 transition-all duration-200 text-center"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg mb-2 group-hover:text-primary transition-colors">
              도면 이미지 업로드
            </h3>
            <p className="text-sm text-muted">
              내 도면 파일 업로드
            </p>
          </button>

          {/* 도면 그리기 */}
          <button
            onClick={() => onSelect('draw')}
            className="group p-6 rounded-xl border-2 border-border hover:border-primary hover:bg-primary/5 transition-all duration-200 text-center"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
              <PencilRuler className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg mb-2 group-hover:text-primary transition-colors">
              도면 그리기
            </h3>
            <p className="text-sm text-muted">
              직접 벽과 방 그리기
            </p>
          </button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-muted">
            💡 Tip: 도면은 자동 저장되며, 언제든지 마이페이지에서 확인할 수 있습니다
          </p>
        </div>
      </SSoKCard>
    </div>
  );
}
