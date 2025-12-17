package com.ssok.movequote.ssok.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * 파트너(Vendor) 대시보드에 필요한 요약 정보를 담는 응답 DTO.
 */
@Data
@Builder
public class VendorDashboardResponse {

  private String vendorId;
  private String vendorName; // 파트너 상호명 또는 이름

  // 평점 및 리뷰 지표
  private double averageRating; // 평균 평점 (Partner.rating 사용)
  private long reviewCount; // 총 리뷰 개수 (Partner.reviewCount 사용)

  private int openEstimateCount; // 처리 대기 중인 견적 요청 건수
  private int submittedQuoteCount; // 내가 제출한 견적 건수 (선택된 견적 제외)
  private int portfolioCount; // 등록된 포트폴리오 총 개수

  // 통계 지표
  private int totalRequests; // 전체 견적 요청 건수 (지역 기반 등)
  private int acceptedQuotes; // 성사된 거래 건수
  private long monthlyRevenue; // 월 매출 (성사된 거래 금액 합계)

  // 대시보드에 노출할 최근 포트폴리오 요약 목록 (예: 최대 3개)
  private List<PortfolioResponse> recentPortfolios;

  // 새로 추가된 필드
  // vendorName과 다른 점: companyName은 업체명, vendorName은 개인명일 수 있음
  private String companyName;

  private List<DashboardStat> stats; // 통계 카드 3개 (신규 견적, 제출 견적, 매출) 데이터

  private List<RecentRequest> recentRequests; // 최근 견적 요청 데이터

  // ========= 내부 클래스 : DashboardStat =========
  // 왜 내부 클래스 ? -> 이 데이터는 대시보드에서만 사용하니까 내부 클래스로 정의

  @Data
  @Builder
  @NoArgsConstructor
  @AllArgsConstructor
  public static class DashboardStat {
    private String label; // 통계 이름(예: "신규 견적 요청")
    private String value; // 통계 값
    private String unit; // 통계 단위 (예: "건", "시간")
    private String change; // 통계 변화량
    private String trend; // 통계 변화 추세
    private String icon; // 통계 아이콘
    private String color; // 통계 카드의 배경색
  }

  // ========= 내부 클래스 : RecentRequest =========

  @Data
  @Builder
  @NoArgsConstructor
  @AllArgsConstructor
  public static class RecentRequest {
    private String id; // 견적 요청 ID
    private String location; // 이사 출발지
    private String date; // 견적 요청 날짜 (언제 들어온 요청인지), "yyyy.MM.dd" 형식으로 보냄
    private String status; // 견적 요청 상태 (예: "신규", "검토중", "견적 제출")
    private String statusColor; // 견적 요청 상태 색상
    private String moveType; // 이사 유형
    private String size; // 이사 규모
    private String deadline; // 견적 요청 마감 기한 (예: "오늘","1일 남음")
  }
}