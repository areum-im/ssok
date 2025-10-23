// components/ValueSection.tsx
// 섹션 3

import Image from "next/image";

// [데이터 정의]
// Apple의 (M4 Max, M4 Pro, M5) 칩셋 데이터 대신,
// 'SSoK' 프로젝트의 3가지 핵심 기능을 정적 데이터로 정의합니다.
// 이 배열의 순서대로 화면에 그려집니다.
const SOK_FEATURES = [
  {
    id: "editor", // 고유 ID (React의 key로 사용)
    // (Image 1 - 3D VFX 아티스트 -> SSoK 3D 에디터)
    title: "직관적인 3D 공간 배치",
    description:
      "전문가가 아니어도 괜찮아요. 침대, 소파, 책상 등 필수 가구 템플릿을 드래그 앤 드롭하여 내 공간을 손쉽게 완성하세요.",
    imageUrl: "/images/sok-value-editor.png", // [교체 필요] SSoK 에디터 스크린샷 이미지
    layout: "image-left", // 'image-left' 또는 'image-right'
  },
  {
    id: "estimate", // 고유 ID
    // (Image 2 - 개발자/프로젝트 -> SSoK 간편 견적)
    title: "클릭 한 번으로 견적 요청",
    description:
      "완성된 3D 배치도와 2D 도면(PDF)을 기반으로, 여러 이사 업체에게 가장 빠르고 정확한 견적을 동시에 요청할 수 있습니다.",
    imageUrl: "/images/sok-value-estimate.png", // [교체 필요] 견적 요청 폼/결과 스크린샷
    layout: "image-right", // 두 번째 항목은 레이아웃 반전
  },
  {
    id: "partner", // 고유 ID
    // (Image 3 - 대학생/크리에이터 -> SSoK 파트너)
    title: "검증된 파트너 매칭",
    description:
      "SSoK이 직접 검증한 우수 파트너 업체들의 실제 포트폴리오와 고객 리뷰를 비교하고, 내 조건에 꼭 맞는 업체를 선택하세요.",
    imageUrl: "/images/journey/to.png", // [교체 필요] 파트너 상세/리뷰 페이지 스크린샷
    layout: "image-left",
  },
];

/**
 * 메인 페이지 세 번째 섹션 (핵심 가치 소개)
 * Apple의 칩 소개 섹션과 동일한 지그재그 레이아웃을 사용합니다.
 */
const ValueSection = () => {
  return (
    // 1. 섹션 전체 컨테이너
    // bg-background-dark: (html 파일) 다크모드 배경색
    // py-20 md:py-32: 섹션의 상하 여백
    <section className="py-20 md:py-32 bg-background-dark text-white">
      {/* 2. 섹션 메인 타이틀 (Image 3의 "3가지 칩..." 문구 활용) */}
      <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 md:mb-24 px-6">
        SSoK의 3가지 핵심.
        <br />
        하나같이 놀라운 경험.
      </h2>

      {/* 3. 콘텐츠 리스트 컨테이너 */}
      {/* container mx-auto: 중앙 정렬
        space-y-20: 각 피처(항목) 사이의 세로 간격
      */}
      <div className="container mx-auto px-6 space-y-20 md:space-y-32">
        {/* SOK_FEATURES 배열을 순회(map)하며 각 항목을 렌더링 */}
        {SOK_FEATURES.map((feature) => (
          // 4. 개별 항목 (지그재그 아이템)
          <div
            key={feature.id} // React가 각 항목을 구분하기 위한 고유 key
            // [핵심 레이아웃]
            // grid: 그리드 레이아웃 사용
            // grid-cols-1 md:grid-cols-2: 모바일 1줄, 데스크탑 2열
            // gap-12 md:gap-20: 열(column) 사이의 간격
            // items-center: 세로 중앙 정렬
            className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center"
          >
            {/* 4-1. 이미지 영역 */}
            {/*
              [핵심 로직] 지그재그(Zigzag) 레이아웃 구현
              feature.layout === 'image-right' (즉, 텍스트가 왼쪽) 일 경우,
              'md:order-last' 클래스를 이미지 래퍼(div)에 추가합니다.
              - 모바일: 무조건 이미지-텍스트 순서 (order-last 무시됨)
              - 데스크탑: 'md:order-last'가 있으면 이 div가 2번째 열로 밀려남
            */}
            <div
              className={`
                w-full
                ${feature.layout === "image-right" ? "md:order-last" : ""}
              `}
            >
              <Image
                src={feature.imageUrl}
                alt={feature.title} // 대체 텍스트는 SEO와 접근성에 중요
                width={1200}
                height={800} // 원본 비율에 맞춰주세요
                className="w-full h-auto rounded-lg shadow-2xl" // 그림자 효과로 입체감
              />
            </div>

            {/* 4-2. 텍스트 영역 */}
            {/* 모바일: 중앙 정렬 (items-center, text-center)
              데스크탑: 왼쪽 정렬 (md:items-start, md:text-left)
            */}
            <div className="flex flex-col items-center md:items-start text-center md:text-left">
              {/* Apple의 '칩 아이콘' 대신, SSoK 로고나 기능 아이콘을 넣으면 좋습니다. 
                여기서는 Material Icons를 사용한 예시입니다. (지난번 html에 폰트 링크 있음)
              */}
              <span className="material-symbols-outlined text-5xl text-primary mb-4">
                {/* feature.id 값에 따라 다른 아이콘 표시 */}
                {feature.id === "editor"
                  ? "design_services"
                  : feature.id === "estimate"
                  ? "request_quote"
                  : "handshake"}
              </span>

              {/* 기능 제목 */}
              <h3 className="text-3xl md:text-4xl font-bold mb-4">
                {feature.title}
              </h3>

              {/* 기능 상세 설명 */}
              <p className="text-lg text-muted-dark max-w-lg">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ValueSection;
