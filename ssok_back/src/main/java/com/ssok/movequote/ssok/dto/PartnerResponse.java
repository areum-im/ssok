package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.Partner;
import lombok.Builder;
import lombok.Getter;

import java.time.format.DateTimeFormatter;
import java.util.List;

@Getter
@Builder
public class PartnerResponse {

  private String id;
  private String name;
  private String category;
  private String region;
  private double rating;
  private long reviewCount;
  private String profileImageUrl;
  private String description;
  private List<String> services;
  private String serviceArea; // 서비스 지역 추가
  private String contact; // 연락처 추가
  private String createdAt; // 생성일시 추가

  /**
   * Domain 객체(Partner)를 Response DTO로 변환하는 정적 팩토리 메서드
   */
  public static PartnerResponse of(Partner partner) {
    return PartnerResponse.builder()
        .id(partner.getId())
        .name(partner.getName())
        .category(partner.getCategory())
        .region(partner.getRegion())
        .serviceArea(partner.getServiceArea()) // serviceArea 매핑
        .contact(partner.getContact()) // contact 매핑
        .rating(partner.getRating())
        .reviewCount(partner.getReviewCount())
        .profileImageUrl(partner.getProfileImageUrl())
        .description(partner.getDescription())
        .services(partner.getServices())
        .createdAt(partner.getCreatedAt() != null ? partner.getCreatedAt().format(DateTimeFormatter.ISO_DATE_TIME) : null) // createdAt 추가
        .build();
  }
}