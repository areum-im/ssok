//파트너가 견적 요청을 확인한 후, 실제 견적 금액과 메시지를 백엔드에 제출할 때 사용하는 DTO
package com.ssok.movequote.ssok.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class VendorQuoteSubmitRequest {

  // 필수: 어떤 견적 요청에 대한 응답인지 명시
  @NotBlank(message = "견적 요청 ID는 필수입니다.")
  private String requestId;

  // 필수: 파트너가 제시하는 최종 견적 금액 (0원 이상)
  @NotNull(message = "견적 금액은 필수 입력 항목입니다.")
  @Min(value = 0, message = "견적 금액은 0원 이상이어야 합니다.")
  private Long quotePrice;

  // 선택: 고객에게 전달할 메시지 또는 견적 조건 설명
  private String vendorMessage;

  // 선택: 예상 소요 시간 (예: "4-5시간")
  private String estimatedDuration;

  // 선택: 작업 가능 시간 (예: "오전 9시")
  private String availableTime;

  // 선택: 작업 인원 수
  private Integer workersCount;
}