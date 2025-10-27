// components/FeatureSection.tsx
// 섹션 2
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

// [데이터] SSoK 3D 에디터의 6가지 핵심 기능을 정의합니다.
// (지난번에 제안해 드린 아이디어를 기반으로 구성)
const FEATURES = [
  {
    id: "easy_drag_drop",
    name: "간편한 드래그 앤 드롭",
    modal: {
      description:
        "전문 3D 프로그램을 배울 필요가 없습니다. 원하는 가구를 마우스로 끌어다 놓기만 하면(Drag & Drop) 배치가 직관적으로 완성됩니다.",
      image: "/images/features/feature-drag-drop.png", // [교체 필요]
    },
  },
  {
    id: "accurate_size",
    name: "정확한 실측 설계",
    modal: {
      description:
        "시작할 때 방의 실제 가로/세로 크기를 입력하세요. 모든 가구가 정확한 실측 비율로 배치되어, 이사 후 가구가 안 들어가는 불상사를 미리 막아줍니다.",
      image: "/images/features/feature-size.png", // [교체 필요]
    },
  },
  {
    id: "library",
    name: "핵심 가구 라이브러리",
    modal: {
      description:
        "침대, 소파, 책상, 옷장, 냉장고까지. 이사에 꼭 필요한 핵심 가구 3D 모델이 기본으로 제공됩니다. 따로 모델을 찾을 필요가 없습니다.",
      image: "/images/features/feature-library.png", // [교체 필요]
    },
  },
  {
    id: "auto_2d",
    name: "2D 도면 자동 변환",
    modal: {
      description:
        "3D 작업이 끝나면 SSoK이 이 배치도를 파트너가 보기 쉬운 2D 도면(PDF)으로 자동 변환하여 전달합니다.",
      image: "/images/features/feature-2d.png", // [교체 필요]
    },
  },
  {
    id: "save_load",
    name: "내 배치도 저장/수정",
    modal: {
      description:
        "언제든 다시 불러와 수정할 수 있고, A안, B안 등 여러 가지 버전을 만들어 비교할 수 있습니다.",
      image: "/images/features/feature-save.png", // [교체 필요]
    },
  },
];

/**
 * 메인 페이지 두 번째 섹션 (제품/서비스 상세 기능 소개)
 * [수정됨] 클릭 시 버튼 자체가 '설명 박스'로 확장되는 UI로 변경
 */
const FeatureSection = () => {
  const [activeFeatureId, setActiveFeatureId] = useState<string | null>(
    FEATURES[0].id
  );

  // [추가] 각 기능 항목의 DOM요소를 저장하기 위한 변수
  const featureRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const activeIndex = FEATURES.findIndex((f) => f.id === activeFeatureId);
    if (activeIndex !== -1 && featureRefs.current[activeIndex]) {
      featureRefs.current[activeIndex]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [activeFeatureId]);

  // [수정] 토글(toggle) 대신 '선택(select)' 함수
  const handleSelectFeature = (featureId: string) => {
    setActiveFeatureId((prevId) => (prevId === featureId ? null : featureId)); // 클릭된 ID로 활성 상태를 변경
  };

  // [수정] 이제 activeFeatureId는 'null'이 될 수 없으므로 '!'를 제거합니다.
  const activeFeatureData = FEATURES.find((f) => f.id === activeFeatureId);

  return (
    <section className="py-20 md:py-32 bg-background-dark text-white">
      {/* 섹션 제목 (동일) */}
      <h2 className="text-4xl md:text-5xl font-bold text-center">
        보다 자세히 들여다보기
      </h2>

      {/* 콘텐츠 영역 (그리드 레이아웃) (동일) */}
      <div className="container mx-auto mt-16 grid grid-cols-1 md:grid-cols-3 gap-12 items-center px-6">
        {/* =======================================================
           [수정됨] 왼쪽: 기능 목록
           =======================================================
        */}
        <nav className="flex flex-col items-center md:items-start gap-3 w-full">
          {FEATURES.map((feature, index) => {
            const isActive = activeFeatureId === feature.id;
            return (
              // [구조 변경] 항상 하나의 div로 감싸서 레이아웃 안정성 확보
              <div
                key={feature.id}
                ref={(el) => (featureRefs.current[index] = el)} 
                className="w-full max-w-xs md:max-w-none bg-surface-dark/80 rounded-2xl 
      transition-all duration-300"
              >
                {/* 항상 보이는 버튼 영역 */}
                <button
                  onClick={() => handleSelectFeature(feature.id)}
                  className="group flex items-center gap-4 text-lg font-medium w-full 
      justify-start px-5 py-4"
                >
                  <Image
                    src="/add.svg"
                    alt=""
                    width={24}
                    height={24}
                    // [추가] 활성화 시 + 아이콘이 45도 회전하는 애니메이션
                    className={`transition-transform duration-300 ${
                      isActive ? "rotate-45" : "rotate-0"
                    }`}
                  />
                  <span className={isActive ? "text-white" : "text-gray-300"}>
                    {feature.name}
                  </span>
                </button>

                {/* [구조 변경] 설명 영역을 항상 DOM에 유지하되, CSS로 숨기거나 보여줌 */}
                <div
                  // [추가] max-height를 이용한 부드러운 펼치기/접기 애니메이션
                  className={`transition-all duration-500 ease-in-out overflow-hidden ${
                    isActive ? "max-h-96" : "max-h-0"
                  }`}
                >
                  <div className="px-5 pb-5">
                    <p className="text-muted-dark text-sm">
                      {feature.modal.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </nav>

        {/* =======================================================
           [수정됨] 오른쪽: 메인 이미지 영역 - activeFeatureData가 있을 때만 렌더링
           =======================================================
        */}
        <div className="relative w-full md:col-span-2 mt-8 md:mt-0 min-h-[400px]">
          {activeFeatureData && (
            <Image
              key={activeFeatureData.id}
              src={activeFeatureData.modal.image}
              alt={activeFeatureData.name}
              width={1200}
              height={800}
              className="w-full h-auto rounded-lg animate-fade-in-up" // (code.html) 애니메이션 적용
            />
          )}
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;
