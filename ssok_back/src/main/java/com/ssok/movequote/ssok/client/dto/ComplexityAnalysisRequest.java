package com.ssok.movequote.ssok.client.dto;

import com.ssok.movequote.ssok.domain.embeddable.BuildingInfo;
import lombok.Builder;
import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
@Builder
public class ComplexityAnalysisRequest {
    private String additionalRequests;
    private String volumeInfo;
    private String moveType; // 이사 유형
    private BuildingInfo fromBuildingInfo;
    private BuildingInfo toBuildingInfo;
    private List<Map<String, Object>> furnitureList; // 가구 목록 (3D 레이아웃 데이터)
}
