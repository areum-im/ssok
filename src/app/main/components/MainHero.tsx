// components/MainHero.tsx

import Image from "next/image";
import Link from "next/link";

const MainHero = () => {
  return (
    // 1. 섹션 전체 컨테이너
    // (변경 없음)
    <section className="relative h-screen w-full overflow-hidden">
      
      {/*
        [구조 변경]
        - 이전에 <video>를 감싸고 있던 불필요한 <div>를 제거했습니다.
        - <video>를 <section>의 직계 자식으로 변경했습니다.
        - (이래야 -z-10으로 맨 뒤로 보내는 의도가 명확해집니다)
      */}
      <video
        src="/video/3dMove.mp4"
        className="absolute top-0 left-0 w-full h-full object-cover -z-10"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
      >
        SSoK 3D 인테리어 배치도 예시 비디오
      </video>

      {/* 3. 하단 텍스트 및 CTA 영역 */}
      {/* (변경 없음) */}
      <div className="absolute bottom-0 left-0 right-0 w-full">
        
        {/* 4. 내용물 정렬용 내부 컨테이너 */}
        <div 
          className="container mx-auto flex justify-between items-end px-6 
                     pt-12 md:pt-16 pb-20 md:pb-24" // <-- [수정 완료] 하단 패딩(pb)을 늘렸습니다.
        >
          
          {/* 4-1. 좌측 텍스트 영역 */}
          <div className="max-w-md">
            <h1 className="text-4xl md:text-4.7xl text-black font-bold font-display tracking-tight mt-2">
              3D 공간 배치부터
              <br />
              파트너 견적까지,
              <br />단 하나의 플랫폼에서
            </h1>
            <p className="text-lg text-black text-muted-dark mt-4">
              내 손으로 그리는 내 공간
            </p>
          </div>

          {/* 4-2. 우측 CTA 버튼 영역 */}
          <div className="flex-shrink-0">
            <Link href="/editor" passHref>
              <button className="bg-amber-600 text-background-dark font-bold py-3 px-6 rounded-full text-base hover:bg-amber-700 transition-colors">
                내 공간 만들러 가기
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MainHero;