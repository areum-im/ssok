// components/MainHero.tsx

import Image from "next/image";
import Link from "next/link";
import Button from "@/components/Button";



const MainHero = () => {
  return (
    // 1. 섹션 전체 컨테이너
    // (변경 없음)
    <section className="relative h-screen w-full overflow-hidden bg-[#f5ebe4]">
    
      {/* 3. 하단 텍스트 및 CTA 영역 */}
      {/* (변경 없음) */}
      <div className="absolute top-0 left-0 right-0 w-full"/>
        
        {/* 4. 내용물 정렬용 내부 컨테이너 */}
        <div 
          className="container mx-auto flex flex-col items-center px-6 
                     pt-0 md:pt-0 pb-1 md:pb-0" // <-- [수정 완료] 하단 패딩(pb)을 늘렸습니다.
        >
           <div className="mt-8">
              <Image
                src="/mainRoom1.svg"
                alt="3D main Room"
                width={600}
                height={600}
              />
            </div>
          {/* 4-1. 좌측 텍스트 영역 */}
          <div className="max-w-md">
            <h1 className="text-5xl md:text-4.7xl text-black font-bold font-display text-center tracking-tight mt-0">
             이사의 모든 것,
             <br />
             3D로 한 눈에
            </h1>
            <p className="text-center text-black text-muted-dark mt-4.5">
             3D로 가구를 배치하고, 여러 업체의 견적을 한 번에
            </p>
          </div>

          {/* 4-2. 우측 CTA 버튼 및 이미지 영역 */}
          <div className="flex flex-col items-center">
            <div>
              {/* 2. 'variant' prop을 따로 주지 않으면 
                  자동으로 기본 (primary) 스타일이 적용됩니다. 
              */}
              <Button className="mt-6.5 mr-4">
                내 공간 만들러 가기
              </Button>
              
              {/* 3. 'variant="secondary"' prop을 전달하면 
                  'secondaryStyles'가 적용된 테두리 버튼이 나옵니다.
              */}
      
              <Button variant="secondary">
                견적 요청하기
              </Button>
            </div>
          </div>
        </div>
    </section>
  );
};

export default MainHero;