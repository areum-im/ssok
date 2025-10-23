// /src/api/layoutService.ts

// 미리 설정된 Axios 인스턴스 (JWT 토큰 자동 포함 가정)
import { api } from "./authConfig";
import { LayoutSaveRequest, LayoutResponse } from "@/types";

/**
 * [POST /api/v1/layouts] 새로운 레이아웃을 저장합니다.
 * @param request LayoutSaveRequest (이름, 데이터, 설명 포함)
 * @returns 저장된 LayoutResponse 객체
 */
export async function saveLayout(
  request: LayoutSaveRequest
): Promise<LayoutResponse> {
  try {
    // API 엔드포인트를 /layouts로 가정
    const response = await api.post<LayoutResponse>("/layouts", request);
    return response.data;
  } catch (error: any) {
    const message =
      error.response?.data?.message || "레이아웃 저장 중 오류가 발생했습니다.";
    // console.error("Save Layout Error:", error);
    throw new Error(message);
  }
}

/**
 * [GET /api/v1/layouts] 저장된 모든 레이아웃 목록을 조회합니다.
 * @returns LayoutResponse 배열
 */
export async function getLayouts(): Promise<LayoutResponse[]> {
  try {
    // API 엔드포인트를 /layouts로 가정
    const response = await api.get<LayoutResponse[]>("/layouts");
    return response.data;
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      "레이아웃 목록 조회 중 오류가 발생했습니다.";
    // console.error("Get Layouts Error:", error);
    throw new Error(message);
  }
}

// layout 관련은 여기서 처리하세요
// 필요하다면 ID로 조회, 삭제 등 다른 함수를 추가할 수 있습니다.
/*
export async function getLayoutById(id: string): Promise<LayoutResponse> {
  try {
    const response = await api.get<LayoutResponse>(`/layouts/${id}`);
    return response.data;
  } catch (error: any) {
    // ... 오류 처리
    throw new Error("레이아웃 조회 중 오류가 발생했습니다.");
  }
}
*/
