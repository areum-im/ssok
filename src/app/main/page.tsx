"use client";

import Image from "next/image";
import Link from "next/link";
import ClientSideAnimator from "./components/ClientSideAnimator"; // 스크롤 애니메이션을 위한 클라이언트 컴포N넌트
import MainHero from "./components/MainHero";
import FeatureSection from "./components/FeatureSection";
import ValueSection from "./components/ValueSection";
import PartnerSection from "./components/PartnerSection";
import ValuePropsSection from "./components/ValuePropsSection";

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

  return (
    <>
      <MainHero />
      <FeatureSection />
      <ValueSection />
      <PartnerSection />
      <ValuePropsSection />
    </>
  );
}
