package com.ssok.movequote.ssok.client.dto;

import lombok.Data;

@Data
public class LayoutAnalysisResult {
  /** 짐의 총 부피 (m³) */
  private Double totalVolume;

  /** 최적 트럭 조합 (예: "2.5톤 1대, 1톤 1대") */
  private String estimatedTrucks;
}