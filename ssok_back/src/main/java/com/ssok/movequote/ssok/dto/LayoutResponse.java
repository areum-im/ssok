package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.Layout;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class LayoutResponse {

  private String id;
  private String userId;
  private String name;
  private String description;
  private String layoutData; // 3D JSON 데이터
  private String thumbnailImage; // HW 추가 - 썸네일 이미지
  private String roomLayoutId; // HW 추가 - 작업공간 ID
  private String pdfUrl; // 도면 PDF URL
  private String imageUrl; // 도면 이미지 URL
  private LocalDateTime createdAt;
  private LocalDateTime updatedAt;

  // Layout 도메인 객체를 Response DTO로 변환하는 정적 팩토리 메서드
  public static LayoutResponse of(Layout layout) {
    return LayoutResponse.builder()
        .id(layout.getId())
        .userId(layout.getUserId())
        .name(layout.getName())
        .description(layout.getDescription())
        .layoutData(layout.getLayoutData())
        .thumbnailImage(layout.getThumbnailImage())
        .roomLayoutId(layout.getRoomLayoutId())
        .pdfUrl(layout.getPdfUrl())
        .imageUrl(layout.getImageUrl())
        .createdAt(layout.getCreatedAt())
        .updatedAt(layout.getUpdatedAt())
        .build();
  }
}