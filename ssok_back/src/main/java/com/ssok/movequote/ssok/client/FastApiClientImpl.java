package com.ssok.movequote.ssok.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import com.ssok.movequote.ssok.client.dto.ComplexityAnalysisRequest;
import com.ssok.movequote.ssok.client.dto.FastApiLayoutInferRequest;
import com.ssok.movequote.ssok.client.dto.FastApiLayoutInferResponse;
import com.ssok.movequote.ssok.client.dto.GeminiRequestAnalysisResult;
import com.ssok.movequote.ssok.client.dto.GeminiStringResult;
import com.ssok.movequote.ssok.client.dto.LayoutAnalysisResult;
import com.ssok.movequote.ssok.client.dto.LogisticsAnalysisRequest;
import com.ssok.movequote.ssok.client.dto.PriceAnalysisRequest;
import com.ssok.movequote.ssok.client.dto.SloganOptimizationRequest;

import reactor.core.publisher.Mono;

@Component
public class FastApiClientImpl implements FastApiClient {

  private static final Logger log = LoggerFactory.getLogger(FastApiClientImpl.class);

  private final WebClient webClient;

  public FastApiClientImpl(@Qualifier("fastApiWebClient") WebClient webClient) {
    this.webClient = webClient;
  }

  // ===================================================================
  // 1. [물류 분석] analyzeLayout (/optimize-logistics)
  // ===================================================================
  @Override
  public LayoutAnalysisResult analyzeLayout(LogisticsAnalysisRequest request) {
    try {
      return webClient.post()
          .uri("/api/optimize-logistics")
          .bodyValue(request)
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error for analyzeLayout: Status={}, Body={}", response.statusCode(),
                response.bodyToMono(String.class).block());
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
          .uri("/api/analyze-request-complexity")
          .bodyValue(request)
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error for analyzeRequestComplexity: Status={}, Body={}", response.statusCode(),
                response.bodyToMono(String.class).block());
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
      Mono<GeminiStringResult> resultMono = webClient.post()
          .uri("/api/analyze-price-adequacy")
          .bodyValue(request)
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error for analyzePriceAdequacy: Status={}, Body={}", response.statusCode(),
                response.bodyToMono(String.class).block());
            return Mono.error(new RuntimeException("가격 적정성 분석 서버 통신 실패 (HTTP Error)"));
          })
          .bodyToMono(GeminiStringResult.class);

      GeminiStringResult response = resultMono.block();
      return response != null ? response.getResult() : null;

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
      Mono<GeminiStringResult> resultMono = webClient.post()
          .uri("/api/optimize-slogan")
          .bodyValue(request)
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error for optimizeSlogan: Status={}, Body={}", response.statusCode(),
                response.bodyToMono(String.class).block());
            return Mono.error(new RuntimeException("슬로건 최적화 서버 통신 실패 (HTTP Error)"));
          })
          .bodyToMono(GeminiStringResult.class);

      GeminiStringResult response = resultMono.block();
      return response != null ? response.getResult() : null;

    } catch (Exception e) {
      log.error("Error during optimizeSlogan communication with FastAPI", e);
      throw new RuntimeException("슬로건 최적화 서버 통신 실패", e);
    }
  }

  // ===================================================================
  // 5. [HorizonNet 연동] inferLayoutWithFile (/infer-single)
  // ===================================================================
  @Override
  public FastApiLayoutInferResponse inferLayoutWithFile(byte[] fileContent, String filename,
      FastApiLayoutInferRequest request) {
    try {
      MultipartBodyBuilder builder = new MultipartBodyBuilder();
      builder.part("file", fileContent).filename(filename).contentType(MediaType.IMAGE_PNG); // Assuming PNG, adjust if
                                                                                             // needed
      builder.part("user_id", request.getUserId()); // ✅ FastAPI snake_case
      builder.part("name", request.getName());
      builder.part("description", request.getDescription() != null ? request.getDescription() : "");
      builder.part("room_layout_id", request.getRoomLayoutId() != null ? request.getRoomLayoutId() : ""); // ✅ FastAPI
                                                                                                          // snake_case

      // 🔍 디버그 로그: FastAPI로 보내는 데이터 확인
      log.info("👉 [Spring Boot] FastAPI로 전송하는 데이터:");
      log.info("   - filename: {}", filename);
      log.info("   - user_id: {}", request.getUserId());
      log.info("   - name: {}", request.getName());
      log.info("   - description: {}", request.getDescription());
      log.info("   - room_layout_id: {}", request.getRoomLayoutId());

      // 🔧 Blocking 에러 해결: Schedulers.boundedElastic()에서 실행
      return webClient.post()
          .uri("/api/infer-single")
          .contentType(MediaType.MULTIPART_FORM_DATA)
          .body(BodyInserters.fromMultipartData(builder.build()))
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error for inferLayoutWithFile: Status={}, Body={}", response.statusCode(),
                response.bodyToMono(String.class).block());
            return Mono.error(new RuntimeException("레이아웃 분석 서버 통신 실패 (HTTP Error)"));
          })
          .bodyToMono(FastApiLayoutInferResponse.class)
          .subscribeOn(reactor.core.scheduler.Schedulers.boundedElastic()) // 🔧 별도 스레드에서 실행
          .block();
    } catch (Exception e) {
      log.error("Error during inferLayoutWithFile communication with FastAPI", e);
      throw new RuntimeException("레이아웃 분석 서버 통신 실패", e);
    }
  }

  // ===================================================================
  // 6. [레이아웃 조회] getLayout (/layout/{id})
  // ===================================================================
  @Override
  public FastApiLayoutInferResponse getLayout(String id) {
    try {
      return webClient.get()
          .uri("/api/layout/{id}", id)
          .retrieve()
          .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), response -> {
            log.error("FastAPI HTTP Error for getLayout: Status={}, Body={}", response.statusCode(),
                response.bodyToMono(String.class).block());
            return Mono.error(new RuntimeException("레이아웃 정보 조회 서버 통신 실패 (HTTP Error)"));
          })
          .bodyToMono(FastApiLayoutInferResponse.class)
          .block();
    } catch (Exception e) {
      log.error("Error during getLayout communication with FastAPI", e);
      throw new RuntimeException("레이아웃 정보 조회 서버 통신 실패", e);
    }
  }
}
