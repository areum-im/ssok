package com.ssok.movequote.ssok.client.dto;

import lombok.Data;

@Data
public class MapAnalysisResult {
  /** 출발지-도착지 거리 (km) */
  private Double distanceKm;

  /** 예상 이동 시간 (예: "20분", "1시간 10분") */
  private String estimatedTravelTime;
}