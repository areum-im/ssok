// components/PartnerSection.tsx
"use client";
// 섹션 4

// 'useState'는 모달이 열렸는지, 어떤 파트너가 선택됐는지 '기억'하기 위해 필요합니다.
import { use, useState } from "react";
// <a> 태그 대신 사용하며, 페이지 새로고침 없이 /partners/id 페이지로 이동시킵니다.
import Link from "next/link";
// <img> 태그 대신 사용하며, 이미지를 최적화합니다.
import Image from "next/image";

// [중요] 파트너 데이터 타입 정의 (TypeScript)
// 백엔드 API에서 받아올 데이터의 형식을 미리 정의하는 것입니다.
interface Partner {
  id: string; // 고유 ID (e.g., 'deundeun-moving')
  category: string; // 서비스 분류 (e.g., '포장이사 전문')
  name: string; // 업체명 (e.g., '든든 무빙')
  description: string; // 카드에 표시될 짧은 설명
  longDescription: string; // 모달에 표시될 상세 설명
  mainImageUrl: string; // 카드에 표시될 메인 이미지 (e.g., '/images/partners/deundeun-card.png')
  logoUrl: string; // 모달에 표시될 로고 이미지 (e.g., '/images/partners/deundeun-logo.png')
}

// [임시 목(Mock) 데이터]
// 백엔드 API가 완성되기 전까지 사용할 프론트엔드용 가짜 데이터입니다.
// 나중에는 이 데이터를 API 호출로 대체해야 합니다.
const MOCK_PARTNERS: Partner[] = [
  {
    id: "deundeun-moving",
    category: "포장이사 전문",
    name: "아정당 이사",
    description: "서울/경기 전 지역, 합리적인 가격과 꼼꼼한 마무리를 약속",
    longDescription:
      "든든 무빙은 10년 경력의 포장이사 전문 팀으로 구성되어 있습니다 고객님의 소중한 자산을 안전하게 운반하며, 가구 배치부터 마무리 청소까지 원스톱 서비스를 제공합니다",
    mainImageUrl: "/ajd.svg", // [교체 필요]
    logoUrl: "/images/sok-partner-logo-01.png", // [교체 필요]
  },
  {
    id: "swift-yongdal",
    category: "원룸/용달이사",
    name: "24번가",
    description: "1인 가구, 학생 이사에 최적화된 빠르고 경제적인 솔루션",
    longDescription:
      "신속 용달은 1인 가구 및 소형 이사를 전문으로 합니다 불필요한 포장 비용을 줄이고, 고객님이 원하는 시간에 정확히 맞춰 운송 서비스를 제공합니다",
    mainImageUrl: "/24.svg", // [교체 필요]
    logoUrl: "/images/sok-partner-logo-02.png", // [교체 필요]
  },
  {
    id: "perfect-cleaning",
    category: "부산지역 이사",
    name: "이사스토리",
    description: "이사 전후, 보이지 않는 곳까지 완벽하게 케어",
    longDescription:
      "새로운 시작을 위한 완벽한 준비 퍼펙트 클리닝은 친환경 약품과 전문 장비를 사용하여 신축 아파트, 빌라 등 입주 전 공간을 쾌적하게 만듭니다",
    mainImageUrl: "/movestory.svg", // [교체 필요]
    logoUrl: "/images/sok-partner-logo-03.png", // [교체 필요]
  },
  {
    id: "sok-interior",
    category: "업체이사 전문",
    name: "KGB 이사",
    description: "도배, 장판, 조명 교체 이사와 함께 합리적인 가격으로 시공",
    longDescription:
      "SSoK 이사는 도배, 장판, 조명, 필름 시공 등 부분 인테리어를 전문으로 합니다 이사 일정에 맞춰 불필요한 공백 없이 원스톱으로 진행해 드립니다",
    mainImageUrl: "/kgb24.svg", // [교체 필요]
    logoUrl: "/images/sok-partner-logo-04.png", // [교체 필요]
  },
];

/**
 * 메인 페이지 네 번째 섹션 (파트너 업체 소개)
 * 4단 그리드 카드와 클릭 시 모달창을 띄우는 기능을 구현합니다.
 */
const PartnerSection = () => {
  // [상태 관리]
  // 모달에 표시할 '선택된 파트너'의 데이터를 저장하는 상태입니다.
  // 초기값은 null (아무것도 선택되지 않음 = 모달이 닫혀있음)
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);

  // (이벤트 핸들러) 카드에서 [+] 버튼을 클릭했을 때 실행될 함수
  const handleOpenModal = (partner: Partner) => {
    setSelectedPartner(partner); // '선택된 파트너' 상태를 클릭한 파트너 정보로 업데이트
  };

  // (이벤트 핸들러) 모달의 'X' 버튼이나 배경을 클릭했을 때 실행될 함수
  const handleCloseModal = () => {
    setSelectedPartner(null); // '선택된 파트너' 상태를 null로 되돌려 모달을 닫음
  };

  return (
    // [React Fragment]
    // <section>과 <Modal>은 형제 레벨이므로,
    // 이 두 컴포넌트를 감싸는 부모 태그(<>)가 필요합니다.
    <>
      {/* ============================================================
        [ 파트 1: 파트너 카드 그리드 ] (Image 1 - 기본 섹션)
        ============================================================
      */}
      <section className="py-20 md:py-32 bg-background-dark text-white">
        <div className="container mx-auto px-6">
          {/* 1. 섹션 제목 (Image 1 참고) */}
          <h2 className="text-4xl md:text-5xl font-bold text-left mb-6">
            SSoK과 함께하는
            <br />
            최고의 파트너사
          </h2>
          {/* 부제목 링크 (Image 1 참고) */}
          <Link
            href="/partner"
            className="text-lg text-amber-600 hover:underline"
          >
            모든 파트너 살펴보기 {">"}
          </Link>

          {/* 2. 파트너 카드 그리드 */}
          {/* [반응형 그리드]
            - 기본(모바일): 1열 (grid-cols-1)
            - 태블릿(sm:): 2열 (sm:grid-cols-2)
            - 데스크탑(lg:): 4열 (lg:grid-cols-4)
            - gap-8: 카드 사이의 간격
          */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
            {/* MOCK_PARTNERS 배열을 순회(map)하며 카드를 동적으로 생성 */}
            {MOCK_PARTNERS.map((partner) => (
              // 3. 개별 파트너 카드
              <div
                key={partner.id} // React가 각 항목을 구분하기 위한 고유 key
                // [카드 스타일]
                // relative: 내부의 [+] 버튼을 'absolute'로 배치하기 위한 기준점
                // bg-surface-dark/80: (html 파일) 반투명한 어두운 카드 배경
                // flex flex-col: 내부 요소를 세로로 정렬 (이미지를 하단에 고정하기 위함)
                // min-h-[450px]: 카드들의 최소 높이를 지정해 들쑥날쑥하지 않게 함
                className="relative bg-surface-dark/80 rounded-2xl shadow-lg p-6 flex flex-col min-h-[450px]"
              >
                {/* 3-1. 텍스트 영역 */}
                <div>
                  <span className="text-sm font-medium text-amber-600">
                    {partner.category}
                  </span>
                  <h3 className="text-2xl font-bold mt-2">{partner.name}</h3>
                  <p className="text-muted-dark mt-2 text-sm">
                    {partner.description}
                  </p>
                </div>

                {/* 3-2. 이미지 영역 */}
                {/* flex-grow: 텍스트 영역을 제외한 '남은 모든 세로 공간'을 차지
                  flex items-end: 이미지를 그 '남은 공간'의 맨 아래쪽에 배치
                  이 트릭으로 카드 높이가 달라도 이미지는 항상 하단에 정렬됩니다.
                */}
                <div className="flex-grow flex items-center mt-8">
                  <Image
                    src={partner.mainImageUrl}
                    alt={partner.name}
                    width={450}
                    height={330}
                    className="w-full h-auto rounded-lg object-cover"
                  />
                </div>

                {/* 3-3. 플러스(+) 버튼 */}
                {/* absolute: 부모(카드) 기준으로 절대 위치
                  bottom-6 right-6: 오른쪽 아래 모서리에서 6단위(1.5rem) 떨어짐
                */}
                <button
                  onClick={() => handleOpenModal(partner)}
                  // [스타일] (Image 1 참고)
                  // bg-gray-600/70: 반투명한 회색 배경
                  // backdrop-blur-sm: 버튼 자체에도 약간의 블러 효과
                  className="absolute bottom-6 right-6 w-10 h-10 rounded-full bg-gray-600/70 hover:bg-gray-500 transition-colors flex items-center justify-center backdrop-blur-sm"
                  aria-label={`${partner.name} 상세 정보 보기`}
                >
                  {/* Material Icons 사용 (html 파일에 폰트 링크가 이미 있음) */}
                  <span className="material-symbols-outlined text-white">
                    add
                  </span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
        [ 파트 2: 상세 정보 모달 ] (Image 2 - 클릭 시 나타남)
        ============================================================
      */}
      {/* [조건부 렌더링] selectedPartner에 데이터가 있을 때만 모달을 렌더링 */}
      {selectedPartner && (
        // 1. 모달 배경 (어둡고 흐릿하게)
        // fixed inset-0: 화면 전체 덮기
        // z-50: 다른 모든 요소보다 위에 표시
        // bg-black/80: 80% 투명도의 검은 배경
        // [핵심] backdrop-blur-md: 요청하신대로 뒷 배경을 '블러' 처리합니다.
        // onClick={handleCloseModal}: 배경 클릭 시 모달 닫기
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 transition-opacity duration-300"
          onClick={handleCloseModal}
        >
          {/* 2. 모달 콘텐츠 박스 */}
          {/* onClick={(e) => e.stopPropagation()}: (매우 중요)
            모달 박스 안쪽을 클릭했을 때는 배경(부모)의 onClick(handleCloseModal)이
            실행되지 않도록 이벤트 전파를 막습니다.
          */}
          <div
            // (html 파일) bg-surface-dark 대신 흰색 배경(Image 2)을 원하면 bg-white text-black 으로 변경
            className="relative w-full max-w-2xl bg-surface-dark rounded-2xl shadow-2xl p-8 m-4 animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 3. 모달 닫기 (X) 버튼 (Image 2 참고) */}
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 p-2 rounded-full bg-gray-600/80 hover:bg-gray-500 transition-colors"
              aria-label="모달 닫기"
            >
              <span className="material-symbols-outlined text-white">
                close
              </span>
            </button>

            {/* 4. 모달 콘텐츠 (selectedPartner 데이터로 채움) */}
            {/* (Image 2 참고) 로고 대신 텍스트 카테고리 사용 */}
            <span className="text-sm font-medium text-primary">
              {selectedPartner.category}
            </span>
            <h2 className="text-4xl font-bold mt-2">
              {/* "자신에게 알맞은 결제 옵션." 대신 파트너 이름 사용 */}
              {selectedPartner.name}
            </h2>

            <p className="text-lg text-muted-dark mt-6">
              {selectedPartner.longDescription}
            </p>

            {/* 5. '더 알아보기' 링크 (Image 2 참고) */}
            {/* 이 링크는 해당 파트너의 전용 상세 페이지로 이동시킵니다. */}
            <Link href={`/partners/${selectedPartner.id}`} passHref>
              <a className="inline-flex items-center text-primary text-lg mt-8 hover:underline">
                더 알아보기
                {/* (Image 2) Apple은 > 아이콘 대신 글자만 사용했지만,
                    가이드를 위해 아이콘을 추가하는 것도 좋습니다. */}
                <span className="material-symbols-outlined ml-1 text-lg">
                  arrow_forward_ios
                </span>
              </a>
            </Link>
          </div>
        </div>
      )}
    </>
  );
};

export default PartnerSection;
