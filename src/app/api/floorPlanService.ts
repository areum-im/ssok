// src/app/api/floorPlanService.ts
import { api } from "./authConfig";

// 간소화된 구조 정보 타입
export interface FloorStructure {
    rooms: Room[];
    totalArea: number;
    roomCount: number;
    bathroomCount: number;
}

export interface Room {
    type: string; // living_room, bedroom, kitchen, bathroom, etc.
    width: number;
    height: number;
    area: number;
    doorCount: number;
    windowCount: number;
}

export interface FloorPlanSaveRequest {
    buildingName: string;
    roadAddress: string;
    jibunAddress?: string;
    floorPlanImageUrl?: string;
    structure?: FloorStructure; // 간소화된 구조 정보
    layoutId?: string;
    floor?: number;
    area?: number;
    buildingType?: string;
    roomType?: string;
    latitude: number;
    longitude: number;
    estimateRequestId?: string;
}

export interface FloorPlanResponse {
    id: string;
    buildingName: string;
    roadAddress: string;
    jibunAddress?: string;
    floorPlanImageUrl?: string;
    structure?: FloorStructure; // 간소화된 구조 정보
    layoutId?: string;
    floor?: number;
    area?: number;
    buildingType?: string;
    roomType?: string;
    latitude: number;
    longitude: number;
    usageCount: number;
    isVerified: boolean;
    createdAt: string;
    updatedAt: string;
}

/**
 * 도면 저장
 */
export async function saveFloorPlan(
    request: FloorPlanSaveRequest
): Promise<FloorPlanResponse> {
    try {
        console.log("[도면 저장] 요청:", request);
        const response = await api.post<FloorPlanResponse>("/floor-plans", request);
        console.log("✅ 도면 저장 성공:", response.data);
        return response.data;
    } catch (error: any) {
        console.error("❌ 도면 저장 실패:", error);
        throw new Error(
            error.response?.data?.message || "도면 저장에 실패했습니다."
        );
    }
}

/**
 * 건물명 또는 주소로 도면 검색
 */
export async function searchFloorPlans(params: {
    buildingName?: string;
    address?: string;
}): Promise<FloorPlanResponse[]> {
    try {
        console.log("[도면 검색] 요청:", params);
        const response = await api.get<FloorPlanResponse[]>("/floor-plans/search", {
            params,
        });
        console.log("✅ 도면 검색 성공:", response.data);
        return response.data;
    } catch (error: any) {
        console.error("❌ 도면 검색 실패:", error);
        throw new Error(
            error.response?.data?.message || "도면 검색에 실패했습니다."
        );
    }
}

/**
 * 좌표 기반 근처 도면 검색
 */
export async function getNearbyFloorPlans(
    latitude: number,
    longitude: number,
    radiusMeters: number = 500
): Promise<FloorPlanResponse[]> {
    try {
        console.log(
            `[근처 도면 검색] lat=${latitude}, lon=${longitude}, radius=${radiusMeters}m`
        );
        const response = await api.get<FloorPlanResponse[]>("/floor-plans/nearby", {
            params: { latitude, longitude, radiusMeters },
        });
        console.log("✅ 근처 도면 검색 성공:", response.data);
        return response.data;
    } catch (error: any) {
        console.error("❌ 근처 도면 검색 실패:", error);
        throw new Error(
            error.response?.data?.message || "근처 도면 검색에 실패했습니다."
        );
    }
}

/**
 * 인기 도면 조회
 */
export async function getPopularFloorPlans(): Promise<FloorPlanResponse[]> {
    try {
        console.log("[인기 도면 조회]");
        const response = await api.get<FloorPlanResponse[]>("/floor-plans/popular");
        console.log("✅ 인기 도면 조회 성공:", response.data);
        return response.data;
    } catch (error: any) {
        console.error("❌ 인기 도면 조회 실패:", error);
        throw new Error(
            error.response?.data?.message || "인기 도면 조회에 실패했습니다."
        );
    }
}

/**
 * 도면 ID로 조회
 */
export async function getFloorPlanById(
    id: string
): Promise<FloorPlanResponse> {
    try {
        console.log("[도면 조회] id:", id);
        const response = await api.get<FloorPlanResponse>(`/floor-plans/${id}`);
        console.log("✅ 도면 조회 성공:", response.data);
        return response.data;
    } catch (error: any) {
        console.error("❌ 도면 조회 실패:", error);
        throw new Error(
            error.response?.data?.message || "도면 조회에 실패했습니다."
        );
    }
}
