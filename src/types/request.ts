/**
 * 건물 정보에 대한 타입입니다.
 * API의 BuildingInfoDTO와 프론트엔드의 BuildingInfoState를 통합합니다.
 */
export interface BuildingInfo {
  floor: number;
  isElevatorAvailable: boolean;
  isParkingAvailable: boolean;
  requiredStairsWork: boolean;
  buildingType?: string; // [추가됨] 건물 유형 (아파트, 빌라/연립, 단독주택, 오피스텔, 기타)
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
  moveType: string; // 추가
  additionalRequests?: string | null;
  volumeInfo: string;
  fromBuildingInfo: BuildingInfo;
  toBuildingInfo: BuildingInfo;
  estimatedTrucks?: string; // 추가
  totalVolume?: number; // 추가: 총 짐 부피 (CBM)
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
  moveType?: string; // 이사 유형
  additionalRequests: string | null;
  volumeInfo: string;
  status: 'REQUESTED' | 'SELECTED' | 'CANCELED' | 'COMPLETED'; // Status Enum -> string literals
  requestedAt: string; // LocalDateTime -> string
  fromBuildingInfo: BuildingInfo;
  toBuildingInfo: BuildingInfo;

  // 요청 방식 및 결과
  requestMethod?: 'DIRECT' | 'AUCTION';
  designatedVendorIds?: string[];
  selectedQuoteId?: string;
  finalVendorId?: string;
  contractCompletedDate?: string;

  // AI/API Orchestration 결과 필드
  totalVolume?: number; // 총 짐 부피 (m³)
  estimatedTrucks?: string; // 최적 트럭 조합
  distanceKm?: number; // 이동 거리 (km)
  estimatedTravelTime?: string; // 예상 이동 시간
  classifiedTags?: string[]; // 난이도 태그 목록
  summarizedRequests?: string; // 기타 요청사항 AI 요약
}

/**
 * [응답] GET /api/v1/estimates/{id}/quotes - 견적 목록 조회 응답
 * 백엔드 QuoteResponse DTO와 매핑됩니다.
 */
export interface QuoteResponse {
  // Quote 기본 정보
  id: string;
  estimateRequestId: string;
  vendorId: string;
  quotePrice: number;
  vendorMessage: string | null;
  quotedAt: string; // LocalDateTime -> string (ISO format)

  // Partner/Vendor 정보
  companyName: string;
  rating: number;
  reviewCount: number;
  profileImageUrl: string | null;
  vendorImageUrl: string | null;
  certifications: string[];

  // 추가 정보
  contact: string | null;
  address: string | null;
  businessRegistrationNumber: string | null;
  responseTime: string; // "15분 전", "1시간 전" 등
  isNew: boolean; // 24시간 이내 견적 여부
}
