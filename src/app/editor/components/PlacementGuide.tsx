"use client";

import { useEffect, useState } from "react";

interface PlacementGuideProps {
  isVisible: boolean; // placementInfo가 있을 때 true
}

export default function PlacementGuide({ isVisible }: PlacementGuideProps) {
  const [shake, setShake] = useState(false);

  useEffect(() => {
    // HW 추가: 방 밖 클릭 이벤트 리스너
    const handleOutsideClick = () => {
      setShake(true);
      setTimeout(() => setShake(false), 500);
    };

    window.addEventListener('placementOutsideRoom', handleOutsideClick as EventListener);
    return () => {
      window.removeEventListener('placementOutsideRoom', handleOutsideClick as EventListener);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div
      className={`
        fixed top-20 sm:top-28 lg:top-36 left-1/2 -translate-x-1/2 z-50
        bg-gradient-to-r from-blue-500 to-blue-600
        text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg shadow-2xl
        font-semibold text-sm sm:text-base lg:text-lg
        animate-fade-in-down
        pointer-events-none
        ${shake ? 'animate-shake' : ''}
      `}
    >
      <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
        {/* 아이콘 */}
        <div className="flex-shrink-0">
          <svg
            className="w-5 h-5 sm:w-6 sm:h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>

        {/* 텍스트 */}
        <span>방 안에 배치하세요</span>

        {/* ESC 힌트 */}
        <span className="text-xs text-blue-200 sm:ml-2 border border-blue-300 px-2 py-0.5 rounded whitespace-nowrap">
          ESC로 취소
        </span>
      </div>
    </div>
  );
}
