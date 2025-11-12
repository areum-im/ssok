'use client';

import React from 'react';
import Link from 'next/link';
import { Home, Box } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKAlert } from '@/components/design-system/SSoKAlert';
import { Label } from '@/components/ui/label';

interface Layout {
  id: string;
  name: string;
  type?: string;
  area?: string;
  description?: string | null;
  thumbnailImage?: string | null;
  thumbnail?: string;
}

interface Step1LayoutProps {
  layoutId: string;
  layouts: Layout[];
  onOpenLayoutModal: () => void;
  isAuthenticated: boolean;
}

export default function Step1Layout({
  layoutId,
  layouts,
  onOpenLayoutModal,
  isAuthenticated
}: Step1LayoutProps) {
  const selectedLayout = layouts.find(layout => layout.id === layoutId);

  return (
    <SSoKCard>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Home className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-foreground">3D 배치 선택</h2>
          <p className="text-muted">{isAuthenticated ? '필수: 마이페이지에 저장된 3D 배치를 선택해주세요' : '선택사항: 더 정확한 견적을 위해 3D 배치를 선택하세요'}</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* 3D 배치 선택 */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <Label>내가 만든 3D 배치 선택 {isAuthenticated ? '(필수)' : '(선택사항)'}</Label>
            {isAuthenticated && (
              <SSoKButton
                type="button"
                variant="ghost"
                onClick={onOpenLayoutModal}
                className="!py-2 !px-4"
              >
                <Box className="w-4 h-4 mr-2" />
                3D 배치 선택하기
              </SSoKButton>
            )}
          </div>

          {isAuthenticated ? (
            // 로그인 상태: 선택된 3D 배치 표시 또는 선택 안내
            layoutId && selectedLayout ? (
              <div className="p-4 rounded-xl border-2 border-primary bg-primary/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Box className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-foreground">{selectedLayout.name}</p>
                    <p className="text-muted text-xs mt-0.5">
                      {selectedLayout.type} • {selectedLayout.area}
                    </p>
                  </div>
                </div>
                <SSoKButton
                  type="button"
                  variant="ghost"
                  onClick={onOpenLayoutModal}
                  className="!py-1 !px-3 text-muted hover:text-foreground"
                >
                  변경
                </SSoKButton>
              </div>
            ) : (
              <SSoKAlert>
                <p>마이페이지에 저장된 3D 배치를 선택하면 정확한 짐의 양을 파악하여 더 정확한 견적을 받을 수 있습니다.</p>
                <p className="mt-2 text-sm text-muted">
                  3D 배치를 아직 만들지 않으셨다면, <Link href="/editor" className="text-primary hover:underline">에디터</Link>에서 먼저 제작해주세요.
                </p>
              </SSoKAlert>
            )
          ) : (
            // 비로그인 상태: 로그인 필요 안내
            <SSoKAlert>
              <p>3D 배치 선택은 로그인 후 이용 가능합니다.</p>
              <p className="mt-2 text-sm text-muted">이 단계를 건너뛰고 다음 단계로 진행하려면 로그인이 필요합니다.</p>
            </SSoKAlert>
          )}
        </div>
      </div>
    </SSoKCard>
  );
}
