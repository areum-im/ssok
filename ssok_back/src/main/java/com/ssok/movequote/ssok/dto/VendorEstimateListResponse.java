//파트너가 자신에게 들어온 견적 요청 목록을 볼 때 사용되는 요약 정보 DTO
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
public class VendorEstimateListResponse {

  private String id; // 견적 요청 ID
  private String layoutId; // 연결된 3D 배치도 ID
  private String layoutName; // 도면 이름
  private String pdfUrl; // 도면 PDF URL
  private String imageUrl; // 도면 이미지 URL
  private String customerName; // 고객 이름
  private String customerPhone; // 💡 고객 전화번호

  // 이사 정보
  private LocalDate moveDate;
  private String moveType; // 이사 종류
  private String fromAddress;
  private String toAddress;

  // 추가 정보
  private BuildingInfo fromBuildingInfo;
  private BuildingInfo toBuildingInfo;

  // 상태 및 시간
  private EstimateRequest.Status status;
  private LocalDateTime requestedAt;
  private EstimateRequest.RequestMethod requestMethod;

  // 견적 정보
  private Integer quotesReceived; // 받은 견적 수

  // 해당 요청의 고객이 파트너에게 노출한 정보 (예: 짐량 정보)
  private String volumeInfo;
  private String additionalRequests; // 추가 요청사항

  // AI 분석 및 상세 정보 (Frontend VendorEstimateListResponse 타입과 일치)
  private Double totalVolume;
  private String estimatedTrucks;
  private Double distanceKm;
  private String estimatedTravelTime;
  private List<String> classifiedTags;
  private String summarizedRequests;

  // The 'of' method is removed from here and will be implemented in the service
  // layer.
}