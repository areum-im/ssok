"use client";

import React from "react";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroLayout2 from "@/app/main/HeroLayout2";
import IntroTextSection from "@/app/main/IntroTextSection";
import FeatureShowcaseSection from "@/app/main/FeatureShowcaseSection";
import ZigzagSection from "@/app/main/ZigzagSection";
import TwinCardsSection from "@/app/main/TwinCardsSection";
import StickyGuideSection from "@/app/main/StickyGuideSection";
import PartnerSection from "@/app/main/PartnerSection";

export default function Home() {
  return (
    <>
      <SmoothScroll />
     
      <main className="relative bg-[#F8FAFC]">
        <HeroLayout2 />
        <IntroTextSection />
        <FeatureShowcaseSection />
        <ZigzagSection />
        <TwinCardsSection />
        <StickyGuideSection />
        <PartnerSection />
      </main>
      
    </>
  );
}
