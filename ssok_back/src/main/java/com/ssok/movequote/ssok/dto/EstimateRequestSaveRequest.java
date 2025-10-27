package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.embeddable.BuildingInfo;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

@Data
public class EstimateRequestSaveRequest {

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

  // 선택: 기타 요청사항
  private String additionalRequests;

  // 선택: 짐량 정보 (추후 상세화 예정 - MVP에서는 단순 텍스트로 시작)
  private String volumeInfo;

  // 필수:출발지 건물 정보
  @NotNull(message = "출발지 건물 정보는 필수입니다.")
  private BuildingInfo fromBuildingInfo;

  // 필수: 도착지 건물 정보
  @NotNull(message = "도착지 건물 정보는 필수입니다.")
  private BuildingInfo toBuildingInfo;
}