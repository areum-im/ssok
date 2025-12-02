package com.ssok.movequote.ssok.client.dto;

import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@NoArgsConstructor
public class MapAnalysisResult {
  /** 출발지-도착지 거리 (km) */
  private Double distanceKm;

  /** 예상 이동 시간 (예: "20분", "1시간 10분") */
  private String estimatedTravelTime;

  // Lombok이 처리되지 않을 경우를 대비하여 명시적으로 생성자 추가
  public MapAnalysisResult(Double distanceKm, String estimatedTravelTime) {
    this.distanceKm = distanceKm;
    this.estimatedTravelTime = estimatedTravelTime;
  }
}