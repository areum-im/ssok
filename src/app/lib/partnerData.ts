// app/lib/partnerData.ts

import { Partner } from "@/types/partner";
import { CheckCircle, Clock, Smile, RefreshCw } from "lucide-react";

// ⚠️ mockPartnerData를 Partner 배열로 변환합니다.
export const mockPartners: Partner[] = [
  {
    id: "p01", // ID 추가
    name: "든든 포장이사",
    category: "포장이사",
    rating: 4.9,
    reviewCount: 1540,
    completedProjects: 3847,
    responseTime: "15분 이내",
    services: ["포장이사", "프리미엄", "이사청소", "특수 포장"],
    description:
      "10년 경력의 베테랑 팀이 안전하고 꼼꼼한 포장이사를 책임집니다.",
    longDescription:
      "든든 무빙은 서울/경기 지역에서 1만 건 이상의 이사 경험을 보유한 프리미엄 포장이사 전문 업체입니다. 고객님의 소중한 짐을 마치 내 집 이사처럼 정성껏 다루며, 파손 제로를 목표로 최선을 다하고 있습니다.",
    profileImageUrl:
      "https://placehold.co/400x400/1F2937/white?text=파트너+프로필",

    metrics: [
      {
        label: "총 완료 프로젝트",
        value: "3,847",
        unit: "건",
        icon: CheckCircle,
        trend: "+12%",
      },
      {
        label: "평균 응답 시간",
        value: "15",
        unit: "분",
        icon: Clock,
        trend: "-8%",
      },
      {
        label: "고객 만족도",
        value: "98.7",
        unit: "%",
        icon: Smile,
        trend: "+2.3%",
      },
      {
        label: "재이용률",
        value: "87.4",
        unit: "%",
        icon: RefreshCw,
        trend: "+5.1%",
      },
    ],

    details: {
      workingHours: "평일 08:00 - 18:00, 주말 09:00 - 17:00",
      serviceArea: "서울, 경기, 인천 전역",
      experience: "10년 이상",
      teamSize: "전문 인력 15명",
      insurance: "파손 보험 최대 1억원 보장",
      certifications: [
        "이사화물운송사업 허가",
        "ISO 9001 인증",
        "우수 사업자 인증",
      ],
    },

    portfolio: [
      {
        url: "https://placehold.co/600x400/374151/white?text=포트폴리오+1",
        title: "강남 대치동 50평 아파트",
        category: "대형 포장이사",
      },
      {
        url: "https://placehold.co/600x400/374151/white?text=포트폴리오+2",
        title: "분당 정자동 빌라 이사",
        category: "반포장 이사",
      },
      {
        url: "https://placehold.co/600x400/374151/white?text=포트폴리오+3",
        title: "용산구 주상복합 고급 가구",
        category: "특수 포장",
      },
      {
        url: "https://placehold.co/600x400/374151/white?text=포트폴리오+4",
        title: "일산 주엽동 30평 아파트",
        category: "일반 포장이사",
      },
      {
        url: "https://placehold.co/600x400/374151/white?text=포트폴리오+5",
        title: "판교 테크노밸리 사무실",
        category: "사무실 이사",
      },
      {
        url: "https://placehold.co/600x400/374151/white?text=포트폴리오+6",
        title: "서초동 타운하우스",
        category: "프리미엄 이사",
      },
    ],

    reviews: [
      {
        id: 1,
        author: "김**",
        rating: 5,
        date: "2025-10-15",
        comment:
          "정말 꼼꼼하게 포장해주셨어요. 하나도 파손된 게 없어서 놀랐습니다. 강력 추천합니다!",
        verified: true,
        project: "40평 아파트 포장이사",
      },
      {
        id: 2,
        author: "이**",
        rating: 5,
        date: "2025-10-10",
        comment:
          "직원분들이 너무 친절하시고 빠르게 작업해주셨어요. 다음에도 이용할게요.",
        verified: true,
        project: "빌라 반포장이사",
      },
      {
        id: 3,
        author: "박**",
        rating: 4,
        date: "2025-10-05",
        comment: "전반적으로 만족스러웠습니다. 가격 대비 훌륭한 서비스였어요.",
        verified: true,
        project: "원룸 이사",
      },
      {
        id: 4,
        author: "최**",
        rating: 5,
        date: "2025-09-28",
        comment:
          "이사 후 청소까지 깔끔하게 해주셔서 감사했습니다. 프로페셔널한 팀이에요!",
        verified: true,
        project: "오피스텔 이사",
      },
      {
        id: 5,
        author: "정**",
        rating: 5,
        date: "2025-09-20",
        comment:
          "고가 가구도 안전하게 운반해주셨어요. 보험도 확실히 되어있어 믿음이 갔습니다.",
        verified: true,
        project: "고급 가구 특수 포장",
      },
    ],
  },
  // TODO: 여기에 다른 파트너 데이터를 추가할 수 있습니다.
];

/**
 * 주어진 ID와 일치하는 파트너 데이터를 반환합니다.
 * @param id - 찾고자 하는 파트너의 ID
 * @returns Partner 객체 또는 찾지 못했을 경우 undefined
 */
export function getPartnerById(id: string): Partner | undefined {
  return mockPartners.find((partner) => partner.id === id);
}
