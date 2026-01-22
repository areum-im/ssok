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
  status: 'REQUESTED' | 'IN_PROGRESS' | 'COMPLETED' | 'SELECTED' | 'DEPOSIT_PAID' | 'MOVE_COMPLETED' | 'BALANCE_PAID' | 'CANCELED';
  requestedAt: string; // LocalDateTime -> string
  fromBuildingInfo: BuildingInfo;
  toBuildingInfo: BuildingInfo;

  // 요청 방식 및 결과
  requestMethod?: 'DIRECT' | 'AUCTION';
  designatedVendorIds?: string[];
  selectedQuoteId?: string;
  selectedQuote?: QuoteResponse; // 선택된 견적 정보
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

// ===========================================
// AI 분석 관련 타입 (Gemini AI 연동)
// ===========================================

/**
 * [요청] 물량 분석 요청 (FastAPI /optimize-logistics)
 * 짐 부피를 계산하고 최적 트럭 조합을 제안하기 위한 요청 데이터
 */
export interface LogisticsAnalysisRequest {
  layoutId: string;
  rawLayoutData: Record<string, any>; // 3D 씬 JSON 데이터
  additionalVolume?: number; // 추가 짐 부피 (박스 등)
}

/**
 * [응답] 물량 분석 결과 (FastAPI /optimize-logistics)
 * 3D 레이아웃 데이터를 분석하여 총 부피와 예상 트럭 수를 반환합니다.
 */
export interface LayoutAnalysisResult {
  totalVolume: number; // 총 부피 (CBM)
  estimatedTrucks: string; // 예상 트럭 조합 (예: "2.5톤 1대")
}

/**
 * [요청] 난이도 분석 요청 (FastAPI /analyze-request-complexity)
 * 고객의 요청 내용과 건물 조건을 분석하여 작업 난이도를 평가합니다.
 */
export interface ComplexityAnalysisRequest {
  additionalRequests: string; // 추가 요청사항
  volumeInfo: string; // 부피 정보
  fromBuildingInfo: BuildingInfo; // 출발지 건물 정보
  toBuildingInfo: BuildingInfo; // 도착지 건물 정보
}

/**
 * [응답] 난이도 분석 결과 (FastAPI /analyze-request-complexity)
 * AI가 분석한 작업 난이도 태그와 요약 정보를 반환합니다.
 */
export interface GeminiRequestAnalysisResult {
  classifiedTags: string[]; // 난이도 태그 (예: ["고층", "엘리베이터 없음", "대형 가구"])
  summarizedRequests: string; // 요청사항 요약
}
