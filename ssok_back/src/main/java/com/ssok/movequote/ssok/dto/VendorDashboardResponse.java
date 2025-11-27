package com.ssok.movequote.ssok.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;


/**
 * 파트너(Vendor) 대시보드에 필요한 요약 정보를 담는 응답 DTO.
 */
@Data
@Builder
public class VendorDashboardResponse {

  private String vendorId;
  private String vendorName; // 파트너 상호명 또는 이름

  // 💡 [추가] 평점 및 리뷰 지표
  private double averageRating;     // 평균 평점 (Partner.rating 사용)
  private long reviewCount;         // 총 리뷰 개수 (Partner.reviewCount 사용)

  private int openEstimateCount; // 응답 가능한 현재 '요청됨(REQUESTED)' 상태의 견적 요청 건수
  private int submittedQuoteCount; // 내가 제출한 견적 건수 (선택된 견적 제외)
  private int portfolioCount; // 등록된 포트폴리오 총 개수

  // 💡 [추가] 통계 지표
  private int totalRequests;      // 전체 견적 요청 건수 (지역 기반 등)
  private int acceptedQuotes;     // 성사된 거래 건수
  private long monthlyRevenue;    // 월 매출 (성사된 거래 금액 합계)

  // 대시보드에 노출할 최근 포트폴리오 요약 목록 (예: 최대 3개)
  private List<PortfolioResponse> recentPortfolios;
}