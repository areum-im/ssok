// src/app/api/partnerService.ts
import { api } from "./authConfig";
import { PartnerDetail } from "@/types";

/**
 * [GET /api/v1/partners/{id}] 특정 파트너의 상세 정보 조회
 */
export async function getPartnerDetails(id: string): Promise<PartnerDetail> {
  try {
    console.log(`[백엔드 연동] 파트너 상세 정보 요청: ${id}`);
    const response = await api.get<PartnerDetail>(`/partners/${id}`);
    console.log(`✅ 파트너 상세 정보 응답:`, response.data);
    return response.data;
  } catch (error: any) {
    console.error("❌ 파트너 정보를 불러오는 중 오류 발생:", error);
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