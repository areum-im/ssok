package com.ssok.movequote.ssok.client;

import com.ssok.movequote.ssok.client.dto.MapAnalysisResult;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.util.UriComponentsBuilder;

@Component
public class MapApiClientImpl implements MapApiClient {

  private static final Logger log = LoggerFactory.getLogger(MapApiClientImpl.class);
  private final WebClient webClient;
  private final String apiKey; // 지도 API 키

  // 💡 [수정] WebClient를 빈 이름으로 직접 주입받습니다.
  public MapApiClientImpl(@Qualifier("mapApiWebClient") WebClient webClient, // 1. WebClient 빈을 주입
                          @Value("${map.api.key}") String apiKey) {         // 2. API Key만 @Value로 주입
    this.webClient = webClient;
    this.apiKey = apiKey; // 'this.apiKey'와 파라미터 이름이 같아도 무방합니다.
  }

  @Override
  public MapAnalysisResult calculateDistance(String fromAddress, String toAddress) {
    // 실제 지도 API의 경로 계산 엔드포인트와 파라미터에 맞게 구성해야 합니다.
    // 여기서는 예시로 `path`와 `query` 파라미터를 사용합니다.
    String uri = UriComponentsBuilder.fromPath("/route/car")
        .queryParam("origin", fromAddress)
        .queryParam("destination", toAddress)
        .queryParam("apiKey", apiKey) // API 키 전달
        .build()
        .toUriString();

    try {
      MapAnalysisResult result = webClient.get()
          .uri(uri)
          .retrieve()
          .bodyToMono(MapAnalysisResult.class)
          .block(); // 동기 호출

      log.info("Map Analysis Result: Distance={}, Time={}", result.getDistanceKm(), result.getEstimatedTravelTime());
      return result;
    } catch (Exception e) {
      log.error("지도 API 통신 실패 (거리/시간 분석): {}", e.getMessage());
      // 실패 시 기본값 반환
       return new MapAnalysisResult(0.0, "지도 API 호출 실패로 예상 시간 정보 없음");
    }
  }
}