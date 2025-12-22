package com.ssok.movequote.ssok.client.dto;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class GeminiRequestAnalysisResult {
  /** 난이도 태그 목록 (예: [계단작업], [고가품]) */
  private List<String> classifiedTags;

  /** 기타 요청사항 AI 요약 */
  private String summarizedRequests;

  /** 가구 분석 결과 */
  private Map<String, Object> furnitureAnalysis;

  /** 난이도 레벨 (high, medium, low) */
  private String difficultyLevel;

  /** 난이도 점수 (0-100) */
  private Integer difficultyScore;

  /** AI 추천사항 목록 (최대 4개) */
  private List<String> recommendations;
}