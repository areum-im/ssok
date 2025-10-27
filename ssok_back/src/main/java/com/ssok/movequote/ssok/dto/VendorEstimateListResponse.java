//파트너가 자신에게 들어온 견적 요청 목록을 볼 때 사용되는 요약 정보 DTO
package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.EstimateRequest;
// 💡 추가: BuildingInfo 임포트
import com.ssok.movequote.ssok.domain.embeddable.BuildingInfo;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class VendorEstimateListResponse {

  private String requestId; // 견적 요청 ID
  private String layoutId;  // 연결된 3D 배치도 ID

  // 이사 정보
  private LocalDate moveDate;
  private String fromAddress;
  private String toAddress;

  // 💡 추가: 출발지/도착지 건물 정보
  private BuildingInfo fromBuildingInfo;
  private BuildingInfo toBuildingInfo;

  // 상태 및 시간
  private EstimateRequest.Status status;
  private LocalDateTime requestedAt;

  // 해당 요청의 고객이 파트너에게 노출한 정보 (예: 짐량 정보)
  private String volumeInfo;

  // EstimateRequest 도메인 객체를 Response DTO로 변환하는 팩토리 메서드
  public static VendorEstimateListResponse of(EstimateRequest request) {
    return VendorEstimateListResponse.builder()
        .requestId(request.getId())
        .layoutId(request.getLayoutId())
        .moveDate(request.getMoveDate())
        .fromAddress(request.getFromAddress())
        .toAddress(request.getToAddress())
        // 💡 추가: 빌더에 건물 정보 추가
        .fromBuildingInfo(request.getFromBuildingInfo())
        .toBuildingInfo(request.getToBuildingInfo())
        .status(request.getStatus())
        .requestedAt(request.getRequestedAt())
        .volumeInfo(request.getVolumeInfo())
        .build();
  }
}