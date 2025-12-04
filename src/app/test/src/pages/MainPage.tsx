'use client';

import React from 'react';
import SmoothScroll from '../components/common/SmoothScroll';
import Header from '../components/Header';
import Footer from '../components/Footer';
import HeroLayout2 from '../components/main/HeroLayout2';
import IntroTextSection from '../components/main/IntroTextSection';
import FeatureShowcaseSection from '../components/main/FeatureShowcaseSection';
import ZigzagSection from '../components/main/ZigzagSection';
import TwinCardsSection from '../components/main/TwinCardsSection';
import StickyGuideSection from '../components/main/StickyGuideSection';
import PartnerSection from '../components/main/PartnerSection';

export default function MainPage() {
  return (
    <>
      <SmoothScroll />
      <Header />
      
      <main className="relative bg-[#F8FAFC]">
        {/* Section 1: Hero - 3D 영상 + 타이틀 (물입) */}
        <HeroLayout2 />

        {/* Section 2: Text Intro - "이사는 복잡하다..." (공감) */}
        <IntroTextSection />

        {/* Section 3: Feature Showcase - Before(2D) / After(3D) 슬라이더 (기술 증명) */}
        <FeatureShowcaseSection />

        {/* Section 4: Zigzag - 개인/파트너/플랫폼 거치 (설득) */}
        <ZigzagSection />

        {/* Section 5: Twin Cards - 역경매 vs 직접선택 (방법 제시) */}
        <TwinCardsSection />

        {/* Section 6: Sticky Guide - 3-Step 프로세스 (사용법) */}
        <StickyGuideSection />

        {/* Section 7: Partner - 검증된 전문가 + 로고 롤링 (신뢰) */}
        <PartnerSection />

      </main>
      <Footer />
    </>
  );
}