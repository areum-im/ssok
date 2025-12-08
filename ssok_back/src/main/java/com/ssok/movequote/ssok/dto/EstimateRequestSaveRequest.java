package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.EstimateRequest;
import com.ssok.movequote.ssok.domain.embeddable.BuildingInfo;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.springframework.format.annotation.DateTimeFormat;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;

@Data
public class EstimateRequestSaveRequest {

  // =======================================================
  // 💡 [추가된 핵심 필드] 요청 방식 및 파트너 지정
  // =======================================================
  @NotNull(message = "요청 방식은 필수 입력 항목입니다.")
  private EstimateRequest.RequestMethod requestMethod; // 💡 도메인의 Enum 사용

  // NOTE: DIRECT 방식일 경우에만 유효성 검증 로직이 필요.
  // Controller/Service 레벨에서 requestMethod가 DIRECT일 경우, List<String>의 size를 체크하는
  // 로직이 추가되어야 합니다.
  @Size(max = 10, message = "지정 파트너는 최대 10개까지 선택할 수 있습니다.")
  private List<String> designatedVendorIds; // 💡 지정된 파트너 ID 목록

  // 필수: 어떤 배치도를 기반으로 견적을 요청하는지 연결
  @NotBlank(message = "레이아웃 ID는 필수입니다.")
  private String layoutId;

  // 필수: 이사 희망 날짜
  @NotNull(message = "이사 희망 날짜는 필수입니다.")
  @DateTimeFormat(pattern = "yyyy-MM-dd")
  private LocalDate moveDate;

  // 필수: 출발지 주소
  @NotBlank(message = "출발지 주소는 필수입니다.")
  private String fromAddress;

  // 필수: 도착지 주소
  @NotBlank(message = "도착지 주소는 필수입니다.")
  private String toAddress;

  // 필수: 이사 유형
  @NotBlank(message = "이사 유형은 필수입니다.")
  private String moveType;

  // 선택: 기타 요청사항
  private String additionalRequests;

  // 💡 [복구] 사용자 짐량 정보 필드 (예: "박스 30개", "원룸 짐")
  private String volumeInfo;

  // 필수:출발지 건물 정보
  @NotNull(message = "출발지 건물 정보는 필수입니다.")
  private BuildingInfo fromBuildingInfo;

  // 필수: 도착지 건물 정보
  @NotNull(message = "도착지 건물 정보는 필수입니다.")
  private BuildingInfo toBuildingInfo;

  // 선택: 예상 트럭 정보 (프론트엔드에서 계산된 값)
  private String estimatedTrucks;

  // 선택: 총 부피 (CBM)
  private Double totalVolume;
}