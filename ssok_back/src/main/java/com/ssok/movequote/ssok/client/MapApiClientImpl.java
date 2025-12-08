package com.ssok.movequote.ssok.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.ssok.movequote.ssok.client.dto.MapAnalysisResult;
import com.ssok.movequote.ssok.client.dto.MapValidatedAddress;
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
  private final String apiKey;

  public MapApiClientImpl(@Qualifier("mapApiWebClient") WebClient webClient,
      @Value("${map.api.key}") String apiKey) {
    this.webClient = webClient;
    this.apiKey = apiKey;
  }

  @Override
  public MapAnalysisResult calculateDistance(String fromAddress, String toAddress) {
    // 💡 [Dev/Demo] API 키 미설정 시 모의 데이터
    if (apiKey == null || apiKey.contains("YOUR_") || apiKey.trim().isEmpty()) {
      log.warn("Map API Key not configured. Returning mock distance.");
      return new MapAnalysisResult(15.0, "약 30분 (모의 데이터)");
    }

    // 1. 출발지, 도착지 좌표 획득 (Geocoding)
    MapValidatedAddress from = geocodeAddress(fromAddress);
    MapValidatedAddress to = geocodeAddress(toAddress);

    return calculateDistance(from, to);
  }

  @Override
  public MapAnalysisResult calculateDistance(MapValidatedAddress from, MapValidatedAddress to) {
    if (apiKey == null || apiKey.contains("YOUR_") || apiKey.trim().isEmpty()) {
      log.warn("Map API Key not configured. Returning mock distance.");
      return new MapAnalysisResult(15.0, "약 30분 (모의 데이터)");
    }

    if (!from.isValid() || !to.isValid()) {
      log.warn("Cannot calculate distance due to invalid address(es).");
      return new MapAnalysisResult(0.0, "주소 확인 불가로 거리 계산 실패");
    }

    // 2. Kakao Mobility Directions API 호출 (실시간 경로 탐색)
    // 문서: https://developers.kakaomobility.com/docs/navi-api/directions/
    String origin = from.getLongitude() + "," + from.getLatitude();
    String destination = to.getLongitude() + "," + to.getLatitude();

    // WebClient의 기본 URL(dapi.kakao.com)과 다르므로 전체 URL 사용
    String uri = UriComponentsBuilder.fromHttpUrl("https://apis-navi.kakaomobility.com/v1/directions")
        .queryParam("origin", origin)
        .queryParam("destination", destination)
        .queryParam("priority", "RECOMMEND") // 추천 경로
        .build()
        .toUriString();

    try {
      JsonNode response = webClient.get()
          .uri(uri)
          .header("Authorization", "KakaoAK " + apiKey)
          .retrieve()
          .bodyToMono(JsonNode.class)
          .block();

      if (response != null && response.has("routes") && response.get("routes").size() > 0) {
        JsonNode summary = response.get("routes").get(0).get("summary");
        int distanceMeters = summary.get("distance").asInt(); // 미터 단위
        int durationSeconds = summary.get("duration").asInt(); // 초 단위

        // 미터 -> 킬로미터 변환 (소수점 첫째 자리까지 반올림) - 안전한 방식 사용
        double distanceKm = Math.round((distanceMeters / 1000.0) * 10.0) / 10.0;
        int durationMinutes = durationSeconds / 60;

        String timeString;
        if (durationMinutes < 60) {
          timeString = durationMinutes + "분";
        } else {
          int hours = durationMinutes / 60;
          int mins = durationMinutes % 60;
          timeString = hours + "시간 " + mins + "분";
        }

        log.info("Kakao Navigation Result: {}km, {}", distanceKm, timeString);
        return new MapAnalysisResult(distanceKm, timeString);
      } else {
        log.warn("Kakao Navigation returned no routes.");
        // Fallback or Error
        return new MapAnalysisResult(0.0, "경로 탐색 실패");
      }
    } catch (Exception e) {
      log.error("Kakao Navigation API Error: {}", e.getMessage());
      return new MapAnalysisResult(0.0, "API 오류로 시간 계산 실패");
    }
  }

  @Override
  public MapValidatedAddress geocodeAddress(String rawAddress) {
    if (apiKey == null || apiKey.contains("YOUR_") || apiKey.trim().isEmpty()) {
      return MapValidatedAddress.builder()
          .fullAddress(rawAddress).latitude(37.5665).longitude(126.9780).isValid(true).build();
    }

    String uri = UriComponentsBuilder.fromPath("/v2/local/search/address.json")
        .queryParam("query", rawAddress)
        .build()
        .toUriString();

    try {
      JsonNode response = webClient.get()
          .uri(uri)
          .header("Authorization", "KakaoAK " + apiKey)
          .retrieve()
          .bodyToMono(JsonNode.class)
          .block();

      if (response != null && response.has("documents") && response.get("documents").size() > 0) {
        JsonNode firstDoc = response.get("documents").get(0);
        String addressName = firstDoc.has("address_name") ? firstDoc.get("address_name").asText() : rawAddress;
        double x = firstDoc.get("x").asDouble(); // longitude
        double y = firstDoc.get("y").asDouble(); // latitude

        return MapValidatedAddress.builder()
            .fullAddress(addressName).latitude(y).longitude(x).isValid(true).build();
      } else {
        return MapValidatedAddress.builder().fullAddress(rawAddress).isValid(false).build();
      }
    } catch (Exception e) {
      log.error("Kakao Map API Error (Geocoding): {}", e.getMessage());
      return MapValidatedAddress.builder().fullAddress(rawAddress).isValid(false).build();
    }
  }
}