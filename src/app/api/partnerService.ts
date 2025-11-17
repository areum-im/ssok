// src/app/api/partnerService.ts
import { api } from "./authConfig";
import { PartnerDetail } from "@/types";

/**
 * [GET /api/v1/partners/{id}] 특정 파트너의 상세 정보 조회
 */
export async function getPartnerDetails(id: string): Promise<PartnerDetail> {
  try {
    // [백엔드 연동] TODO: 실제 API 엔드포인트로 교체해야 합니다.
    // const response = await api.get<PartnerDetail>(`/partners/${id}`);
    // return response.data;

    // --- 임시 목업 데이터 ---
    console.log(`[임시] 파트너 상세 정보 요청: ${id}`);
    return {
      id: id,
      name: '든든이사',
      profileImageUrl: 'https://via.placeholder.com/128',
      rating: 4.9,
      reviewCount: 152,
      description: '10년 경력의 베테랑이 책임지는 안심 포장이사 서비스. 고객님의 짐을 내 짐처럼 소중하게 다룹니다.',
      longDescription: '든든이사는 서울/경기 전 지역을 대상으로 하는 프리미엄 포장이사 전문 업체입니다. 모든 팀원은 정규직으로 구성되어 있으며, 체계적인 교육을 통해 최고의 서비스 품질을 보장합니다. 이사 전 과정에서 고객님과의 소통을 최우선으로 생각하며, 맞춤형 이사 플랜을 제공합니다.',
      services: ['포장이사', '프리미엄 이사', '입주 청소'],
      workingHours: '평일 09:00 ~ 18:00',
      serviceArea: '서울, 경기 전 지역',
      experience: '10년 이상',
      teamSize: '5팀 (팀당 3~4명)',
      insurance: '이사 책임 보험 (최대 5억원)',
      portfolioImages: [
        'https://via.placeholder.com/800x600?text=Portfolio+1',
        'https://via.placeholder.com/800x600?text=Portfolio+2',
        'https://via.placeholder.com/800x600?text=Portfolio+3',
      ],
      category: '포장이사',
      region: '서울',
      reviews: [], // 리뷰는 별도 API로 호출
    };
    // --- 임시 목업 데이터 끝 ---

  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      "파트너 정보를 불러오는 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * 파트너 목록 아이템 타입 (리뷰 작성용)
 */
export interface PartnerListItem {
  id: string;
  name: string;
}

/**
 * [GET /api/v1/partners/all] 모든 활성 파트너 목록 조회 (리뷰 작성용)
 */
export async function getAllPartners(): Promise<PartnerListItem[]> {
  try {
    const response = await api.get<PartnerListItem[]>("/partners/all");
    return response.data;
  } catch (error: any) {
    console.error("❌ 파트너 목록 로딩 실패:", error);
    const message =
      error.response?.data?.message ||
      "파트너 목록을 불러오는 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}