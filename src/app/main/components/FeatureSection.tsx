// components/FeatureSection.tsx
// 섹션 2 
"use client";

import { useState } from 'react';
import Image from 'next/image';

// [데이터] SSoK 3D 에디터의 6가지 핵심 기능을 정의합니다.
// (지난번에 제안해 드린 아이디어를 기반으로 구성)
const FEATURES = [
  {
    id: 'easy_drag_drop',
    name: '간편한 드래그 앤 드롭',
    modal: {
      description: '전문 3D 프로그램을 배울 필요가 없습니다. 원하는 가구를 마우스로 끌어다 놓기만 하면(Drag & Drop) 배치가 직관적으로 완성됩니다.',
      image: '/images/features/feature-drag-drop.png' // [교체 필요]
    }
  },
  {
    id: 'accurate_size',
    name: '정확한 실측 설계',
    modal: {
      description: '시작할 때 방의 실제 가로/세로 크기를 입력하세요. 모든 가구가 정확한 실측 비율로 배치되어, 이사 후 가구가 안 들어가는 불상사를 미리 막아줍니다.',
      image: '/images/features/feature-size.png' // [교체 필요]
    }
  },
  {
    id: 'library',
    name: '핵심 가구 라이브러리',
    modal: {
      description: '침대, 소파, 책상, 옷장, 냉장고까지. 이사에 꼭 필요한 핵심 가구 3D 모델이 기본으로 제공됩니다. 따로 모델을 찾을 필요가 없습니다.',
      image: '/images/features/feature-library.png' // [교체 필요]
    }
  },
  {
    id: 'auto_2d',
    name: '2D 도면 자동 변환',
    modal: {
      description: '3D 작업이 끝나면 SSoK이 이 배치도를 파트너가 보기 쉬운 2D 도면(PDF)으로 자동 변환하여 전달합니다.',
      image: '/images/features/feature-2d.png' // [교체 필요]
    }
  },
  {
    id: 'save_load',
    name: '내 배치도 저장/수정',
    modal: {
      description: '언제든 다시 불러와 수정할 수 있고, A안, B안 등 여러 가지 버전을 만들어 비교할 수 있습니다.',
      image: '/images/features/feature-save.png' // [교체 필요]
    }
  },
];

/**
 * 메인 페이지 두 번째 섹션 (제품/서비스 상세 기능 소개)
 * [수정됨] 클릭 시 버튼 자체가 '설명 박스'로 확장되는 UI로 변경
 */
const FeatureSection = () => {
  // [수정] 'null' 상태를 없애고, 항상 첫 번째 기능이 선택되도록 초기값 설정
  const [activeFeatureId, setActiveFeatureId] = useState<string>(FEATURES[0].id);

  // [신규] 위/아래 화살표 네비게이션 함수
  const handleNavigate = (direction: 'up' | 'down') => {
    // 현재 활성화된 기능의 인덱스(순번)를 찾습니다.
    const currentIndex = FEATURES.findIndex(f => f.id === activeFeatureId);

    let nextIndex;
    if (direction === 'up') {
      // '위' 화살표: 인덱스를 1 감소 (0보다 작아지면, 마지막 인덱스로 순환)
      nextIndex = (currentIndex - 1 + FEATURES.length) % FEATURES.length;
    } else {
      // '아래' 화살표: 인덱스를 1 증가 (배열 길이를 넘어가면, 0번 인덱스로 순환)
      nextIndex = (currentIndex + 1) % FEATURES.length;
    }
    // 다음 인덱스에 해당하는 기능 ID로 '활성 상태'를 업데이트합니다.
    setActiveFeatureId(FEATURES[nextIndex].id);
  };

  // [수정] 토글(toggle) 대신 '선택(select)' 함수
  const handleSelectFeature = (featureId: string) => {
    setActiveFeatureId(featureId); // 클릭된 ID로 활성 상태를 변경
  };

  // [수정] 이제 activeFeatureId는 'null'이 될 수 없으므로,
  // activeFeatureData는 항상 존재합니다. (뒤에 !를 붙여 TypeScript에 확신을 줌)
  const activeFeatureData = FEATURES.find(f => f.id === activeFeatureId)!;

  return (
    <section className="py-20 md:py-32 bg-background-dark text-white">
      {/* 섹션 제목 (동일) */}
      <h2 className="text-4xl md:text-5xl font-bold text-center">
        보다 자세히 들여다보기.
      </h2>

      {/* 콘텐츠 영역 (그리드 레이아웃) (동일) */}
      <div className="container mx-auto mt-16 grid grid-cols-1 md:grid-cols-3 gap-12 items-center px-6">
        
        {/* =======================================================
           [수정됨] 왼쪽: 기능 목록
           =======================================================
        */}
        <nav className="flex flex-col items-center md:items-start gap-3 w-full">
          {/* FEATURES 배열을 순회(map)하며 '버튼' 또는 '설명 박스'를 생성 */}
          {FEATURES.map((feature) => {
            // 현재 순회 중인 기능이 활성화된 기능인지 확인
            const isActive = activeFeatureId === feature.id;

            // [핵심 로직]
            // 'isActive' 상태에 따라 두 가지 다른 UI를 렌더링
            return isActive ? (
              // [CASE 1] 활성화된 아이템 (설명 박스 + 네비게이션)
              <div 
                key={feature.id} 
                className="w-full max-w-xs md:max-w-none animate-fade-in-up"
              >
                {/* (A) 위쪽 화살표 */}
                <button
                  onClick={() => handleNavigate('up')}
                  className="w-full flex justify-center p-2 rounded-full hover:bg-surface-dark transition-colors"
                  aria-label="이전 기능 보기"
                >
                  <span className="material-symbols-outlined text-muted-dark">expand_less</span>
                </button>
                
                {/* (B) 설명 박스 (이미지 레이아웃 참고) */}
                <div className="p-5 rounded-xl bg-surface-dark/90 backdrop-blur-sm">
                  {/* (이미지) '디스플레이' 같은 활성 키워드 */}
                  <span className="text-lg font-bold text-white">{feature.name}</span>
                  {/* (이미지) 설명 텍스트 */}
                  <p className="text-muted-dark text-sm mt-2">
                    {feature.modal.description}
                  </p>
                </div>

                {/* (C) 아래쪽 화살표 */}
                <button
                  onClick={() => handleNavigate('down')}
                  className="w-full flex justify-center p-2 rounded-full hover:bg-surface-dark transition-colors"
                  aria-label="다음 기능 보기"
                >
                  <span className="material-symbols-outlined text-muted-dark">expand_more</span>
                </button>
              </div>
            ) : (
              // [CASE 2] 비활성화된 아이템 (버튼)
              <button
                key={feature.id}
                onClick={() => handleSelectFeature(feature.id)} // 클릭 시 이 ID를 활성화
                // (이전 코드의 버튼 스타일)
                className="group flex items-center gap-2.5 text-lg font-medium bg-surface-dark/80 hover:bg-surface-dark w-full max-w-xs md:max-w-none justify-start px-5 py-3 rounded-full transition-all duration-300"
              >
                <span className="material-symbols-outlined text-muted-dark group-hover:text-primary transition-colors">
                  add_circle
                </span>
                <span>{feature.name}</span>
              </button>
            );
          })}
        </nav>

        {/* =======================================================
           [수정됨] 오른쪽: 메인 이미지 영역
           =======================================================
        */}
        <div className="relative w-full md:col-span-2 mt-8 md:mt-0 min-h-[400px]">
          {/* [수정]
            이제 '기본 이미지'가 따로 없고, 항상 '활성화된 이미지'만 보여줍니다.
            'key'를 'activeFeatureData.id'로 설정하면, 
            이 ID가 바뀔 때마다 React가 <Image> 컴포넌트를
            '완전히 새로운' 컴포넌트로 인식하여 'animate-fade-in-up' 애니메이션을
            매번 다시 실행시켜 줍니다. (부드러운 전환 효과)
          */}
          <Image
            key={activeFeatureData.id} 
            src={activeFeatureData.modal.image}
            alt={activeFeatureData.name}
            width={1200}
            height={800}
            className="w-full h-auto rounded-lg animate-fade-in-up" // (code.html) 애니메이션 적용
          />
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;