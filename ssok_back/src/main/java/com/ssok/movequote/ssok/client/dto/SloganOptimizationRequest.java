package com.ssok.movequote.ssok.client.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SloganOptimizationRequest {
    private String originalSlogan;
    private String description;
}
