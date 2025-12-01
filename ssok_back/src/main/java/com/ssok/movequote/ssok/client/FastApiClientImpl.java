// src/main/java/com/ssok/movequote.ssok.client/FastApiClientImpl.java

package com.ssok.movequote.ssok.client;

import com.ssok.movequote.ssok.client.dto.LayoutAnalysisResult;
import com.ssok.movequote.ssok.client.dto.GeminiRequestAnalysisResult; // 💡 [추가]
import com.ssok.movequote.ssok.domain.Layout;
import com.ssok.movequote.ssok.domain.embeddable.BuildingInfo; // 💡 [추가]
import com.ssok.movequote.ssok.repository.LayoutRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@Component
@RequiredArgsConstructor
public class FastApiClientImpl implements FastApiClient {

  private static final Logger log = LoggerFactory.getLogger(FastApiClientImpl.class);

  @Qualifier("fastApiWebClient")
  private final WebClient webClient;

  private final LayoutRepository layoutRepository;

  // ----------------------------------------------------------------------
  // 1. 물류 최적화 (기존 로직 유지)
  // ----------------------------------------------------------------------
  @Override
  public LayoutAnalysisResult analyzeLayout(String layoutId) {
    Layout layout = layoutRepository.findById(layoutId)
        .orElseThrow(() -> new NoSuchElementException("Layout not found with ID: " + layoutId));

    Map<String, Object> requestBody = Map.of(
        "layoutId", layoutId,
        "rawLayoutData", layout.getLayoutData()
    );

    try {
      Mono<LayoutAnalysisResult> resultMono = webClient.post()
          .uri("/optimize-logistics")
          .bodyValue(requestBody)
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error: Status={}, Body={}", response.statusCode(), response.bodyToMono(String.class).block());
            return Mono.error(new RuntimeException("물류 최적화 서버 통신 실패 (HTTP Error)"));
          })
          .bodyToMono(LayoutAnalysisResult.class);

      return resultMono.block();
    } catch (Exception e) {
      log.error("Error during analyzeLayout communication with FastAPI", e);
      throw new RuntimeException("물류 최적화 서버 통신 실패: " + e.getMessage(), e);
    }
  }

  // ----------------------------------------------------------------------
  // 2. 난이도 분석 (AI 대리 호출) - /analyze-request-complexity
  // ----------------------------------------------------------------------
  @Override
  public GeminiRequestAnalysisResult analyzeRequestComplexity(
      String additionalRequests,
      String volumeInfo,
      BuildingInfo fromBuildingInfo,
      BuildingInfo toBuildingInfo
  ) {
    // FastAPI의 RequestAnalysisRequest 모델에 맞게 JSON 요청 바디 구성
    Map<String, Object> requestBody = Map.of(
        "additionalRequests", additionalRequests,
        "volumeInfo", volumeInfo,
        "fromBuildingInfo", fromBuildingInfo,
        "toBuildingInfo", toBuildingInfo
    );

    try {
      Mono<GeminiRequestAnalysisResult> resultMono = webClient.post()
          .uri("/analyze-request-complexity")
          .bodyValue(requestBody)
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error: Status={}, Body={}", response.statusCode(), response.bodyToMono(String.class).block());
            return Mono.error(new RuntimeException("난이도 분석 서버 통신 실패 (HTTP Error)"));
          })
          .bodyToMono(GeminiRequestAnalysisResult.class); // 응답 DTO로 변환

      return resultMono.block();

    } catch (Exception e) {
      log.error("Error during analyzeRequestComplexity communication with FastAPI", e);
      throw new RuntimeException("난이도 분석 서버 통신 실패: " + e.getMessage(), e);
    }
  }

  // ----------------------------------------------------------------------
  // 3. 가격 적정성 분석 (AI 대리 호출) - /analyze-price-adequacy
  // ----------------------------------------------------------------------
  @Override
  public String analyzePriceAdequacy(
      Long quotePrice,
      Double totalVolume,
      Double distanceKm,
      List<String> classifiedTags
  ) {
    // FastAPI의 PriceAnalysisRequest 모델에 맞게 JSON 요청 바디 구성
    Map<String, Object> requestBody = Map.of(
        "quotePrice", quotePrice,
        "totalVolume", totalVolume,
        "distanceKm", distanceKm,
        "classifiedTags", classifiedTags
    );

    try {
      Mono<String> resultMono = webClient.post()
          .uri("/analyze-price-adequacy")
          .bodyValue(requestBody)
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error: Status={}, Body={}", response.statusCode(), response.bodyToMono(String.class).block());
            return Mono.error(new RuntimeException("가격 적정성 분석 서버 통신 실패 (HTTP Error)"));
          })
          .bodyToMono(String.class); // 응답은 단순 문자열(코멘트)

      return resultMono.block();

    } catch (Exception e) {
      log.error("Error during analyzePriceAdequacy communication with FastAPI", e);
      throw new RuntimeException("가격 적정성 분석 서버 통신 실패: " + e.getMessage(), e);
    }
  }

  // ----------------------------------------------------------------------
  // 4. 슬로건 최적화 (AI 대리 호출) - /optimize-slogan
  // ----------------------------------------------------------------------
  @Override
  public String optimizeSlogan(String originalSlogan, String description) {
    // FastAPI의 SloganOptimizationRequest 모델에 맞게 JSON 요청 바디 구성
    Map<String, Object> requestBody = Map.of(
        "originalSlogan", originalSlogan,
        "description", description
    );

    try {
      Mono<String> resultMono = webClient.post()
          .uri("/optimize-slogan")
          .bodyValue(requestBody)
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error: Status={}, Body={}", response.statusCode(), response.bodyToMono(String.class).block());
            return Mono.error(new RuntimeException("슬로건 최적화 서버 통신 실패 (HTTP Error)"));
          })
          .bodyToMono(String.class); // 응답은 단순 문자열(슬로건)

      return resultMono.block();

    } catch (Exception e) {
      log.error("Error during optimizeSlogan communication with FastAPI", e);
      throw new RuntimeException("슬로건 최적화 서버 통신 실패: " + e.getMessage(), e);
    }
  }
}