package com.ssok.movequote.ssok.dto;

import lombok.Builder;
import lombok.Data;

/**
 * 일반 사용자(ROLE_USER) 마이페이지 대시보드 요약 응답 DTO
 */
@Data
@Builder
public class UserDashboardResponse {

  private long totalRequests;     // 총 견적 요청 건수
  private long requestedCount;    // 견적 요청됨 (파트너 응답 대기 중)
  private long quotedCount;       // 견적 응답받음 (파트너 응답 1개 이상)
  private long completedCount;    // 이사 완료 또는 계약 마감
  // 추후 필요하다면 '진행 중', '취소됨' 등의 상태를 추가할 수 있습니다.
}