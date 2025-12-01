// src/main/java/com/ssok/movequote/ssok/client/FastApiClient.java

package com.ssok.movequote.ssok.client;

import com.ssok.movequote.ssok.client.dto.LayoutAnalysisResult;
import com.ssok.movequote.ssok.client.dto.GeminiRequestAnalysisResult;
import com.ssok.movequote.ssok.domain.embeddable.BuildingInfo;
import java.util.List;

public interface FastApiClient {

  /**
   * 1. [물류 최적화] 3D 배치도 ID를 전달하여 짐량 분석 및 최적 트럭 조합을 요청합니다.
   */
  LayoutAnalysisResult analyzeLayout(String layoutId);

  /**
   * 2. [AI 분석 - 난이도 분석] 견적 요청의 정성적 정보를 분석하여 난이도 태그와 요약 정보를 요청합니다.
   * 엔드포인트: /analyze-request-complexity
   */
  GeminiRequestAnalysisResult analyzeRequestComplexity(
      String additionalRequests,
      String volumeInfo,
      BuildingInfo fromBuildingInfo,
      BuildingInfo toBuildingInfo
  );

  /**
   * 3. [AI 분석 - 가격 적정성] 파트너가 제시한 금액의 적정성을 판단하는 코멘트를 요청합니다.
   * 엔드포인트: /analyze-price-adequacy
   */
  String analyzePriceAdequacy(
      Long quotePrice,
      Double totalVolume,
      Double distanceKm,
      List<String> classifiedTags
  );

  /**
   * 4. [AI 분석 - 슬로건 최적화] 파트너의 슬로건/소개 문구를 개선합니다.
   * 엔드포인트: /optimize-slogan
   */
  String optimizeSlogan(String originalSlogan, String description);
}