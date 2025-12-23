package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.Portfolio; // Portfolio 도메인 객체가 있다고 가정
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 포트폴리오 상세 정보 또는 목록 조회 시 사용되는 응답 DTO.
 */
@Data
@Builder
public class PortfolioResponse {

  private String id;
  private String vendorId; // 파트너 ID
  private String title;
  private String description;
  private List<String> imageUrls; // 상세 조회 시 전체 목록, 목록 조회 시 썸네일만 포함하도록 로직에서 조정 가능

  // 통계 정보
  private Long views; // 조회수
  private Long likes; // 좋아요 수

  private LocalDateTime createdAt;

  /**
   * Portfolio 도메인 객체를 Response DTO로 변환하는 팩토리 메서드.
   */
  public static PortfolioResponse of(Portfolio portfolio) {
    return PortfolioResponse.builder()
        .id(portfolio.getId())
        .vendorId(portfolio.getVendorId())
        .title(portfolio.getTitle())
        .description(portfolio.getDescription())
        .imageUrls(portfolio.getImageUrls())
        .views(portfolio.getViews())
        .likes(portfolio.getLikes())
        .createdAt(portfolio.getCreatedAt())
        .build();
  }
}