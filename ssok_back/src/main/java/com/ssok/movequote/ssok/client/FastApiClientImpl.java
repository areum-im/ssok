// src/main/java/com/ssok/movequote/ssok/client/FastApiClientImpl.java

package com.ssok.movequote.ssok.client;

import com.ssok.movequote.ssok.client.dto.LayoutAnalysisResult;
import com.ssok.movequote.ssok.client.dto.GeminiRequestAnalysisResult;
import com.ssok.movequote.ssok.client.dto.ComplexityAnalysisRequest;
import com.ssok.movequote.ssok.client.dto.PriceAnalysisRequest;
import com.ssok.movequote.ssok.client.dto.SloganOptimizationRequest;
import com.ssok.movequote.ssok.client.dto.LogisticsAnalysisRequest; // New
import com.ssok.movequote.ssok.client.dto.GeminiStringResult; // For internal handling of FastAPI response
// Removed Layout and LayoutRepository imports
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Map;
// Removed NoSuchElementException

@Component
@RequiredArgsConstructor
public class FastApiClientImpl implements FastApiClient {

  private static final Logger log = LoggerFactory.getLogger(FastApiClientImpl.class);

  @Qualifier("fastApiWebClient")
  private final WebClient webClient;
  // Removed private final LayoutRepository layoutRepository;

  // ===================================================================
  // 1. [물류 분석] analyzeLayout (/optimize-logistics)
  // ===================================================================
  @Override
  public LayoutAnalysisResult analyzeLayout(LogisticsAnalysisRequest request) {
    // ... (기존 로직: Layout 데이터 조회 후 FastAPI 호출) ...
    // Removed Layout layout = layoutRepository.findById(layoutId)...
    // Removed Map<String, Object> requestBody = Map.of(...);

    try {
      return webClient.post()
          .uri("/optimize-logistics")
          .bodyValue(request) // Use the request DTO directly
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error for analyzeLayout: Status={}, Body={}", response.statusCode(), response.bodyToMono(String.class).block());
            return Mono.error(new RuntimeException("물류 최적화 서버 통신 실패 (HTTP Error)"));
          })
          .bodyToMono(LayoutAnalysisResult.class)
          .block();
    } catch (Exception e) {
      log.error("Error during analyzeLayout communication with FastAPI", e);
      throw new RuntimeException("물류 최적화 서버 통신 실패", e);
    }
  }


  // ===================================================================
  // 2. [Gemini 분석] analyzeRequestComplexity (/analyze-request-complexity)
  // ===================================================================
  @Override
  public GeminiRequestAnalysisResult analyzeRequestComplexity(ComplexityAnalysisRequest request) {
    try {
      return webClient.post()
          .uri("/analyze-request-complexity")
          .bodyValue(request)
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error for analyzeRequestComplexity: Status={}, Body={}", response.statusCode(), response.bodyToMono(String.class).block());
            return Mono.error(new RuntimeException("난이도 분석 서버 통신 실패 (HTTP Error)"));
          })
          .bodyToMono(GeminiRequestAnalysisResult.class)
          .block();
    } catch (Exception e) {
      log.error("Error during analyzeRequestComplexity communication with FastAPI", e);
      throw new RuntimeException("난이도 분석 서버 통신 실패", e);
    }
  }


  // ===================================================================
  // 3. [Gemini 분석] analyzePriceAdequacy (/analyze-price-adequacy)
  // ===================================================================
  @Override
  public String analyzePriceAdequacy(PriceAnalysisRequest request) {
    try {
      // FastAPI는 { "result": "..." } 형태로 평문 응답을 반환
      Mono<GeminiStringResult> resultMono = webClient.post()
          .uri("/analyze-price-adequacy")
          .bodyValue(request)
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error for analyzePriceAdequacy: Status={}, Body={}", response.statusCode(), response.bodyToMono(String.class).block());
            return Mono.error(new RuntimeException("가격 적정성 분석 서버 통신 실패 (HTTP Error)"));
          })
          .bodyToMono(GeminiStringResult.class); // Changed to GeminiStringResult.class

      GeminiStringResult response = resultMono.block();
      return response != null ? response.getResult() : null; // Extract the result string

    } catch (Exception e) {
      log.error("Error during analyzePriceAdequacy communication with FastAPI", e);
      throw new RuntimeException("가격 적정성 분석 서버 통신 실패", e);
    }
  }


  // ===================================================================
  // 4. [Gemini 분석] optimizeSlogan (/optimize-slogan)
  // ===================================================================
  @Override
  public String optimizeSlogan(SloganOptimizationRequest request) {
    try {
      // FastAPI는 { "result": "..." } 형태로 평문 응답을 반환
      Mono<GeminiStringResult> resultMono = webClient.post()
          .uri("/optimize-slogan")
          .bodyValue(request)
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error for optimizeSlogan: Status={}, Body={}", response.statusCode(), response.bodyToMono(String.class).block());
            return Mono.error(new RuntimeException("슬로건 최적화 서버 통신 실패 (HTTP Error)"));
          })
          .bodyToMono(GeminiStringResult.class); // Changed to GeminiStringResult.class

      GeminiStringResult response = resultMono.block();
      return response != null ? response.getResult() : null; // Extract the result string

    } catch (Exception e) {
      log.error("Error during optimizeSlogan communication with FastAPI", e);
      throw new RuntimeException("슬로건 최적화 서버 통신 실패", e);
    }
  }
}