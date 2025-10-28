// app/components/LoadingOverlay.tsx
import React from "react";

export default function LoadingOverlay() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm transition-opacity duration-300">
      <div className="flex flex-col items-center space-y-4">
        {/* 스피너 (Tailwind CSS로만 구현) */}
        <div className="w-16 h-16 border-4 border-t-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-white text-lg font-semibold tracking-wide">
          데이터 로딩 중...
        </p>
      </div>
    </div>
  );
}
