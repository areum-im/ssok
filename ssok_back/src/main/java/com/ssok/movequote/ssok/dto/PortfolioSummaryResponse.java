package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.Portfolio;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class PortfolioSummaryResponse {
  // 파트너 디테일용
  private String id;
  private String title;
  private String description; // 추가
  private List<String> imageUrls; // 추가 (mainImageUrl 대체)

  public static PortfolioSummaryResponse of(Portfolio portfolio) {
    return PortfolioSummaryResponse.builder()
        .id(portfolio.getId())
        .title(portfolio.getTitle())
        .description(portfolio.getDescription())
        .imageUrls(portfolio.getImageUrls())
        .build();
  }
}