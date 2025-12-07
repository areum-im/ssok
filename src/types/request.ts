/**
 * 건물 정보에 대한 타입입니다.
 * API의 BuildingInfoDTO와 프론트엔드의 BuildingInfoState를 통합합니다.
 */
export interface BuildingInfo {
  floor: number;
  // GEMINI.md (FastAPI) 스키마에 맞춰 필드명 변경 및 속성 조정
  elevatorAvailable: boolean; // isElevatorAvailable -> elevatorAvailable
  buildingType: string;
  parkingAccess: boolean; // isParkingAvailable -> parkingAccess
  // requiredStairsWork는 프론트엔드에서만 사용되는 필드로, 백엔드 BuildingInfoDTO에는 직접 존재하지 않습니다.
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
  distanceKm?: number | null; // 거리 계산 결과를 저장할 필드 추가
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
  distanceKm?: number | null; // 백엔드 응답에도 distanceKm이 포함될 수 있으므로 추가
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

// ===============================================
// AI Service 관련 타입 (GEMINI.md 및 FastAPI schemas 기반)
// ===============================================

/**
 * 짐 부피 분석 결과 (FastAPI /optimize-logistics 응답)
 */
export interface LayoutAnalysisResult {
    totalVolume: number;
    estimatedTrucks: string;
}

/**
 * 견적 요청 난이도 분석 요청 (FastAPI /analyze-request-complexity 요청)
 */
export interface ComplexityAnalysisRequest {
    additionalRequests: string;
    volumeInfo: string;
    fromBuildingInfo: BuildingInfo;
    toBuildingInfo: BuildingInfo;
}

/**
 * 견적 요청 난이도 분석 결과 (FastAPI /analyze-request-complexity 응답)
 */
export interface GeminiRequestAnalysisResult {
    classifiedTags: string[];
    summarizedRequests: string;
}

/**
 * 견적 금액 적정성 분석 요청 (FastAPI /analyze-price-adequacy 요청)
 */
export interface PriceAnalysisRequest {
    quotePrice: number;
    totalVolume: number;
    distanceKm: number;
    classifiedTags: string[];
}

/**
 * 파트너 슬로건 최적화 요청 (FastAPI /optimize-slogan 요청)
 */
export interface SloganOptimizationRequest {
    originalSlogan: string;
    description: string;
}