"use client";

import { Drawer } from "vaul";

interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  title?: string;
  snapPoints?: number[];
  defaultSnap?: number;
}

export function BottomSheet({
  open,
  onOpenChange,
  children,
  title,
  snapPoints = [0.5, 0.85],
  defaultSnap = 0.5,
}: BottomSheetProps) {
  return (
    <Drawer.Root
      open={open}
      onOpenChange={onOpenChange}
      snapPoints={snapPoints}
      activeSnapPoint={defaultSnap}
      modal={false}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 flex flex-col bg-white rounded-t-2xl shadow-2xl max-h-[95vh] z-50">
          {/* 드래그 핸들 */}
          <div className="p-4 flex justify-center border-b border-gray-200">
            <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
          </div>

          {/* 제목 - 접근성을 위해 항상 렌더링 */}
          {title ? (
            <Drawer.Title asChild>
              <div className="px-6 py-3 border-b border-gray-200">
                <h3 className="text-lg font-bold text-gray-800">{title}</h3>
              </div>
            </Drawer.Title>
          ) : (
            <Drawer.Title className="sr-only">메뉴</Drawer.Title>
          )}

          {/* 내용 */}
          <div
            className="flex-1 overflow-y-auto"
            onTouchStart={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
          >
            {children}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
