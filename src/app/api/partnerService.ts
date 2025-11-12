// src/app/api/partnerService.ts

import { api } from './authConfig';

// 포트폴리오 요약 타입
interface PortfolioSummaryResponse {
  id: string;
  title: string;
  imageUrl: string;
  category: string;
}

// 리뷰 요약 타입
interface ReviewSummaryResponse {
  id: string;
  rating: number;
  comment: string;
  reviewerName: string;
  createdAt: string;
}

// 백엔드 PartnerDetailResponse 타입
export interface PartnerDetailResponse {
  id: string;
  name: string;
  category: string;
  region: string;
  description: string;
  profileImageUrl: string;
  services: string[];
  averageRating: number;
  reviewCount: number;
  ratingDistribution: { [key: number]: number };
  portfolios: PortfolioSummaryResponse[];
  recentReviews: ReviewSummaryResponse[];
}

/**
 * GET /api/v1/partners/{vendorId} - 파트너 상세 정보 조회
 */
export const getPartnerDetail = async (vendorId: string): Promise<PartnerDetailResponse> => {
  try {
    const response = await api.get<PartnerDetailResponse>(`/partners/${vendorId}`);
    return response.data;
  } catch (error: any) {
    const message = error.response?.data?.message || '파트너 정보 조회 중 오류가 발생했습니다.';
    console.error('Get Partner Detail Error:', error);
    throw new Error(message);
  }
};
