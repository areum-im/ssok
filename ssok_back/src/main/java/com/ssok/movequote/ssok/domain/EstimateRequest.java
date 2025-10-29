package com.ssok.movequote.ssok.domain;

import com.ssok.movequote.ssok.domain.embeddable.BuildingInfo;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;

// MongoDB의 'estimate_requests' 컬렉션에 매핑됩니다.
@Document(collection = "estimate_requests")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EstimateRequest {

  @Id
  private String id; // MongoDB의 ObjectId

  private String userId; // 요청한 사용자 ID

  private String layoutId; // 연결된 3D 배치도 ID

  private LocalDate moveDate; // 이사 희망 날짜

  private String fromAddress; // 출발지 주소

  private String toAddress; // 도착지 주소

  private String additionalRequests; // 기타 요청사항

  private String volumeInfo; // 짐량 정보

  private Status status; // 견적 요청의 현재 상태

  private BuildingInfo fromBuildingInfo; // 이사 출발하는 곳 건물 정보

  private BuildingInfo toBuildingInfo; // 이사 가는 곳 건물 정보

  // 💡 [추가] 고객이 최종 선택한 견적의 ID
  private String selectedQuoteId;

  // 💡 [추가] 최종 낙찰된 파트너 ID (선택적 최적화)
  private String finalVendorId;

  // 💡 [추가] 프로젝트 완료일 (계약 이행이 완료된 시점)
  private LocalDate contractCompletedDate;



  @CreatedDate
  private LocalDateTime requestedAt; // 요청 생성 시간

  // =======================================================
  // 견적 요청 상태 Enum 정의
  // =======================================================
  @Getter
  @RequiredArgsConstructor
  public enum Status {
    REQUESTED("요청됨"),       // 1. 사용자가 견적 요청을 처음 생성
    IN_PROGRESS("견적 진행 중"), // 2. 파트너가 견적을 확인하고 응답 준비 중 (견적 제출 대기)
    COMPLETED("견적 접수 완료"), // 3. 모든 업체가 응답을 완료했거나, 요청 기한이 마감된 상태 (선택 대기)
    SELECTED("낙찰됨"),         // 4. 🔥 고객이 최종 견적을 선택하여 계약이 확정된 상태
    CANCELED("취소됨");         // 5. 사용자가 요청을 취소함

    private final String description;
  }
}