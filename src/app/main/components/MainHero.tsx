// components/MainHero.tsx

// Next.js에서 제공하는 이미지 최적화 컴포넌트입니다.
// <img> 태그 대신 사용하면 이미지를 자동으로 WebP 형식으로 변환하고,
// 화면에 보일 때만 로드(Lazy Loading)하여 페이지 속도를 높여줍니다.
import Image from 'next/image';

// Next.js에서 제공하는 페이지 이동(라우팅) 컴포넌트입니다.
// <a> 태그 대신 사용하면 페이지 새로고침 없이 부드럽게 이동(Client-Side Navigation)이 가능합니다.
import Link from 'next/link';

/**
 * 메인 페이지 최상단 히어로 섹션 컴포넌트
 * Apple 스타일의 레이아웃과 SSoK 프로젝트의 브랜딩(색상, 슬로건)을 결합합니다.
 */
const MainHero = () => {
  return (
    // 1. 섹션 전체 컨테이너
    // relative: 하단 텍스트 영역을 absolute로 배치하기 위한 기준점(부모) 설정
    // min-h-screen: 사용자의 화면 높이만큼 최소 높이를 확보
    // w-full: 가로 폭 100%
    // bg-background-dark: (html 파일에서 가져온) 메인 다크모드 배경색
    // flex items-center justify-center: 자식 요소(이미지)를 중앙에 정렬
    // overflow-hidden: 이미지 등이 넘칠 경우 가림
    <section className="relative min-h-screen w-full bg-background-dark text-white flex items-center justify-center overflow-hidden">
      
      {/* 2. 메인 비주얼 (Hero Image) */}
      {/* 이 부분이 SSoK 프로젝트의 첫인상을 결정하는 가장 중요한 이미지입니다.
        MacBook Pro 사진 대신, 우리 서비스의 핵심 가치(3D 배치)를 보여줄 수 있는
        고해상도 3D 렌더링 이미지나 컨셉 아트를 넣어야 합니다.
      */}
      <div className="w-full max-w-6xl px-6 -mt-16"> {/* 이미지 크기 및 여백 조절 */}
        <Image 
          // [중요] 이 경로는 public 폴더 기준입니다. 
          // public/images/sok-hero-render.png 와 같이 실제 이미지 파일로 교체해야 합니다.
          src="/images/to.png" 
          alt="SSoK 3D 인테리어 배치도 예시" // 시각장애인을 위한 대체 텍스트
          width={1600} // 이미지의 원본 가로 해상도
          height={900} // 이미지의 원본 세로 해상도
          priority // 'priority' 속성은 이 이미지가 LCP(가장 큰 콘텐츠)임을 Next.js에 알려
                   // 가장 먼저 로드하도록 우선순위를 부여합니다. (페이지 속도 향상)
          className="w-full h-auto" // 브라우저 크기에 따라 반응형으로 조절
        />
      </div>

      {/* 3. 하단 텍스트 및 CTA 영역 (화면 하단에 절대 위치로 배치) */}
      {/*
        absolute: 부모(section)를 기준으로 절대 위치에 고정
        bottom-0 left-0 right-0: 화면 하단에 꽉 차게 붙임
      */}
      <div className="absolute bottom-0 left-0 right-0 w-full">
        {/* 4. 내용물 정렬용 내부 컨테이너 */}
        {/*
          container mx-auto: Tailwind의 중앙 정렬 클래스
          flex justify-between: 좌측(텍스트)과 우측(버튼) 요소를 양 끝으로 밀어냄
          items-end: 요소들을 하단 기준으로 정렬
          px-6 py-12 md:py-16: 좌우, 상하 여백 (모바일/데스크탑 반응형)
        */}
        <div className="container mx-auto flex justify-between items-end px-6 py-12 md:py-16">
          
          {/* 4-1. 좌측 텍스트 영역 (프로젝트 슬로건) */}
          <div className="max-w-md"> {/* 텍스트가 너무 길어지는 것을 방지 */}
            {/* MVP 슬로건 (기획서 1번 항목) */}
            <h1 className="text-4xl md:text-4.7xl font-bold font-display tracking-tight mt-2">
              3D로 배치하고, 
              <br />2D 도면으로 빠르고 
              <br />정확한 견적을 받으세요
            </h1>
            {/* 서브 텍스트 (Apple의 '출시일 추후 공개' 부분과 유사하게) */}
            <p className="text-lg text-muted-dark mt-4">
              내 손으로 그리는 내 공간
            </p>
          </div>

          {/* 4-2. 우측 CTA 버튼 영역 */}
          <div className="flex-shrink-0"> {/* 버튼이 텍스트에 밀려 줄어들지 않도록 설정 */}
            {/* <Link>로 <button>을 감싸서 클릭 시 /editor 페이지로 이동시킵니다.
              href="/editor": 기획서의 '2D 공간 배치 에디터 페이지' 경로 (예시)
              passHref: <Link>가 자식 요소(button)에게 href 속성을 전달하도록 함
            */}
            <Link href="/editor" passHref>
              {/* bg-primary: (html 파일에서 가져온) SSoK의 메인 오렌지색
                text-background-dark: (html 파일) 버튼 안의 텍스트 색상 (어두운 배경색)
                rounded-full: Apple 스타일의 둥근 버튼
                hover:bg-primary/90: 마우스 올렸을 때 살짝 투명도(90%) 적용
                transition-colors: 색상 변경 시 부드러운 애니메이션 효과
              */}
              <button className="bg-amber-600 text-background-dark font-bold py-3 px-6 rounded-full text-base hover:bg-amber-700 transition-colors">
                {/* 핵심 CTA 버튼 텍스트 (기획서 4-2-2 항목) */}
                내 공간 만들러 가기
              </button>
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
};

// 다른 파일(e.g., pages/index.tsx)에서 이 컴포넌트를 import 할 수 있도록 내보냅니다.
export default MainHero;