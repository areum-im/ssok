package com.ssok.movequote.ssok.dto;


import com.ssok.movequote.ssok.domain.EstimateRequest;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class VendorProjectResponse {

  private String requestId; // 프로젝트 ID (EstimateRequest ID)
  private String projectName; // 프로젝트 이름 (UI에 표시될 제목, 예: "XX동 이사")
  private String vendorQuoteId; // 내가 제출한 견적 ID
  private Long acceptedPrice; // 최종 수락된 견적 금액 (예산)

  // 이사 정보
  private LocalDate moveDate; // 시작일
  private String fromAddress;
  private String toAddress;

  private EstimateRequest.Status status; // 진행중/완료
  private LocalDate contractCompletedDate; // 완료일 (3번 섹션용)

  private boolean isReviewRequested; // 후기 요청 버튼 표시 여부 (선택적)
}
