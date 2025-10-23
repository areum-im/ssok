// components/ValuePropsSection.tsx
// 섹션5

import Link from 'next/link';

// [데이터 정의]
// Apple의 (AI, 디스플레이, 배터리) 기능 카드 대신,
// 'SSoK'이 고객에게 제공하는 4가지 핵심 가치(Value Proposition)를 정의합니다.
// 이 데이터가 UI와 1:1로 매핑됩니다.
const SOK_PROPS = [
  {
    id: 'easy_3d',
    title: '설치 없는 간편한 3D 배치',
    description: '전문가가 아니어도 괜찮아요. 웹 브라우저에서 바로 가구를 드래그 앤 드롭하세요.',
    // (html 파일) Material Icons 폰트가 로드되어 있어야 보입니다.
    icon: 'view_in_ar', // 3D/AR 관련 아이콘
    color: 'text-primary', // (html 파일) SSoK 메인 오렌지색
  },
  {
    id: 'accurate_2d',
    title: '정확한 2D 도면 자동 생성',
    description: '완성된 3D 배치는 견적 요청에 최적화된 2D 도면(PDF)으로 즉시 변환됩니다.',
    icon: 'picture_as_pdf', // PDF 아이콘
    color: 'text-blue-400', // 시각적 구분을 위한 포인트 컬러
  },
  {
    id: 'compare_estimate',
    title: '실시간 견적 비교',
    description: '여러 업체에 전화할 필요 없이, 내 도면을 본 파트너들의 견적을 한눈에 비교하세요.',
    icon: 'price_check', // 가격/견적 관련 아이콘
    color: 'text-green-400', // 시각적 구분을 위한 포인트 컬러
  },
  {
    id: 'verified_partner',
    title: '검증된 파트너 리뷰',
    description: 'SSoK이 직접 검증한 파트너사의 실제 리뷰와 포트폴리오를 확인하고 선택하세요.',
    icon: 'verified_user', // 방패/인증/신뢰 아이콘
    color: 'text-yellow-400', // 시각적 구분을 위한 포인트 컬러
  },
];

/**
 * 메인 페이지 다섯 번째 섹션 (핵심 가치 제안)
 * Apple의 '업그레이드' 섹션 레이아웃을 활용하여 SSoK의 장점을 요약/강조합니다.
 */
const ValuePropsSection = () => {
  return (
    // 1. 섹션 전체 컨테이너
    // bg-background-dark: (html 파일) 다크모드 배경색
    // py-20 md:py-32: 섹션의 상하 여백
    <section className="py-20 md:py-32 bg-background-dark text-white">
      <div className="container mx-auto px-6">

        {/* 1. 메인 헤드라인 (Apple의 "업그레이드하기..." 부분) */}
        {/* 사용자의 행동(업그레이드)을 촉구하는 강력한 메시지 */}
        <h2 className="text-4xl md:text-5xl font-bold text-center max-w-3xl mx-auto">
          당신의 이사 준비,
          <br />
          SSoK으로 완벽하게 업그레이드.
        </h2>

        {/* 2. 부가 설명 (Apple의 "M5 칩이 탑재된..." 부분) */}
        <p className="text-center text-lg text-muted-dark mt-8 max-w-2xl mx-auto">
          기존의 복잡한 이사 준비 방식은 잊으세요.
          SSoK이 제공하는 4가지 핵심 가치가 어떻게 당신의 경험을 바꾸는지 확인해 보세요.
        </p>
        
        {/* 3. 핵심 가치 카드 그리드 */}
        {/* [반응형 그리드]
          - 모바일: 1열 (grid-cols-1)
          - 데스크탑: 2열 (md:grid-cols-2)
          - gap-6: 카드 사이의 간격
        */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-16 max-w-6xl mx-auto">

          {/* SOK_PROPS 배열을 순회(map)하며 카드를 동적으로 생성 */}
          {SOK_PROPS.map((prop) => (
            // 4. 개별 카드
            <div 
              key={prop.id} // React가 구분하기 위한 고유 ID
              // bg-surface-dark/80: (html 파일) 반투명한 어두운 카드 배경
              // rounded-2xl: 둥근 모서리
              // p-8: 내부 여백
              // transition-all hover:scale-[1.02]: 마우스 오버 시 살짝 커지는 효과
              className="bg-surface-dark/80 rounded-2xl p-8 transition-all hover:scale-[1.02] shadow-lg"
            >
              {/* 4-1. 아이콘 */}
              <span className={`material-symbols-outlined text-5xl ${prop.color}`}>
                {prop.icon}
              </span>

              {/* 4-2. 제목 (핵심 가치) */}
              <h3 className="text-2xl font-bold mt-4">
                {prop.title}
              </h3>

              {/* 4-3. 설명 */}
              <p className="text-muted-dark text-lg mt-2">
                {prop.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default ValuePropsSection;