// /src/app/api/reviewService.ts

import { api } from "./authConfig";
import { ReviewSaveRequest, ReviewResponse, HelpfulToggleResponse } from "@/types";

/**
 * [POST /api/v1/reviews] 리뷰 작성
 */
export async function createReview(
  reviewData: ReviewSaveRequest
): Promise<ReviewResponse> {
  try {
    console.log("📤 리뷰 작성 요청:", reviewData);

    const response = await api.post<ReviewResponse>("/reviews", reviewData);

    console.log("✅ 리뷰 작성 성공:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("❌ 리뷰 작성 실패:", error);
    console.error("❌ 응답 데이터:", error.response?.data);

    const message =
      error.response?.data?.message || "리뷰 작성 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * [GET /api/v1/reviews/vendor/{vendorId}] 특정 업체의 리뷰 목록 조회
 */
export async function getReviewsByVendor(
  vendorId: string
): Promise<ReviewResponse[]> {
  try {
    const response = await api.get<ReviewResponse[]>(
      `/reviews/vendor/${vendorId}`
    );
    return response.data;
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      "리뷰 목록을 불러오는 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

// --------------------------------------------------------------------------
// ✅ [추가] 모든 리뷰 목록 조회
// --------------------------------------------------------------------------

/**
 * [GET /api/v1/reviews/all] 모든 리뷰 목록 조회
 */
export async function getAllReviews(): Promise<ReviewResponse[]> {
  try {
    const response = await api.get<ReviewResponse[]>("/reviews/all");
    return response.data;
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      "리뷰 목록을 불러오는 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * [GET /api/v1/reviews/my] 내가 작성한 리뷰 목록 조회
 */
export async function getMyReviews(): Promise<ReviewResponse[]> {
  try {
    const response = await api.get<ReviewResponse[]>("/reviews/my");
    return response.data;
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      "내 리뷰 목록을 불러오는 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * [GET /api/v1/reviews/{reviewId}] 특정 리뷰 조회
 */
export async function getReviewById(reviewId: string): Promise<ReviewResponse> {
  try {
    const response = await api.get<ReviewResponse>(`/reviews/${reviewId}`);
    return response.data;
  } catch (error: any) {
    const message =
      error.response?.data?.message ||
      "리뷰를 불러오는 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * [PUT /api/v1/reviews/{reviewId}] 리뷰 수정
 */
export async function updateReview(
  reviewId: string,
  reviewData: Partial<ReviewSaveRequest>
): Promise<ReviewResponse> {
  try {
    const response = await api.put<ReviewResponse>(
      `/reviews/${reviewId}`,
      reviewData
    );
    return response.data;
  } catch (error: any) {
    const message =
      error.response?.data?.message || "리뷰 수정 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * [DELETE /api/v1/reviews/{reviewId}] 리뷰 삭제
 */
export async function deleteReview(reviewId: string): Promise<void> {
  try {
    await api.delete(`/reviews/${reviewId}`);
  } catch (error: any) {
    const message =
      error.response?.data?.message || "리뷰 삭제 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * [POST /api/v1/reviews/upload-image] 이미지 업로드
 */
export async function uploadReviewImage(file: File): Promise<string> {
  try {
    const formData = new FormData();
    formData.append("image", file);

    console.log("📤 이미지 업로드 요청:", file.name);

    const response = await api.post<{ imageUrl: string }>(
      "/reviews/upload-image",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    console.log("✅ 이미지 업로드 성공:", response.data.imageUrl);
    return response.data.imageUrl;
  } catch (error: any) {
    console.error("❌ 이미지 업로드 실패:", error);
    console.error("❌ 응답 데이터:", error.response?.data);

    const message =
      error.response?.data?.error || "이미지 업로드 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * [POST /api/v1/reviews/{reviewId}/toggle-helpful] 리뷰 '도움돼요' 상태 토글
 */
export async function toggleHelpfulStatus(reviewId: string): Promise<HelpfulToggleResponse> {
  try {
    console.log(`📤 리뷰 ID ${reviewId} '도움돼요' 토글 요청`);

    const response = await api.post<HelpfulToggleResponse>(`/reviews/${reviewId}/toggle-helpful`);

    console.log(`✅ 리뷰 ID ${reviewId} '도움돼요' 토글 성공:`, response.data);
    return response.data;
  } catch (error: any) {
    console.error(`❌ 리뷰 ID ${reviewId} '도움돼요' 토글 실패:`, error);
    console.error("❌ 응답 데이터:", error.response?.data);

    const message = error.response?.data?.message || "'도움돼요' 처리 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * [GET /api/v1/reviews/keywords/top] 인기 키워드 TOP N 조회
 */
export async function getTopKeywords(limit: number = 6): Promise<KeywordStat[]> {
  try {
    const response = await api.get<KeywordStat[]>(`/reviews/keywords/top?limit=${limit}`);
    return response.data;
  } catch (error: any) {
    console.error("❌ 키워드 통계 조회 실패:", error);
    const message =
      error.response?.data?.message ||
      "키워드 통계를 불러오는 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * 키워드 통계 타입
 */
export interface KeywordStat {
  keyword: string;
  count: number;
}

/**
 * [POST /api/v1/reviews/{reviewId}/reply] 리뷰에 답글 작성/수정
 */
export async function replyToReview(
  reviewId: string,
  vendorReply: string
): Promise<ReviewResponse> {
  try {
    console.log("📤 리뷰 답글 작성 요청:", { reviewId, vendorReply });

    const response = await api.post<ReviewResponse>(
      `/reviews/${reviewId}/reply`,
      { vendorReply }
    );

    console.log("✅ 리뷰 답글 작성 성공:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("❌ 리뷰 답글 작성 실패:", error);
    console.error("❌ 응답 데이터:", error.response?.data);

    const message =
      error.response?.data?.message || "답글 작성 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}

/**
 * [DELETE /api/v1/reviews/{reviewId}/reply] 리뷰 답글 삭제
 */
export async function deleteReviewReply(reviewId: string): Promise<ReviewResponse> {
  try {
    console.log("📤 리뷰 답글 삭제 요청:", reviewId);

    const response = await api.delete<ReviewResponse>(
      `/reviews/${reviewId}/reply`
    );

    console.log("✅ 리뷰 답글 삭제 성공:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("❌ 리뷰 답글 삭제 실패:", error);
    console.error("❌ 응답 데이터:", error.response?.data);

    const message =
      error.response?.data?.message || "답글 삭제 중 오류가 발생했습니다.";
    throw new Error(message);
  }
}
