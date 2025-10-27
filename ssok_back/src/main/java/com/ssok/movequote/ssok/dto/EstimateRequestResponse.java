package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.EstimateRequest;
import com.ssok.movequote.ssok.domain.embeddable.BuildingInfo;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class EstimateRequestResponse {

  private String id;
  private String userId;
  private String layoutId;
  private LocalDate moveDate;
  private String fromAddress;
  private String toAddress;
  private String additionalRequests;
  private String volumeInfo;
  private EstimateRequest.Status status; // 견적 요청 상태 (Enum)
  private LocalDateTime requestedAt;
  private BuildingInfo fromBuildingInfo;
  private BuildingInfo toBuildingInfo;

  // EstimateRequest 도메인 객체를 Response DTO로 변환
  public static EstimateRequestResponse of(EstimateRequest request) {
    return EstimateRequestResponse.builder()
        .id(request.getId())
        .userId(request.getUserId())
        .layoutId(request.getLayoutId())
        .moveDate(request.getMoveDate())
        .fromAddress(request.getFromAddress())
        .toAddress(request.getToAddress())
        .additionalRequests(request.getAdditionalRequests())
        .volumeInfo(request.getVolumeInfo())
        .status(request.getStatus())
        .requestedAt(request.getRequestedAt())
        .fromBuildingInfo(request.getFromBuildingInfo())
        .fromBuildingInfo(request.getToBuildingInfo())
        .build();
  }
}