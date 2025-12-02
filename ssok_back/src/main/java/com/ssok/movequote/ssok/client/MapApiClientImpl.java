package com.ssok.movequote.ssok.client;

import com.ssok.movequote.ssok.client.dto.MapAnalysisResult;
import com.ssok.movequote.ssok.client.dto.MapValidatedAddress; // MapValidatedAddress import 추가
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

  @Override
  public MapValidatedAddress geocodeAddress(String rawAddress) {
    // 실제 지도 API의 지오코딩 엔드포인트와 파라미터에 맞게 구성해야 합니다.
    // 여기서는 예시로 `path`와 `query` 파라미터를 사용합니다.
    String uri = UriComponentsBuilder.fromPath("/geocode")
        .queryParam("address", rawAddress)
        .queryParam("apiKey", apiKey) // API 키 전달
        .build()
        .toUriString();

    try {
      MapValidatedAddress result = webClient.get()
          .uri(uri)
          .retrieve()
          .bodyToMono(MapValidatedAddress.class)
          .block(); // 동기 호출

      // API 응답에 따라 MapValidatedAddress 객체의 isValid 필드를 설정
      // 예를 들어, API가 유효성 여부를 직접 반환하거나, 특정 필드(예: fullAddress)의 존재 여부로 판단
      if (result != null && result.getFullAddress() != null && !result.getFullAddress().isEmpty()) {
          result.setValid(true);
      } else {
          // 주소 지오코딩에 실패했거나 유효한 결과를 얻지 못한 경우
          result = MapValidatedAddress.builder()
              .fullAddress(rawAddress) // 원시 주소를 그대로 저장하거나, "유효하지 않은 주소" 등으로 설정
              .isValid(false)
              .build();
      }
      log.info("Geocoding Result for '{}': FullAddress={}, Lat={}, Lng={}, IsValid={}",
          rawAddress, result.getFullAddress(), result.getLatitude(), result.getLongitude(), result.isValid());
      return result;
    } catch (Exception e) {
      log.error("지도 API 통신 실패 (지오코딩): {}", e.getMessage());
      // 지오코딩 실패 시 유효하지 않은 주소 객체 반환
      return MapValidatedAddress.builder()
          .fullAddress(rawAddress)
          .isValid(false)
          .build();
    }
  }
}