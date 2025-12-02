package com.ssok.movequote.ssok.client.dto;

import lombok.Data;
import java.util.List;

@Data
public class GeminiRequestAnalysisResult {
  /** 난이도 태그 목록 (예: [계단작업], [고가품] */
  private List<String> classifiedTags;

  /** 기타 요청사항 AI 요약 */
  private String summarizedRequests;
}