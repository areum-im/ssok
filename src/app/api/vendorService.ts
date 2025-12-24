// /src/app/api/vendorService.ts
// 벤더(파트너) 관련 API 서비스

import { api } from "./authConfig";
import {
  VendorDashboardResponse,
  VendorEstimateListResponse,
  VendorQuoteSubmitRequest,
  PortfolioSaveRequest,
  PortfolioResponse,
  PortfolioSummaryResponse,
  ReviewResponse,
  SentQuoteResponse,
  ReviewReplyRequest,
  SloganOptimizationRequest, // Added SloganOptimizationRequest import
} from "@/types";

/**
 * 벤더 대시보드 통계 조회
 * GET /api/v1/vendors/dashboard
 * @requires ROLE_VENDOR
 */
export async function getVendorDashboard(): Promise<VendorDashboardResponse> {
  const response = await api.get<VendorDashboardResponse>("/vendors/dashboard");
  return response.data;
}

/**
 * 벤더가 볼 수 있는 견적 요청 목록 조회
 * GET /api/v1/vendors/estimates
 * @requires ROLE_VENDOR
 * @returns 역경매(AUCTION) 또는 지정된 직접 요청(DIRECT) 목록
 */
export async function getVendorEstimates(): Promise<
  VendorEstimateListResponse[]
> {
  const response = await api.get<VendorEstimateListResponse[]>(
    "/vendors/estimates"
  );
  return response.data;
}

/**
 * 견적 제출
 * POST /api/v1/vendors/quotes
 * @requires ROLE_VENDOR
 */
export async function submitQuote(
  quoteRequest: VendorQuoteSubmitRequest
): Promise<void> {
  await api.post("/vendors/quotes", quoteRequest);
}

/**
 * 포트폴리오 생성
 * POST /api/v1/vendors/portfolios
 * @requires ROLE_VENDOR
 */
export async function createPortfolio(
  portfolioRequest: PortfolioSaveRequest
): Promise<PortfolioResponse> {
  const response = await api.post<PortfolioResponse>(
    "/vendors/portfolios",
    portfolioRequest
  );
  return response.data;
}

/**
 * 포트폴리오 상세 조회
 * GET /api/v1/vendors/portfolios/{id}
 * @requires ROLE_VENDOR
 */
export async function getPortfolio(
  portfolioId: string
): Promise<PortfolioResponse> {
  const response = await api.get<PortfolioResponse>(
    `/vendors/portfolios/${portfolioId}`
  );
  return response.data;
}

/**
 * 내 포트폴리오 목록 조회
 * GET /api/v1/vendors/portfolios/my
 * @requires ROLE_VENDOR
 */
export async function getMyPortfolios(): Promise<PortfolioResponse[]> {
  const response = await api.get<PortfolioResponse[]>("/vendors/portfolios/my");
  return response.data;
}

/**
 * 포트폴리오 수정
 * PUT /api/v1/vendors/portfolios/{id}
 * @requires ROLE_VENDOR
 */
export async function updatePortfolio(
  portfolioId: string,
  portfolioRequest: PortfolioSaveRequest
): Promise<PortfolioResponse> {
  const response = await api.put<PortfolioResponse>(
    `/vendors/portfolios/${portfolioId}`,
    portfolioRequest
  );
  return response.data;
}

/**
 * 포트폴리오 삭제
 * DELETE /api/v1/vendors/portfolios/{id}
 * @requires ROLE_VENDOR
 */
export async function deletePortfolio(portfolioId: string): Promise<void> {
  await api.delete(`/vendors/portfolios/${portfolioId}`);
}

/**
 * 벤더의 리뷰 목록 조회
 * GET /api/v1/reviews/vendor/{vendorId}
 * @public 인증 불필요
 */
export async function getVendorReviews(
  vendorId: string
): Promise<ReviewResponse[]> {
  const response = await api.get<ReviewResponse[]>(
    `/reviews/vendor/${vendorId}`
  );
  return response.data;
}

/**
 * 포트폴리오 이미지 업로드
 * POST /api/v1/vendors/portfolios/upload-image
 * @requires ROLE_VENDOR
 * @param imageFile - 업로드할 이미지 파일
 * @returns 업로드된 이미지 URL
 */
export async function uploadPortfolioImage(imageFile: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", imageFile);

  const response = await api.post<{ imageUrl: string }>(
    "/vendors/portfolios/upload-image",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data.imageUrl;
}

/**
 * 내가 보낸 견적 목록 조회
 * GET /api/v1/estimates/my (실제로는 Quote 필터링 필요)
 * @requires ROLE_VENDOR
 *
 * Note: 백엔드에 벤더의 보낸 견적을 조회하는 전용 API가 없으므로,
 * 견적 요청 목록에서 내가 제출한 견적을 포함한 데이터로 구성해야 합니다.
 */
export interface SentQuote {
  id: string;
  estimateRequestId: string;
  customerName: string;
  design: string;
  amount: number;
  submitDate: string;
  status: "pending" | "accepted" | "rejected";
  moveDate: string;
  estimatedDuration?: string;
  requestType: "reverse_auction" | "direct";
}

/**
 * 벤더가 제출한 견적 목록 조회 (실제 백엔드 API 사용)
 * GET /api/v1/vendors/quotes/sent
 * @requires ROLE_VENDOR
 */
export async function getMySentQuotes(): Promise<SentQuoteResponse[]> {
  const response = await api.get<SentQuoteResponse[]>("/vendors/quotes/sent");
  return response.data;
}

/**
 * 리뷰에 답글 작성
 * POST /api/v1/reviews/{reviewId}/reply
 * @requires ROLE_VENDOR
 */
export async function replyToReview(
  reviewId: string,
  vendorReply: string
): Promise<ReviewResponse> {
  const request: ReviewReplyRequest = { vendorReply };
  const response = await api.post<ReviewResponse>(
    `/reviews/${reviewId}/reply`,
    request
  );
  return response.data;
}

/**
 * 리뷰 답글 삭제
 * DELETE /api/v1/reviews/{reviewId}/reply
 * @requires ROLE_VENDOR
 */
export async function deleteReply(reviewId: string): Promise<ReviewResponse> {
  const response = await api.delete<ReviewResponse>(
    `/reviews/${reviewId}/reply`
  );
  return response.data;
}

/**
 * 파트너 슬로건을 Gemini AI를 통해 최적화하고 업데이트합니다. (Spring Boot 경유)
 * PATCH /api/v1/vendors/slogan/optimize
 * @param request SloganOptimizationRequest
 * @returns 최적화된 슬로건 (String)
 */
export async function optimizeSlogan(request: SloganOptimizationRequest): Promise<string> {
  try {
    console.log("AI API /vendors/slogan/optimize 호출 데이터 (Spring Boot 경유):", request);
    const response = await api.patch<{ optimizedSlogan: string }>( // Spring Boot returns { optimizedSlogan: string }
      "/vendors/slogan/optimize",
      request
    );
    console.log("AI API /vendors/slogan/optimize 응답:", response.data);
    return response.data.optimizedSlogan;
  } catch (error: any) {
    const message =
      error.response?.data?.message || "슬로건 최적화 중 오류가 발생했습니다.";
    console.error("Optimize Slogan Error:", error);
    throw new Error(message);
  }
}

/**
 * 이사 완료 처리
 * PATCH /api/v1/estimates/{id}/complete
 * @requires ROLE_VENDOR
 * @param estimateId - 견적 요청 ID
 * @param data - 완료 메시지 및 사진 URL 목록
 */
export interface MoveCompletionRequest {
  completionMessage: string;
  photoUrls?: string[];
}

export async function completeMoveEstimate(
  estimateId: string,
  data: MoveCompletionRequest
): Promise<void> {
  try {
    console.log('[이사 완료 API 호출]', { estimateId, data });
    await api.patch(`/estimates/${estimateId}/complete`, data);
    console.log('[이사 완료 API 성공]');
  } catch (error: any) {
    const message =
      error.response?.data?.message || '이사 완료 처리 중 오류가 발생했습니다.';
    console.error('Complete Move Estimate Error:', error);
    throw new Error(message);
  }
}

/**
 * 포트폴리오 조회수 증가
 * POST /api/v1/vendors/portfolios/{id}/views
 * @public 인증 불필요
 */
export async function incrementPortfolioViews(portfolioId: string): Promise<void> {
  await api.post(`/vendors/portfolios/${portfolioId}/views`);
}

/**
 * 포트폴리오 좋아요 토글
 * POST /api/v1/vendors/portfolios/{id}/likes?isLike=true/false
 * @public 인증 불필요
 * @param portfolioId - 포트폴리오 ID
 * @param isLike - true면 좋아요, false면 좋아요 취소
 * @returns 변경된 좋아요 수
 */
export async function togglePortfolioLike(
  portfolioId: string,
  isLike: boolean
): Promise<number> {
  const response = await api.post<{ likes: number }>(
    `/vendors/portfolios/${portfolioId}/likes?isLike=${isLike}`
  );
  return response.data.likes;
}
