// components/FeatureSection.tsx
// 섹션 2
"use client";

// [추가] Framer Motion에서 필요한 컴포넌트들을 가져옵니다.
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";

// [데이터] SSoK 3D 에디터의 6가지 핵심 기능을 정의합니다. (데이터는 동일)
const FEATURES = [
  // ... (데이터 생략) ...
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
 * [수정] 설명 영역의 애니메이션 상태를 미리 정의합니다. (Variants)
 * Framer Motion에서 자주 사용하는 패턴입니다.
 */
const descriptionVariants = {
  // 'open' (열릴 때) 상태: 불투명도 1, 높이 자동
  open: {
    opacity: 1,
    transition: {
      duration: 0.3, // 0.3초 동안,
      delay: 0.4, // 0.4초 뒤에 나타나기 (카드가 먼저 넓어질 시간)
    },
  },
  // 'collapsed'일 땐 opacity만 제어
  collapsed: {
    opacity: 0,
    transition: {
      duration: 0.1, // 0.4초만에 사라지기
    },
  },
};

/**
 * 메인 페이지 두 번째 섹션 (제품/서비스 상세 기능 소개)
 * [수정됨] Framer Motion을 사용하여 레이아웃 애니메이션 구현
 */
const FeatureSection = () => {
  // [동일] 상태 로직은 기존과 같습니다.
  const [activeFeatureId, setActiveFeatureId] = useState<string | null>(
    FEATURES[0].id
  );

  // [제거] ref와 useEffect 스크롤 로직은 Framer Motion의 layout 애니메이션과
  // 충돌할 수 있으므로 일단 제거하여 애니메이션에 집중합니다.
  // const featureRefs = useRef...
  // useEffect(...

  // [동일] 핸들러 함수
  const handleSelectFeature = (featureId: string) => {
    setActiveFeatureId((prevId) => (prevId === featureId ? null : featureId));
  };

  // [동일] 활성 데이터 찾기
  const activeFeatureData = FEATURES.find((f) => f.id === activeFeatureId);

  return (
    <section className="py-20 md:py-32 bg-background-dark text-white">
      {/* 섹션 제목 (동일) */}
      <h2 className="text-4xl md:text-5xl font-bold text-center">
        보다 자세히 들여다보기
      </h2>

      {/* 콘텐츠 영역 (동일) */}
      <div className="container mx-auto mt-16 grid grid-cols-1 md:grid-cols-3 gap-12 items-start px-6">
        {/* =======================================================
           [수정됨] 왼쪽: 기능 목록
           =======================================================
        */}
        <nav className="flex flex-col items-center md:items-start gap-3 w-full">
          {FEATURES.map((feature, index) => {
            const isActive = activeFeatureId === feature.id;

            return (
              // [수정] 1. <div>를 <motion.div>로 변경합니다.
              // [수정] 2. 'layout' prop을 추가합니다.
              // ★★★ 이게 마법입니다 ★★★
              // 이 prop 하나로 Framer Motion이 '너비'와 '높이' 변경을
              // 자동으로 감지하고 부드럽게 애니메이션 처리합니다.
              <motion.div
                key={feature.id}
                layout // <-- 핵심 기능!
                transition={{ type: "tween", duration: 0.4, ease: "easeInOut" }} // 애니메이션 속도/느낌 조절
                // [수정] Tailwind 클래스로 너비를 직접 제어합니다.
                // layout prop이 이 클래스 변경을 감지하고 애니메이션을 실행합니다.
                className={`bg-surface-dark/80 rounded-2xl overflow-hidden
                           ${
                             isActive
                               ? "w-full max-w-xs md:max-w-none" // [활성] 넓은 카드
                               : "w-72" // [비활성] '작은 알약' (288px)
                           }`}
              >
                {/* 버튼 영역 (동일) */}
                <button
                  onClick={() => handleSelectFeature(feature.id)}
                  className="group flex items-center gap-4 text-lg font-medium 
                             w-full justify-start px-5 py-4"
                >
                  <Image
                    src="/circle.svg"
                    alt=""
                    width={24}
                    height={24}
                    className={`transition-transform duration-300 ${
                      isActive ? "rotate-45" : "rotate-0"
                    }`}
                  />
                  {/* [수정] 비활성일 때 텍스트를 ... 처리 (truncate) */}
                  <span
                    className={`${
                      isActive ? "text-white" : "text-gray-300"
                    } whitespace-nowrap  
                    `}
                  >
                    {feature.name}
                  </span>
                </button>

                {/* [수정] 3. 설명 영역을 <AnimatePresence>로 감쌉니다. */}
                {/* 'AnimatePresence'는 자식 컴포넌트가 DOM에서
                    사라질 때(unmount) 애니메이션을 실행할 수 있게 해줍니다. */}
                <AnimatePresence>
                  {isActive && (
                    // [수정] 4. 설명 영역 래퍼를 <motion.div>로 만듭니다.
                    // 'AnimatePresence'의 자식은 'key'가 필수입니다.
                    <motion.div
                      key="description" // 자식 컴포넌트의 key
                      variants={descriptionVariants} // 위에서 정의한 variants
                      initial="collapsed" // 초기 상태
                      animate="open" // 활성 상태
                      exit="collapsed" // 사라질 때 상태
                    >
                      <div className="px-5 pb-5">
                        <p className="text-muted-dark text-sm">
                          {feature.modal.description}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </nav>

        {/* =======================================================
           오른쪽: 메인 이미지 영역 (Framer Motion으로 교체)
           =======================================================
        */}
        <div className="relative w-full md:col-span-2 mt-8 md:mt-0 min-h-[400px]">
          {/* [수정] 이미지 전환도 AnimatePresence로 부드럽게 만듭니다. */}
          <AnimatePresence mode="wait">
            {/* activeFeatureData가 바뀔 때마다 'key'가 바뀌면서
                이전 이미지는 'exit' 애니메이션, 새 이미지는 'initial/animate' 실행 */}
            {activeFeatureData && (
              <motion.div
                key={activeFeatureData.id} // <-- key가 바뀌는 것이 중요!
                initial={{ opacity: 0, y: 20 }} // 처음엔 투명하고 살짝 아래에
                animate={{ opacity: 1, y: 0 }} // 불투명해지며 제자리로
                exit={{ opacity: 0, y: -20 }} // 사라질 땐 투명해지며 위로
                transition={{ duration: 0.3 }}
                className="absolute w-full" // 이미지가 겹치지 않도록 absolute
              >
                <Image
                  src={activeFeatureData.modal.image}
                  alt={activeFeatureData.name}
                  width={1200}
                  height={800}
                  className="w-full h-auto rounded-lg"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;
