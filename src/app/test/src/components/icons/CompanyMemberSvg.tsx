import React from 'react';

export const CompanyMemberSvg = () => {
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* 트럭 본체 */}
      <rect x="50" y="55" width="45" height="30" rx="3" fill="#6366F1" opacity="0.2"/>
      <rect x="50" y="55" width="45" height="30" rx="3" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      
      {/* 트럭 캐빈 */}
      <path d="M45 65H30C27.7909 65 26 66.7909 26 69V85H50V65H45Z" fill="#6366F1" opacity="0.3"/>
      <path d="M45 65H30C27.7909 65 26 66.7909 26 69V85H50V65H45Z" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      
      {/* 트럭 창문 */}
      <rect x="30" y="68" width="12" height="10" rx="1" fill="#6366F1" opacity="0.4"/>
      
      {/* 화물칸 장식선 */}
      <line x1="58" y1="60" x2="88" y2="60" stroke="#6366F1" strokeWidth="1.5" opacity="0.5"/>
      <line x1="58" y1="70" x2="88" y2="70" stroke="#6366F1" strokeWidth="1.5" opacity="0.5"/>
      <line x1="58" y1="80" x2="88" y2="80" stroke="#6366F1" strokeWidth="1.5" opacity="0.5"/>
      
      {/* 바퀴 뒤 */}
      <circle cx="38" cy="88" r="6" fill="#6366F1" opacity="0.2"/>
      <circle cx="38" cy="88" r="6" stroke="#6366F1" strokeWidth="2.5"/>
      <circle cx="38" cy="88" r="3" fill="#6366F1" opacity="0.4"/>
      
      {/* 바퀴 앞 */}
      <circle cx="82" cy="88" r="6" fill="#6366F1" opacity="0.2"/>
      <circle cx="82" cy="88" r="6" stroke="#6366F1" strokeWidth="2.5"/>
      <circle cx="82" cy="88" r="3" fill="#6366F1" opacity="0.4"/>
      
      {/* 박스 아이콘들 (화물) */}
      <g opacity="0.6">
        {/* 박스 1 */}
        <rect x="58" y="62" width="10" height="10" rx="1" fill="#6366F1" opacity="0.3"/>
        <rect x="58" y="62" width="10" height="10" rx="1" stroke="#6366F1" strokeWidth="1.2"/>
        
        {/* 박스 2 */}
        <rect x="70" y="62" width="10" height="10" rx="1" fill="#6366F1" opacity="0.3"/>
        <rect x="70" y="62" width="10" height="10" rx="1" stroke="#6366F1" strokeWidth="1.2"/>
        
        {/* 박스 3 */}
        <rect x="64" y="73" width="10" height="10" rx="1" fill="#6366F1" opacity="0.3"/>
        <rect x="64" y="73" width="10" height="10" rx="1" stroke="#6366F1" strokeWidth="1.2"/>
      </g>
      
      {/* 전문가 체크 마크 */}
      <g>
        <circle cx="85" cy="35" r="12" fill="#6366F1" opacity="0.2"/>
        <circle cx="85" cy="35" r="12" stroke="#6366F1" strokeWidth="2"/>
        <path d="M80 35L83 38L90 31" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      
      {/* 별 (전문성) */}
      <path d="M35 35L36.5 39.5H41L37.5 42L39 46.5L35 43.5L31 46.5L32.5 42L29 39.5H33.5L35 35Z" fill="#6366F1" opacity="0.3" stroke="#6366F1" strokeWidth="1.5"/>
    </svg>
  );
};
