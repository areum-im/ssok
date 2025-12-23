package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.EstimateRequest;
import com.ssok.movequote.ssok.domain.embeddable.BuildingInfo;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class EstimateRequestResponse {

  private String id;
  private String userId;
  private String layoutId;
  private LocalDate moveDate;
  private String fromAddress;
  private String toAddress;
  private String moveType; // 이사 유형 추가
  private String additionalRequests;
  private String volumeInfo;
  private EstimateRequest.Status status;// 견적 요청 상태 (Enum)
  private LocalDateTime requestedAt;
  private BuildingInfo fromBuildingInfo;
  private BuildingInfo toBuildingInfo;

  //// 요청 방식 및 결과
  private EstimateRequest.RequestMethod requestMethod;
  private List<String> designatedVendorIds;
  private String selectedQuoteId;
  private String finalVendorId;
  private LocalDate contractCompletedDate;

  // 💡 [추가] 선택된 견적 정보 (금액 표시용)
  private QuoteResponse selectedQuote;

  // =======================================================
  // 💡 [AI/API Orchestration 결과 필드] - 이 부분을 추가해야 합니다.
  // =======================================================

  private Double totalVolume; // 1. FastAPI: 총 짐 부피 (m³)
  private String estimatedTrucks; // 1. FastAPI: 최적 트럭 조합

  private Double distanceKm; // 2. 지도 API: 이동 거리 (km)
  private String estimatedTravelTime; // 2. 지도 API: 예상 이동 시간

  private List<String> classifiedTags; // 3. Gemini: 난이도 태그 목록
  private String summarizedRequests; // 3. Gemini: 기타 요청사항 AI 요약

  public static EstimateRequestResponse of(EstimateRequest request) {
    return EstimateRequestResponse.builder()
        .id(request.getId())
        .userId(request.getUserId())
        .layoutId(request.getLayoutId())
        .moveDate(request.getMoveDate())
        .fromAddress(request.getFromAddress())
        .toAddress(request.getToAddress())
        .moveType(request.getMoveType())
        .additionalRequests(request.getAdditionalRequests())
        .status(request.getStatus())
        .volumeInfo(request.getVolumeInfo())
        .requestedAt(request.getRequestedAt())
        .fromBuildingInfo(request.getFromBuildingInfo())
        .toBuildingInfo(request.getToBuildingInfo())
        // =======================================================
        // 💡 [추가된 필드 매핑 시작]
        // =======================================================
        .requestMethod(request.getRequestMethod())
        .designatedVendorIds(request.getDesignatedVendorIds())
        .selectedQuoteId(request.getSelectedQuoteId())
        .finalVendorId(request.getFinalVendorId())
        .contractCompletedDate(request.getContractCompletedDate())

        // AI/API Orchestration 결과
        .totalVolume(request.getTotalVolume())
        .estimatedTrucks(request.getEstimatedTrucks())
        .distanceKm(request.getDistanceKm())
        .estimatedTravelTime(request.getEstimatedTravelTime())
        .classifiedTags(request.getClassifiedTags())
        .summarizedRequests(request.getSummarizedRequests())
        // =======================================================
        // 💡 [추가된 필드 매핑 끝]
        // =======================================================
        .build();
  }
}