package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.Portfolio;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PortfolioSummaryResponse {
// 파트너 디테일용
  private String id;
  private String title;
  private String mainImageUrl; // 목록에서 사용할 대표 이미지

  public static PortfolioSummaryResponse of(Portfolio portfolio) {
    return PortfolioSummaryResponse.builder()
        .id(portfolio.getId())
        .title(portfolio.getTitle())
        // imageUrls 리스트의 첫 번째 이미지를 대표로 사용하거나, 별도 필드에서 가져옵니다.
        .mainImageUrl(portfolio.getImageUrls() != null && !portfolio.getImageUrls().isEmpty() ?
            portfolio.getImageUrls().get(0) : "default_image_url") // imageUrls
        .build();
  }
}