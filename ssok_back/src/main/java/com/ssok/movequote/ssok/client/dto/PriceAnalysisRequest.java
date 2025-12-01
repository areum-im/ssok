package com.ssok.movequote.ssok.client.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class PriceAnalysisRequest {
    private Long quotePrice;
    private Double totalVolume;
    private Double distanceKm;
    private List<String> classifiedTags;
}
