// src/main/java/com/ssok/movequote/ssok/client/FastApiClient.java

package com.ssok.movequote.ssok.client;

import com.ssok.movequote.ssok.client.dto.LayoutAnalysisResult;
import com.ssok.movequote.ssok.client.dto.GeminiRequestAnalysisResult;
import com.ssok.movequote.ssok.client.dto.ComplexityAnalysisRequest;
import com.ssok.movequote.ssok.client.dto.PriceAnalysisRequest;
import com.ssok.movequote.ssok.client.dto.SloganOptimizationRequest;
import com.ssok.movequote.ssok.client.dto.LogisticsAnalysisRequest;
import com.ssok.movequote.ssok.client.dto.GeminiStringResult;
import com.ssok.movequote.ssok.client.dto.FastApiLayoutInferRequest;
import com.ssok.movequote.ssok.client.dto.FastApiLayoutInferResponse;

public interface FastApiClient {

  // 1. [물류 분석] 짐량 분석 및 최적 트럭 조합 요청 (/optimize-logistics)
  LayoutAnalysisResult analyzeLayout(LogisticsAnalysisRequest request);

  // 2. [Gemini 분석] 견적 요청 난이도 분석 (/analyze-request-complexity)
  GeminiRequestAnalysisResult analyzeRequestComplexity(ComplexityAnalysisRequest request);

  // 3. [Gemini 분석] 견적 금액 적정성 분석 (/analyze-price-adequacy)
  String analyzePriceAdequacy(PriceAnalysisRequest request);

  // 4. [Gemini 분석] 파트너 슬로건 최적화 (/optimize-slogan)
  String optimizeSlogan(SloganOptimizationRequest request);

  // 5. [HorizonNet 연동] 파노라마 이미지로 레이아웃 분석 및 MongoDB 저장 (/infer-single)
  FastApiLayoutInferResponse inferLayoutWithFile(byte[] fileContent, String filename, FastApiLayoutInferRequest request);

  // 6. [레이아웃 조회] 레이아웃 ID로 정보 조회 (/layout/{id})
  FastApiLayoutInferResponse getLayout(String id);
}