/**
 * 건물 정보에 대한 타입입니다.
 * API의 BuildingInfoDTO와 프론트엔드의 BuildingInfoState를 통합합니다.
 */
export interface BuildingInfo {
  floor: number;
  isElevatorAvailable: boolean;
  buildingType: string;
  isParkingAvailable: boolean;
  requiredStairsWork: boolean;
}

/**
 * 이사 견적 요청 데이터에 대한 타입입니다.
 * API의 EstimateRequestDTO와 프론트엔드의 EstimateRequestFormData를 통합합니다.
 */
export interface EstimateRequest {
  requestMethod: "AUCTION" | "DIRECT";
  designatedVendorIds?: string[];
  layoutId: string;
  moveDate: string;
  fromAddress: string;
  toAddress: string;
  additionalRequests?: string | null;
  volumeInfo: string;
  fromBuildingInfo: BuildingInfo;
  toBuildingInfo: BuildingInfo;
}

/**
 * [응답] GET /api/v1/estimates/my - 내 견적 요청 목록 조회 응답
 */
export interface EstimateRequestResponse {
  id: string;
  userId: string;
  layoutId: string;
  moveDate: string; // LocalDate -> string
  fromAddress: string;
  toAddress: string;
  additionalRequests: string | null;
  volumeInfo: string;
  status: 'REQUESTED' | 'SELECTED' | 'CANCELED' | 'COMPLETED'; // Status Enum -> string literals
  requestedAt: string; // LocalDateTime -> string
  fromBuildingInfo: BuildingInfo;
  toBuildingInfo: BuildingInfo;
}
