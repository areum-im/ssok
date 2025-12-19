// types/partner.ts

import { LucideIcon } from "lucide-react";

/**
 * 파트너 상세 정보
 */
export interface Partner {
  id: string;
  name: string;
  category: string;
  rating: number;
  averageRating?: number; // 💡 백엔드 PartnerDetailResponse의 averageRating 필드 대응
  reviewCount: number;
  completedProjects: number; // 💡 완료된 프로젝트 수
  responseTime: string;
  services: string[];
  description: string;
  longDescription: string; // 💡 상세 설명
  profileImageUrl: string;
  region: string; // 파트너 활동 지역 추가
  metrics: Metric[];
  details: Details;
  portfolio: PortfolioItem[];
  reviews: Review[];
}

/**
 * 핵심 성과 지표 (Metrics)
 */
export interface Metric {
  label: string;
  value: string;
  unit: string;
  icon: LucideIcon; // Lucide 아이콘 컴포넌트 타입
  trend: string;
}

/**
 * 파트너 상세 정보 패널 (Overview)
 */
export interface Details {
  workingHours: string;
  serviceArea: string;
  experience: string;
  teamSize: string;
  insurance: string;
  certifications: string[];
}

/**
 * 포트폴리오 항목
 */
export interface PortfolioItem {
  url: string;
  title: string;
  category: string;
}

/**
 * 고객 리뷰
 */
export interface Review {
  id: number;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
  project: string;
}
