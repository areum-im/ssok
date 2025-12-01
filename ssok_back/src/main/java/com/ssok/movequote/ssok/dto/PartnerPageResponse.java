
package com.ssok.movequote.ssok.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

/**
 * 파트너 목록 조회 시, 페이지네이션 정보를 포함하여 반환하는 응답 DTO
 */

@Data
@Builder
public class PartnerPageResponse {
    private List<PartnerResponse> partners; // 현재 페이지의 파트너 목록
    private long totalElements;             // 필터링된 전체 파트너 수
    private String geminiSummary;      //(목록 카드에 표시하는 경우)
}
