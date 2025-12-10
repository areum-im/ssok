// src/app/api/partnerService.ts
import { api } from "./authConfig";
import { PartnerDetail, PartnerResponse, PartnerListResponse } from "@/types";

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
 * [GET /api/v1/partners] 필터링 및 정렬된 파트너 목록 조회
 */
export async function getFilteredPartners(params: {
  category?: string;
  region?: string;
  search?: string;
  sortKey?: string;
  sortDirection?: "asc" | "desc";
  page?: number;
  size?: number;
}): Promise<PartnerListResponse> {
  try {
    console.log(
      `[백엔드 연동] 필터링/정렬된 파트너 목록 조회 요청:`,
      JSON.stringify(params, null, 2)
    );
    const response = await api.get<PartnerListResponse>("/partners", {
      params,
    });
    console.log(`✅ 필터링/정렬된 파트너 목록 응답:`, response.data);
    return response.data;
  } catch (error: any) {
    console.error("❌ 필터링/정렬된 파트너 목록 조회 실패:", error);
    const message =
      error.response?.data?.message ||
      "파트너 목록을 불러오는 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * [GET /api/v1/partners/all] 모든 활성 파트너 목록 조회 (리뷰 작성용 등)
 */
export async function getAllPartners(): Promise<PartnerResponse[]> {
  try {
    const response = await api.get<PartnerResponse[]>("/partners/all");
    return response.data;
  } catch (error: any) {
    console.error("❌ 파트너 목록 로딩 실패:", error);
    const message =
      error.response?.data?.message ||
      "파트너 목록을 불러오는 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}
