package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.Partner;
import com.ssok.movequote.ssok.domain.Portfolio;
import com.ssok.movequote.ssok.domain.Review;
import lombok.Builder;
import lombok.Getter;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map; // Map import
import java.util.stream.Collectors;

@Getter
@Builder
public class PartnerDetailResponse {

  // 1. 파트너 기본 정보
  private String id;
  private String name;
  private String category;
  private String region;
  private String description;
  private String profileImageUrl;
  private List<String> services;
  private String geminiSummary; //Gemini가 개선한 파트너 영업 문구 추가



  // 2. 통계 정보 (Partner 도메인에서 가져옴)
  private double averageRating;
  private long reviewCount;

  // 💡 [추가] 평점 분포 통계 (ReviewRepositoryCustom에서 가져옴)
  /** * 평점별 리뷰 개수 Map. (예: {5: 10, 4: 5, 3: 2})
   */
  private Map<Integer, Long> ratingDistribution;

  // 3. 포트폴리오 목록
  private List<PortfolioSummaryResponse> portfolios;

  // 4. 최신 리뷰 목록
  private List<ReviewSummaryResponse> recentReviews;

  /**
   * DTO 생성 정적 팩토리 메서드. ratingDistribution 매개변수 추가.
   */
  public static PartnerDetailResponse of(
      Partner partner,
      List<Portfolio> portfolios,
      List<Review> recentReviews,
      Map<Integer, Long> ratingDistribution) { // 💡 매개변수 추가

    return PartnerDetailResponse.builder()
        .id(partner.getId())
        .name(partner.getName())
        .category(partner.getCategory())
        .region(partner.getRegion())
        .description(partner.getDescription())
        .profileImageUrl(partner.getProfileImageUrl())
        .services(partner.getServices())
        .averageRating(partner.getRating())
        .reviewCount(partner.getReviewCount())
        .ratingDistribution(ratingDistribution) // 💡 필드 매핑
        .geminiSummary(partner.getGeminiSummary()) // 💡 AI 문구 매핑 추가
        // 도메인 객체를 내부 DTO로 변환
        .portfolios(portfolios.stream().map(PortfolioSummaryResponse::of).collect(Collectors.toList()))
        .recentReviews(recentReviews.stream().map(ReviewSummaryResponse::of).collect(Collectors.toList()))
        .build();
  }
}