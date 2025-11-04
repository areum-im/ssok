// components/main/MainHero.tsx

import Image from "next/image";
import Button from "@/components/Button"; // (Button 컴포넌트 경로는 맞다고 가정합니다)

const MainHero = () => {
  return (
    // 배경색(#f5ebe4)과 전체 높이(h-screen)는 유지합니다.
    <section className="relative h-screen w-full overflow-hidden bg-[#f5ebe4] flex items-center justify-center">
      
      {/* 💡 [수정 1] 그리드 정렬 수정 (텍스트 잘림 문제 해결)
        - 'items-center' (수직 중앙 정렬) -> 'items-start' (수직 상단 정렬)로 변경
        - 'md:pt-16'을 추가해 헤더와 콘텐츠 사이에 적절한 상단 여백을 줍니다.
      */}
      <div className="container mx-auto px-6 py-12 md:pt-16 grid grid-cols-1 md:grid-cols-5 items-start gap-8">
        
        {/* 💡 [수정 2] 왼쪽 컬럼 (텍스트/버튼) 오른쪽으로 이동
          - 'md:col-span-2'는 유지 (40% 공간)
          - 'md:pl-16'을 추가해 컬럼 왼쪽에 안쪽 여백을 줍니다. (텍스트가 오른쪽으로 밀려남)
          - 'md:pt-12'를 추가해 텍스트가 위로 너무 붙지 않게 살짝 내립니다.
        */}
        <div className="order-2 md:order-1 flex flex-col items-start md:col-span-2 md:pt-12">
          
          <h1 className="text-5xl md:text-6xl text-black font-black leading-tight">
            내 마음에 쏙 드는 공간,
            <br />
            견적까지 한 번에 쏙
          </h1>
          <p className="text-black text-lg mt-4">
            3D로 가구를 배치하고, 여러 업체의 견적을 한 번에
          </p>

          {/* 버튼 그룹 */}
          <div className="flex flex-row gap-4 mt-8">
            {/* 스크린샷에 보이는 보라색 버튼 */}
            <Button className="bg-[#8B5CF6] text-white rounded-full font-bold shadow-lg hover:bg-[#7C3AED] transition-colors">
              내 공간 만들러 가기
            </Button>
            {/* 스크린샷에 보이는 흰색 테두리 버튼 */}
            <Button
              variant="secondary"
              className="bg-white text-black rounded-full font-bold shadow-lg border border-gray-300 hover:bg-gray-100 transition-colors"
            >
              견적 요청하기
            </Button>
          </div>
        </div>

        {/* 💡 [수정 3] 오른쪽 컬럼 (이미지) 위로 이동
          - 'md:col-span-3'는 유지 (60% 공간)
          - 'md:-mt-12' (음수 마진)을 추가해 이미지를 다른 요소들보다 살짝 위로 당깁니다.
        */}
        <div className="order-1 md:order-2 flex items-center justify-center md:col-span-3 md:-mt-12">
          
          {/* 💡 [수정 4] 그림자 스타일 변경 (가장 중요!)
            - 'rounded-3xl shadow-2xl' 등: 이미지 '박스'에 그림자를 주던 클래스 삭제!
            - 'filter': Tailwind의 'filter' 유틸리티를 사용합니다.
            - '[filter:drop-shadow(...)]': 
              'drop-shadow'는 'box-shadow'와 달리, 이미지의 '투명한 부분은 무시'하고
              '방 테두리(SVG/PNG 모양)'에만 정확하게 그림자를 그려줍니다.
              (그림자 색상은 이전의 연보라색 그림자를 재현했습니다.)
          */}
          <Image
            src="/mainRoom.svg" // (경로가 맞다고 가정합니다)
            alt="3D main Room"
            width={0}
            height={0}
            sizes="(min-width: 768px) 60vw, 100vw"
            className="z-0 object-contain w-full h-auto filter [filter:drop-shadow(0_20px_20px_rgb(233,213,255,0.8))]"
            priority
          />
        </div>
      </div>
    </section>
  );
};

export default MainHero;