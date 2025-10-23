"use client";

import Image from "next/image";
import Link from "next/link";
import ClientSideAnimator from "./components/ClientSideAnimator"; // 스크롤 애니메이션을 위한 클라이언트 컴포N넌트
import MainHero from "./components/MainHero";

/**
 * 메인 페이지 컴포넌트
 * - 사용자가 로그인 후 보게 되는 메인 화면입니다.
 * - 3D 공간 디자인, 견적 요청, 리뷰 등 핵심 기능으로 안내하는 역할을 합니다.
 */
export default function MainPage() {
  // [백엔드 연동] TODO: 백엔드에서 메인 페이지에 필요한 동적 데이터를 가져와야 합니다.
  // 예: homesDesigned, averageRating, vettedPartners 수, 신뢰할 수 있는 파트너 목록 등
  const homesDesigned = 12345; // 예시 데이터
  const averageRating = 4.9; // 예시 데이터
  const vettedPartners = 50; // 예시 데이터

  const trustedPartners = [
    {
      name: "Reliable Movers Inc.",
      rating: 4.8,
      // [교체 필요] TODO: 여기에 실제 파트너사 로고 이미지 경로를 넣어주세요.
      imageUrl: "/images/journey/go.png",
    },
    {
      name: "Swift Relocations LLC",
      rating: 4.9,
      // [교체 필요] TODO: 여기에 실제 파트너사 로고 이미지 경로를 넣어주세요.
      imageUrl: "/images/journey/go.png",
    },
    {
      name: "Global Transit Solutions",
      rating: 4.7,
      // [교체 필요] TODO: 여기에 실제 파트너사 로고 이미지 경로를 넣어주세요.
      imageUrl: "/images/journey/go.png",
    },
  ];

  return (
    <>
      <ClientSideAnimator />
      <main className="pt-16">
        {/* --- 히어로 섹션 --- */}
        <section className="relative h-[80vh] flex items-center justify-center text-center overflow-hidden">
          {/* <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute top-0 left-0 w-full h-full object-cover -z-10 brightness-50"
          > */}
          {/* [교체 필요] TODO: 이 비디오는 실제 프로젝트에 사용할 비디오로 교체해야 합니다. */}
          {/* <source
              src="/videos/hero_background.mp4"
              type="video/mp4"
              
            />
          </video> */}
          {/* 이부분은 나중에 비디오 작업할 때 주석 혹은 지우기 */}
          <Image
            alt="Hero Background GIF"
            src="/images/journey/to.gif"
            fill
            sizes="100vw"
            className="absolute top-0 left-0 w-full h-full object-cover -z-10      
      brightness-50"
            unoptimized
          />
          {/* 여기까지! */}

          <div className="container mx-auto px-4 z-10">
            <h1 className="text-4xl md:text-6xl font-bold leading-tight tracking-tighter">
              Design Your Space, Plan Your Move
            </h1>
            <p className="mt-4 text-lg md:text-xl text-muted-dark max-w-3xl mx-auto">
              Visualize your dream home in 3D and get instant moving quotes.
              Seamlessly plan your move with our integrated platform.
            </p>
            <Link href="/request">
              <button className="mt-8 flex mx-auto min-w-[84px] items-center justify-center overflow-hidden rounded-lg h-12 px-6 bg-slate-400 text-background-dark text-base font-bold tracking-wider hover:bg-slate-500 transition-colors">
                <span className="truncate">Get Started</span>
              </button>
            </Link>
          </div>
        </section>

        {/* --- 통계 섹션 --- */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              <div className="bg-surface-dark/50 border border-white/10 rounded-lg p-6 flex flex-col items-center justify-center text-center backdrop-blur-sm">
                <span className="material-symbols-outlined text-4xl text-slate-400">
                  home
                </span>
                <p className="text-base font-medium text-muted-dark uppercase tracking-widest mt-4">
                  Homes Designed
                </p>
                {/* [백엔드 연동] TODO: homesDesigned 값을 백엔드에서 받아와야 함 */}
                <p className="text-5xl font-bold tracking-tight text-white mt-2">
                  {homesDesigned.toLocaleString()}+
                </p>
              </div>
              <div className="bg-surface-dark/50 border border-white/10 rounded-lg p-6 flex flex-col items-center justify-center text-center backdrop-blur-sm">
                <span className="material-symbols-outlined text-4xl text-slate-400">
                  star
                </span>
                <p className="text-base font-medium text-muted-dark uppercase tracking-widest mt-4">
                  Average Rating
                </p>
                {/* [백엔드 연동] TODO: averageRating 값을 백엔드에서 받아와야 함 */}
                <p className="text-5xl font-bold tracking-tight text-white mt-2">
                  {averageRating}
                  <span className="text-slate-400 animate-flicker">/</span>5.0
                </p>
              </div>
              <div className="bg-surface-dark/50 border border-white/10 rounded-lg p-6 flex flex-col items-center justify-center text-center backdrop-blur-sm">
                <span className="material-symbols-outlined text-4xl text-slate-400">
                  groups
                </span>
                <p className="text-base font-medium text-muted-dark uppercase tracking-widest mt-4">
                  Vetted Moving Partners
                </p>
                {/* [백엔드 연동] TODO: vettedPartners 수를 백엔드에서 받아와야 함 */}
                <p className="text-5xl font-bold tracking-tight text-white mt-2">
                  {vettedPartners}+
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* --- 여정(Journey) 섹션 --- */}
        <section className="py-16 overflow-hidden">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-4xl font-bold tracking-tight text-slate-400">
              Your Journey
            </h2>
            <p className="mt-4 text-xl text-muted-dark max-w-3xl mx-auto">
              A cinematic guide to planning your perfect move.
            </p>
          </div>
          <div className="mt-16 space-y-24">
            {/* Step 1: Design */}
            <div className="zigzag-step relative max-w-6xl mx-auto px-4">
              <div className="zigzag-content flex items-center gap-12 md:gap-24">
                <div className="flex-1 min-h-[300px] md:min-h-[500px] bg-cover bg-center rounded-lg shadow-xl relative overflow-hidden group">
                  {/* [교체 필요] TODO: 이 이미지는 실제 서비스의 3D 에디터 스크린샷 등으로 교체해야 합니다. */}
                  <Image
                    alt="3D Design Editor"
                    src="/images/journey/go.png"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="transition-transform duration-500 group-hover:scale-105 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background-dark/80 via-transparent to-transparent"></div>
                  <h3 className="absolute bottom-8 left-8 text-5xl font-bold text-white z-10 drop-shadow-lg leading-tight">
                    Design Your Space
                  </h3>
                </div>
                <div className="flex-1 p-6 md:p-0">
                  <p className="hidden md:block text-muted-dark text-lg md:text-xl leading-relaxed">
                    Step into a new dimension of home planning. Our intuitive 3D
                    editor allows you to craft your dream space with
                    unparalleled precision and creativity. Visualize every
                    detail, from furniture placement to light fixtures, bringing
                    your vision to life before you even pack a box.
                  </p>
                </div>
              </div>
            </div>
            {/* Step 2: Get Quotes */}
            <div className="zigzag-step relative max-w-6xl mx-auto px-4">
              <div className="zigzag-content flex items-center gap-12 md:gap-24">
                <div className="flex-1 min-h-[300px] md:min-h-[500px] bg-cover bg-center rounded-lg shadow-xl relative overflow-hidden group">
                  {/* [교체 필요] TODO: 이 이미지는 실제 서비스의 견적 비교 화면 스크린샷 등으로 교체해야 합니다. */}
                  <Image
                    alt="Quote Comparison Interface"
                    src="/images/journey/go.png"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="transition-transform duration-500 group-hover:scale-105 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background-dark/80 via-transparent to-transparent"></div>
                  <h3 className="absolute bottom-8 left-8 text-5xl font-bold text-white z-10 drop-shadow-lg leading-tight">
                    Get Moving Quotes
                  </h3>
                </div>
                <div className="flex-1 p-6 md:p-0">
                  <p className="hidden md:block text-muted-dark text-lg md:text-xl leading-relaxed">
                    Transition effortlessly from design to logistics. Our
                    platform leverages your meticulously designed space to
                    generate instant, accurate moving quotes from a curated
                    network of trusted partners. Compare options, reviews, and
                    services to secure the perfect match for your relocation
                    needs.
                  </p>
                </div>
              </div>
            </div>
            {/* Step 3: Plan Move */}
            <div className="zigzag-step relative max-w-6xl mx-auto px-4">
              <div className="zigzag-content flex items-center gap-12 md:gap-24">
                <div className="flex-1 min-h-[300px] md:min-h-[500px] bg-cover bg-center rounded-lg shadow-xl relative overflow-hidden group">
                  {/* [교체 필요] TODO: 이 이미지는 실제 서비스의 이사 계획 화면 스크린샷 등으로 교체해야 합니다. */}
                  <Image
                    alt="Move Planning Scheduler"
                    src="/images/journey/go.png"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="transition-transform duration-500 group-hover:scale-105 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background-dark/80 via-transparent to-transparent"></div>
                  <h3 className="absolute bottom-8 left-8 text-5xl font-bold text-white z-10 drop-shadow-lg leading-tight">
                    Plan Your Move
                  </h3>
                </div>
                <div className="flex-1 p-6 md:p-0">
                  <p className="hidden md:block text-muted-dark text-lg md:text-xl leading-relaxed">
                    With your moving partner selected, dive into our integrated
                    planning dashboard. Schedule dates, create comprehensive
                    checklists, and track every phase of your move with
                    real-time updates. Experience a seamless, stress-free
                    transition, ensuring every detail is handled.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div
            className="mt-24 py-20 bg-gradient-to-br from-slate-400/20 to-background-dark rounded-xl border border-slate-400/50 mx-4 md:mx-auto max-w-5xl text-center shadow-lg animate-on-scroll"
            data-animation="fade-in-up"
          >
            <h2 className="font-cinematic text-5xl md:text-7xl font-bold text-slate-400 tracking-tighter leading-tight drop-shadow-lg">
              Begin Your Grand Journey
            </h2>
            <p className="mt-6 text-xl md:text-2xl text-white max-w-3xl mx-auto">
              Ready to design your future and move with confidence?
            </p>
            <Link href="/request">
              <button className="mt-10 flex mx-auto min-w-[84px] items-center justify-center overflow-hidden rounded-lg h-14 px-8 bg-slate-400 text-background-dark text-xl font-bold tracking-wider hover:bg-slate-500 transition-colors shadow-2xl">
                <span className="truncate">Start Your Design Now</span>
                <span className="material-symbols-outlined ml-2">
                  arrow_forward
                </span>
              </button>
            </Link>
          </div>
        </section>

        {/* --- 신뢰할 수 있는 파트너 섹션 --- */}
        <section className="py-16">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              Our Trusted Partners
            </h2>
            <p className="mt-2 text-muted-dark max-w-2xl mx-auto">
              We collaborate with the best in the business to ensure a seamless
              experience for you.
            </p>
            {/* [백엔드 연동] TODO: 파트너 목록을 백엔드에서 받아와 동적으로 렌더링해야 합니다. */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {trustedPartners.map((partner) => (
                <div
                  key={partner.name}
                  className="bg-surface-dark/50 border border-white/10 rounded-lg overflow-hidden group hover:border-slate-400 transition-colors duration-300 backdrop-blur-sm"
                >
                  <div className="relative w-full h-48">
                    <Image
                      alt={partner.name}
                      src={partner.imageUrl}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-bold">{partner.name}</h3>
                    <div className="flex items-center justify-center mt-2 text-slate-400">
                      {[...Array(Math.floor(partner.rating))].map((_, i) => (
                        <span
                          key={i}
                          className="material-symbols-outlined text-xl"
                        >
                          star
                        </span>
                      ))}
                      {partner.rating % 1 !== 0 && (
                        <span className="material-symbols-outlined text-xl">
                          star_half
                        </span>
                      )}
                      <span className="ml-2 text-white font-bold">
                        {partner.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
