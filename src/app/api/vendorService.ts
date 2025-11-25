// src/app/api/vendorService.ts
import { api } from "./authConfig";

/**
 * Vendor(파트너 업체) 전용 API 서비스
 * ROLE_VENDOR 권한이 필요한 API 호출을 처리합니다.
 */

// ========================================
// 타입 정의
// ========================================

/**
 * 견적 요청 목록 응답 (VendorEstimateListResponse)
 */
export interface VendorEstimateListResponse {
  id: string;
  userId: string;
  layoutId: string;
  moveDate: string;
  fromAddress: string;
  toAddress: string;
  additionalRequests?: string | null;
  volumeInfo: string;
  status: 'REQUESTED' | 'IN_PROGRESS' | 'COMPLETED' | 'SELECTED' | 'CANCELED';
  requestedAt: string;
  fromBuildingInfo: BuildingInfo;
  toBuildingInfo: BuildingInfo;
  requestMethod: 'DIRECT' | 'AUCTION';
  designatedVendorIds?: string[];
}

export interface BuildingInfo {
  floor: number;
  isElevatorAvailable: boolean;
  buildingType: string;
  isParkingAvailable: boolean;
  requiredStairsWork: boolean;
}

/**
 * 견적 제출 요청 (VendorQuoteSubmitRequest)
 */
export interface VendorQuoteSubmitRequest {
  requestId: string;
  quotePrice: number;
  vendorMessage?: string;
}

/**
 * 대시보드 응답 (VendorDashboardResponse)
 */
export interface VendorDashboardResponse {
  totalQuotesSent: number;
  pendingEstimates: number;
  acceptedQuotes: number;
  totalRevenue: number;
  averageRating: number;
  totalReviews: number;
}

// ========================================
// API 함수
// ========================================

/**
 * [GET /api/v1/vendors/estimates]
 * 파트너가 응답할 수 있는 견적 요청 목록을 조회합니다.
 * - AUCTION 방식의 모든 요청
 * - 자신에게 직접 지정된 DIRECT 요청
 */
export async function getVendorEstimates(): Promise<VendorEstimateListResponse[]> {
  try {
    console.log('[Vendor API] 견적 요청 목록 조회');
    const response = await api.get<VendorEstimateListResponse[]>('/vendors/estimates');
    console.log('✅ 견적 요청 목록 응답:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ 견적 요청 목록 조회 실패:', error);
    const message = error.response?.data?.message || '견적 요청 목록을 불러오는 중 오류가 발생했습니다.';
    throw new Error(message);
  }
}

/**
 * [POST /api/v1/vendors/quotes]
 * 특정 견적 요청에 대해 견적을 제출합니다.
 */
export async function submitQuote(request: VendorQuoteSubmitRequest): Promise<void> {
  try {
    console.log('[Vendor API] 견적 제출:', request);
    await api.post('/vendors/quotes', request);
    console.log('✅ 견적 제출 성공');
  } catch (error: any) {
    console.error('❌ 견적 제출 실패:', error);
    const message = error.response?.data?.message || '견적 제출 중 오류가 발생했습니다.';
    throw new Error(message);
  }
}

/**
 * [GET /api/v1/vendors/dashboard]
 * 파트너 대시보드 요약 정보를 조회합니다.
 */
export async function getVendorDashboard(): Promise<VendorDashboardResponse> {
  try {
    console.log('[Vendor API] 대시보드 정보 조회');
    const response = await api.get<VendorDashboardResponse>('/vendors/dashboard');
    console.log('✅ 대시보드 정보 응답:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ 대시보드 정보 조회 실패:', error);
    const message = error.response?.data?.message || '대시보드 정보를 불러오는 중 오류가 발생했습니다.';
    throw new Error(message);
  }
}

/**
 * [GET /api/v1/vendors/portfolios/my]
 * 현재 파트너의 포트폴리오 목록을 조회합니다.
 */
export async function getMyPortfolios(): Promise<any[]> {
  try {
    console.log('[Vendor API] 내 포트폴리오 목록 조회');
    const response = await api.get('/vendors/portfolios/my');
    console.log('✅ 포트폴리오 목록 응답:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ 포트폴리오 목록 조회 실패:', error);
    const message = error.response?.data?.message || '포트폴리오 목록을 불러오는 중 오류가 발생했습니다.';
    throw new Error(message);
  }
}

/**
 * [POST /api/v1/vendors/portfolios]
 * 새로운 포트폴리오를 저장합니다.
 */
export async function savePortfolio(portfolio: any): Promise<any> {
  try {
    console.log('[Vendor API] 포트폴리오 저장:', portfolio);
    const response = await api.post('/vendors/portfolios', portfolio);
    console.log('✅ 포트폴리오 저장 성공:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ 포트폴리오 저장 실패:', error);
    const message = error.response?.data?.message || '포트폴리오 저장 중 오류가 발생했습니다.';
    throw new Error(message);
  }
}
