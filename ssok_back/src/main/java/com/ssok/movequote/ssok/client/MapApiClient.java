package com.ssok.movequote.ssok.client;

import com.ssok.movequote.ssok.client.dto.MapAnalysisResult;

public interface MapApiClient {
  /**
   * 외부 지도 API를 호출하여 출발지와 도착지 간의 이동 거리 및 시간을 계산합니다.
   * @param fromAddress 출발지 주소
   * @param toAddress 도착지 주소
   * @return 거리 및 시간 정보
   */
  MapAnalysisResult calculateDistance(String fromAddress, String toAddress);
}