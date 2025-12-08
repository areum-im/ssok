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
 * [PUT /api/v1/layouts/:id] 기존 레이아웃을 수정합니다.
 * @param id 수정할 레이아웃 ID
 * @param request LayoutSaveRequest (이름, 데이터, 설명 포함)
 * @returns 수정된 LayoutResponse 객체
 */
export async function updateLayout(
  id: string,
  request: LayoutSaveRequest
): Promise<LayoutResponse> {
  try {
    const response = await api.put<LayoutResponse>(`/layouts/${id}`, request);
    return response.data;
  } catch (error: any) {
    const message =
      error.response?.data?.message || "레이아웃 수정 중 오류가 발생했습니다.";
    console.error("Update Layout Error:", error);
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

/**
 * [DELETE /api/v1/layouts/:id] 특정 레이아웃을 삭제합니다. (HW가 추가)
 * @param id 삭제할 레이아웃 ID
 */
export async function deleteLayout(id: string): Promise<void> {
  try {
    await api.delete(`/layouts/${id}`);
  } catch (error: any) {
    const message =
      error.response?.data?.message || "레이아웃 삭제 중 오류가 발생했습니다.";
    console.error("Delete Layout Error:", error);
    throw new Error(message);
  }
}

/**
 * [GET /api/v1/layouts/:id] 특정 레이아웃을 조회합니다. (HW가 추가)
 * @param id 조회할 레이아웃 ID
 * @returns 조회된 LayoutResponse 객체
 */
export async function getLayoutById(id: string): Promise<LayoutResponse> {
  try {
    const response = await api.get<LayoutResponse>(`/layouts/${id}`);
    return response.data;
  } catch (error: any) {
    const message =
      error.response?.data?.message || "레이아웃 조회 중 오류가 발생했습니다.";
    console.error("Get Layout By ID Error:", error);
    throw new Error(message);
  }
}

/**
 * [POST /api/v1/layouts/analyze-logistics] 부피 분석 및 트럭 조합 계산
 * @param layoutId 레이아웃 ID
 * @param rawLayoutData 3D 씬 JSON 데이터
 * @returns 총 부피 및 추천 트럭 조합
 */
export async function analyzeLayout(request: {
  layoutId: string;
  rawLayoutData: {
    objects: Array<{
      dims: [number, number, number]; // [width, height, depth] in meters
      count?: number;
      name?: string;
      type?: string;
    }>;
  };
}): Promise<{
  totalVolume: number;
  estimatedTrucks: string;
}> {
  try {
    // 임시: FastAPI 직접 호출 (나중에 Spring Boot 거쳐서 호출하도록 수정 필요)
    const response = await fetch("http://localhost:8000/api/optimize-logistics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request)
    });
    if (!response.ok) throw new Error("FastAPI 호출 실패");
    return await response.json();
  } catch (error: any) {
    const message =
      error.response?.data?.message || "부피 분석 중 오류가 발생했습니다.";
    console.error("Analyze Layout Error:", error);
    throw new Error(message);
  }
}

// layout 관련은 여기서 처리하세요
// 필요하다면 다른 함수를 추가할 수 있습니다.
