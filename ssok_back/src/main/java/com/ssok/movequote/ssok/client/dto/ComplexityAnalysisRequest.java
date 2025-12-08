package com.ssok.movequote.ssok.client.dto;

import com.ssok.movequote.ssok.domain.embeddable.BuildingInfo;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ComplexityAnalysisRequest {
    private String additionalRequests;
    private String volumeInfo;
    private String moveType; // 이사 유형 추가
    private BuildingInfo fromBuildingInfo;
    private BuildingInfo toBuildingInfo;
}
