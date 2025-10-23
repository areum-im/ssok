// components/FeatureSection.tsx
"use client";
// 섹션 2

// React의 'useState' Hook을 가져옵니다.
// 컴포넌트 내에서 '상태' (e.g., 모달이 열렸는지, 어떤 항목이 선택됐는지)를 기억하고 변경할 수 있게 해줍니다.
import { useState } from "react";
import Image from "next/image";

// (중요) SSoK 프로젝트의 핵심 기능 목록입니다.
// 이 데이터를 기반으로 왼쪽 UI가 동적으로 생성되고, 모달 내부의 콘텐츠도 변경됩니다.
// 백엔드와 상관없는 프론트엔드용 정적 데이터입니다.
const FEATURES = [
  {
    id: "size", // 고유 ID
    name: "크기", // 버튼에 표시될 이름
    // 모달(Image 1)이 열렸을 때 보여줄 콘텐츠
    modal: {
      // (Image 1의 좌측 상단 텍스트 박스)
      description:
        "14 모델은 M5, M4 Pro 또는 M4 Max 칩으로, 16 모델은 M4 Pro 또는 M4 Max 칩으로 구성 가능.",
      // (Image 1의 중앙 메인 이미지)
      // public/images/features/size-detail.png 와 같은 경로에 실제 이미지가 있어야 합니다.
      image: "/images/features/size-detail.png",
    },
  },
  {
    id: "color",
    name: "색상",
    modal: {
      description:
        "SSoK 에디터는 라이트/다크 모드를 모두 지원하여 눈의 피로를 덜어줍니다.",
      // (Image 2의 메인 이미지와 동일한 것을 사용)
      image: "/images/sok-features-main.png",
    },
  },
  {
    id: "display",
    name: "디스플레이",
    modal: {
      description: "고해상도 3D 뷰포트와 선명한 2D 도면 출력을 경험하세요.",
      image: "/images/features/display-detail.png",
    },
  },
  {
    id: "performance",
    name: "연결성",
    modal: {
      description:
        "완성된 2D 도면은 PDF로 즉시 내보내 여러 파트너에게 전송할 수 있습니다.",
      image: "/images/features/performance-detail.png",
    },
  },
  // ... 기획서에 맞게 '카메라', '마이크', '내구성' 대신 SSoK의 다른 기능들로 채워 넣으세요.
  // { id: 'camera', name: '카메라', ... },
  // { id: 'mic', name: '마이크 및 스피커', ... },
  // { id: 'durability', name: '내구성', ... },
];

/**
 * 메인 페이지 두 번째 섹션 (제품/서비스 상세 기능 소개)
 * Apple 스타일의 인터랙티브 UI를 구현합니다.
 */
const FeatureSection = () => {
  // 1. 모달(Image 1)이 열려있는지(true) 닫혀있는지(false) 기억하는 상태
  //    초기값은 false (닫혀있음)
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 2. 모달이 열렸을 때, 현재 어떤 기능(feature)이 활성화되어 있는지 기억하는 상태
  //    (e.g., 'color', 'display' 등)
  const [activeFeatureId, setActiveFeatureId] = useState<string | null>(null);

  // 'FEATURES' 배열에서 현재 활성화된(activeFeatureId) 기능의 전체 데이터를 찾습니다.
  // 모달에 표시할 이미지, 설명 텍스트 등을 가져오기 위해 필요합니다.
  const activeFeatureData = FEATURES.find((f) => f.id === activeFeatureId);

  // (이벤트 핸들러) 기본 섹션(Image 2)에서 [+] 버튼을 클릭했을 때 호출될 함수
  const handleOpenModal = (featureId: string) => {
    setActiveFeatureId(featureId); // 1. 클릭된 기능의 ID를 '활성' 상태로 저장
    setIsModalOpen(true); // 2. 모달을 '열림' 상태로 변경
  };

  // (이벤트 핸들러) 모달(Image 1)에서 'X' 버튼을 클릭했을 때 호출될 함수
  const handleCloseModal = () => {
    setIsModalOpen(false); // 1. 모달을 '닫힘' 상태로 변경
    // 팁: 0.3초 정도 딜레이를 주면 닫히는 애니메이션이 더 부드러워집니다.
    // setTimeout(() => setActiveFeatureId(null), 300);
    setActiveFeatureId(null); // 2. 활성화된 기능 상태를 초기화
  };

  // (이벤트 핸들러) 모달(Image 1) 안에서 다른 기능을 클릭했을 때 호출될 함수
  const handleSelectFeatureInModal = (featureId: string) => {
    setActiveFeatureId(featureId); // 활성 기능 ID만 변경 (모달은 닫지 않음)
  };

  // (이벤트 핸들러) 모달(Image 1) 안에서 위/아래 화살표를 클릭했을 때 호출될 함수
  const handleNavigate = (direction: "up" | "down") => {
    if (!activeFeatureId) return; // 활성화된 기능이 없으면 중단

    // 현재 활성화된 기능이 배열(FEATURES)에서 몇 번째인지 인덱스를 찾습니다.
    const currentIndex = FEATURES.findIndex((f) => f.id === activeFeatureId);

    let nextIndex;
    if (direction === "up") {
      // '위' 화살표: 인덱스를 1 감소. (0보다 작아지면, 마지막 인덱스로 순환)
      nextIndex = (currentIndex - 1 + FEATURES.length) % FEATURES.length;
    } else {
      // '아래' 화살표: 인덱스를 1 증가. (배열 길이를 넘어가면, 0번 인덱스로 순환)
      nextIndex = (currentIndex + 1) % FEATURES.length;
    }

    // 다음 인덱스에 해당하는 기능의 ID로 활성 상태를 업데이트합니다.
    setActiveFeatureId(FEATURES[nextIndex].id);
  };

  return (
    <>
      {/* ============================================================
        [ 파트 1: 기본 섹션 ] (Image 2 - "보다 자세히 들여다보기.")
        ============================================================
      */}
      <section className="py-20 md:py-32 bg-background-dark text-white">
        {/* 섹션 제목 */}
        <h2 className="text-4xl md:text-5xl font-bold text-center">
          보다 자세히 들여다보기.
        </h2>

        {/* 콘텐츠 영역 (그리드 레이아웃)
          - 모바일: 1줄 (버튼 목록이 위, 이미지가 아래)
          - 데스크탑(md:): 3칸 그리드 (버튼 목록이 1칸, 이미지가 2칸)
        */}
        <div className="container mx-auto mt-16 grid grid-cols-1 md:grid-cols-3 gap-12 items-center px-6">
          {/* 왼쪽: 기능 버튼 목록 (md:col-span-1) */}
          {/* flex flex-col: 아이템을 세로로 정렬
            items-start: 아이템을 왼쪽 정렬 (데스크탑 기준)
            items-center: (모바일 기준) 중앙 정렬
          */}
          <nav className="flex flex-col items-center md:items-start gap-3 w-full">
            {/* FEATURES 배열을 순회(map)하면서 버튼을 동적으로 생성 */}
            {FEATURES.map((feature) => (
              <button
                key={feature.id}
                onClick={() => handleOpenModal(feature.id)}
                // [스타일] (html 파일 참고)
                // bg-surface-dark: 짙은 회색 배경
                // hover:bg-opacity-80: 마우스 올리면 살짝 밝아짐
                // rounded-full: 둥근 모서리 (알약 형태)
                className="group flex items-center gap-2.5 text-lg font-medium bg-surface-dark/80 hover:bg-surface-dark w-full max-w-xs md:max-w-none justify-start px-5 py-3 rounded-full transition-all duration-300"
              >
                {/* Material Icons 사용 (html 파일에 폰트 링크가 이미 있음)
                  group-hover:text-primary: 버튼(group)에 마우스 올리면 아이콘 색상 변경
                */}
                <span className="material-symbols-outlined text-muted-dark group-hover:text-primary transition-colors">
                  add_circle
                </span>
                <span>{feature.name}</span>
              </button>
            ))}
          </nav>

          {/* 오른쪽: 메인 이미지 (md:col-span-2) */}
          <div className="w-full md:col-span-2 mt-8 md:mt-0">
            <Image
              // [중요] 이 이미지를 SSoK 서비스의 핵심 기능 이미지로 교체해야 합니다.
              // (Image 2의 중앙 이미지)
              src="/images/to.png"
              alt="SSoK 3D 에디터 메인 기능"
              width={1200}
              height={800}
              className="w-full h-auto rounded-lg"
            />
          </div>
        </div>
      </section>

      {/* ============================================================
        [ 파트 2: 상세 모달 ] (Image 1 - 클릭 시 나타남)
        ============================================================
      */}
      {/* [조건부 렌더링]
        isModalOpen이 true이고, activeFeatureData가 존재할 때만
        이 모달 UI를 렌더링합니다.
      */}
      {isModalOpen && activeFeatureData && (
        // 1. 모달 배경 (어둡게 처리 + 블러)
        // fixed inset-0: 화면 전체를 덮음
        // z-50: 다른 요소들보다 위에 표시
        // bg-black/80: 80% 투명도의 검은색 배경
        // backdrop-blur-md: 뒷 배경을 흐리게 처리
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={handleCloseModal} // 배경 클릭 시 모달 닫기
        >
          {/* 2. 모달 콘텐츠 영역 (실제 내용)
            onClick(e => e.stopPropagation()): 
            콘텐츠 영역을 클릭했을 때는 모달이 닫히지 않도록
            부모(배경)에게 이벤트가 전파되는 것을 막습니다. (매우 중요)
          */}
          <div
            className="relative w-full max-w-7xl h-full max-h-[90vh] bg-background-dark rounded-2xl flex flex-col md:flex-row overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 3. 모달 닫기 (X) 버튼 */}
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-surface-dark/80 hover:bg-surface-dark transition-colors"
            >
              <span className="material-symbols-outlined text-white">
                close
              </span>
            </button>

            {/* 4. 모달 왼쪽 네비게이션 (Image 1의 왼쪽 버튼 목록) */}
            <nav className="w-full md:w-64 flex-shrink-0 p-6 flex flex-row md:flex-col justify-center items-center gap-3 border-b md:border-b-0 md:border-r border-white/10">
              {/* 위쪽 화살표 버튼 */}
              <button
                onClick={() => handleNavigate("up")}
                className="p-2 rounded-full hover:bg-surface-dark transition-colors"
              >
                <span className="material-symbols-outlined text-muted-dark">
                  expand_less
                </span>
              </button>

              {/* 기능 버튼 목록 (스크롤 가능) */}
              <div className="flex-1 flex flex-row md:flex-col gap-3 overflow-x-auto md:overflow-y-auto py-2">
                {FEATURES.map((feature) => (
                  <button
                    key={feature.id}
                    onClick={() => handleSelectFeatureInModal(feature.id)}
                    // [활성 스타일]
                    // activeFeatureId === feature.id (현재 활성화된 기능이라면)
                    // 'ring-2 ring-primary bg-surface-dark' (주황색 테두리와 배경색 적용)
                    // 'hover:bg-surface-dark/80' (아니라면 그냥 마우스 오버 효과만)
                    className={`
                      w-full text-left text-sm font-medium px-4 py-2.5 rounded-full whitespace-nowrap transition-all duration-200
                      ${
                        activeFeatureId === feature.id
                          ? "ring-2 ring-primary bg-surface-dark text-white" // 활성 상태
                          : "text-muted-dark hover:bg-surface-dark/80 hover:text-white" // 비활성 상태
                      }
                    `}
                  >
                    {feature.name}
                  </button>
                ))}
              </div>

              {/* 아래쪽 화살표 버튼 */}
              <button
                onClick={() => handleNavigate("down")}
                className="p-2 rounded-full hover:bg-surface-dark transition-colors"
              >
                <span className="material-symbols-outlined text-muted-dark">
                  expand_more
                </span>
              </button>
            </nav>

            {/* 5. 모달 메인 콘텐츠 (Image 1의 중앙/우측) */}
            <main className="relative flex-1 flex items-center justify-center p-6 md:p-12">
              {/* 5-1. 설명 텍스트 (Image 1의 좌측 상단) */}
              <div className="absolute top-6 left-6 md:top-12 md:left-12 z-10 w-full max-w-xs p-5 rounded-xl bg-surface-dark/90 backdrop-blur-sm">
                <p className="text-muted-dark text-base">
                  {/* 활성화된 기능의 설명(description)을 표시합니다. */}
                  {activeFeatureData.modal.description}
                </p>
              </div>

              {/* 5-2. 메인 이미지 (Image 1의 중앙) */}
              {/* key={activeFeatureData.id}: 
                key를 변경해주면 React는 이 Image 컴포넌트를
                '완전히 새로운' 컴포넌트로 인식하여 다시 렌더링합니다.
                이 트릭을 사용하면 이미지가 바뀔 때 부드러운 fade-in/out 효과를
                쉽게 구현할 수 있습니다. (CSS transition과 함께 사용)
              */}
              <div className="w-full h-full flex items-center justify-center animate-fade-in-up">
                <Image
                  key={activeFeatureData.id}
                  // 활성화된 기능의 이미지(image)를 표시합니다.
                  src={activeFeatureData.modal.image}
                  alt={activeFeatureData.name}
                  width={1000}
                  height={700}
                  className="w-auto h-auto max-w-full max-h-full object-contain"
                />
              </div>
            </main>
          </div>
        </div>
      )}
    </>
  );
};

export default FeatureSection;
