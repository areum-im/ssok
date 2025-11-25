import React from 'react';

export const PersonalMemberSvg = () => {
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* 집 */}
      <path d="M60 25L25 50V85C25 87.7614 27.2386 90 30 90H50V70H70V90H90C92.7614 90 95 87.7614 95 85V50L60 25Z" fill="#6366F1" opacity="0.2"/>
      <path d="M60 25L25 50V85C25 87.7614 27.2386 90 30 90H50V70H70V90H90C92.7614 90 95 87.7614 95 85V50L60 25Z" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      
      {/* 문 */}
      <rect x="50" y="70" width="20" height="20" fill="#6366F1" opacity="0.3"/>
      
      {/* 창문 왼쪽 */}
      <rect x="35" y="60" width="10" height="10" rx="1" fill="#6366F1" opacity="0.4"/>
      
      {/* 창문 오른쪽 */}
      <rect x="75" y="60" width="10" height="10" rx="1" fill="#6366F1" opacity="0.4"/>
      
      {/* 지붕 */}
      <path d="M20 50L60 20L100 50" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      
      {/* 박스들 */}
      <g opacity="0.8">
        {/* 박스 1 */}
        <rect x="15" y="92" width="15" height="15" rx="2" fill="#6366F1" opacity="0.3"/>
        <rect x="15" y="92" width="15" height="15" rx="2" stroke="#6366F1" strokeWidth="1.5"/>
        <line x1="15" y1="99.5" x2="30" y2="99.5" stroke="#6366F1" strokeWidth="1.5"/>
        <line x1="22.5" y1="92" x2="22.5" y2="107" stroke="#6366F1" strokeWidth="1.5"/>
        
        {/* 박스 2 */}
        <rect x="90" y="92" width="15" height="15" rx="2" fill="#6366F1" opacity="0.3"/>
        <rect x="90" y="92" width="15" height="15" rx="2" stroke="#6366F1" strokeWidth="1.5"/>
        <line x1="90" y1="99.5" x2="105" y2="99.5" stroke="#6366F1" strokeWidth="1.5"/>
        <line x1="97.5" y1="92" x2="97.5" y2="107" stroke="#6366F1" strokeWidth="1.5"/>
      </g>
      
      {/* 3D 그리드 효과 */}
      <g opacity="0.3">
        <circle cx="40" cy="40" r="2" fill="#6366F1"/>
        <circle cx="80" cy="40" r="2" fill="#6366F1"/>
        <circle cx="40" cy="80" r="2" fill="#6366F1"/>
        <circle cx="80" cy="80" r="2" fill="#6366F1"/>
      </g>
    </svg>
  );
};
