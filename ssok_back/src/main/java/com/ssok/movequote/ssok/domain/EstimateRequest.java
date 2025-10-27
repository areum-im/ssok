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

  @CreatedDate
  private LocalDateTime requestedAt; // 요청 생성 시간

  // =======================================================
  // 견적 요청 상태 Enum 정의
  // =======================================================
  @Getter
  @RequiredArgsConstructor
  public enum Status {
    REQUESTED("요청됨"),       // 사용자가 견적 요청을 처음 생성
    IN_PROGRESS("견적 진행 중"), // 업체가 견적 확인 및 준비 중
    COMPLETED("견적 완료"),     // 업체가 견적을 완료하여 사용자에게 전달됨
    CANCELED("취소됨");         // 사용자가 요청을 취소함

    private final String description;
  }
}