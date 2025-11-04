// src/main/java/com.ssok.movequote.ssok.dto/EstimateDashboardResponse.java
//견적 요청 응답 마이페이지용
package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.EstimateRequest;
import com.ssok.movequote.ssok.domain.embeddable.BuildingInfo;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class EstimateDashboardResponse {

  private String id;
  private String layoutId;
  private LocalDate moveDate;
  private String fromAddress;
  private String toAddress;
  private EstimateRequest.Status status; // 견적 요청 상태 (Enum)
  private LocalDateTime requestedAt;

  // 💡 대시보드에 추가된 핵심 정보: 해당 요청에 대해 파트너들이 제출한 견적의 수
  private long quoteCount;

  // 건물 정보는 목록에는 과도할 수 있지만, 클라이언트 편의를 위해 포함
  private BuildingInfo fromBuildingInfo;
  private BuildingInfo toBuildingInfo;

  /**
   * EstimateRequest 도메인 객체와 견적 개수를 받아 Response DTO로 변환합니다.
   * 이 메서드는 Quote Repository를 통해 받은 quoteCount 정보가 필요합니다.
   */
  public static EstimateDashboardResponse of(EstimateRequest request, long quoteCount) {
    return EstimateDashboardResponse.builder()
        .id(request.getId())
        .layoutId(request.getLayoutId())
        .moveDate(request.getMoveDate())
        .fromAddress(request.getFromAddress())
        .toAddress(request.getToAddress())
        .status(request.getStatus())
        .requestedAt(request.getRequestedAt())
        .fromBuildingInfo(request.getFromBuildingInfo())
        .toBuildingInfo(request.getToBuildingInfo())
        // 💡 외부에서 계산된 견적 개수 주입
        .quoteCount(quoteCount)
        .build();
  }
}