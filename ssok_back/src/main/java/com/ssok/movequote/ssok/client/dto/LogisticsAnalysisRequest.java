package com.ssok.movequote.ssok.client.dto;

import lombok.Builder;
import lombok.Data;
import java.util.Map;

@Data
@Builder
public class LogisticsAnalysisRequest {
    private String layoutId;
    private Map<String, Object> rawLayoutData;
    private Double additionalVolume; // 추가 짐 부피 (박스 등)
}
