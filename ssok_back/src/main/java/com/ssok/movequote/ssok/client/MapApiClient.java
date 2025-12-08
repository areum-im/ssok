package com.ssok.movequote.ssok.client;

import com.ssok.movequote.ssok.client.dto.MapAnalysisResult;
import com.ssok.movequote.ssok.client.dto.MapValidatedAddress; // MapValidatedAddress import 추가

public interface MapApiClient {
  /**
   * 외부 지도 API를 호출하여 출발지와 도착지 간의 이동 거리 및 시간을 계산합니다.
   * 
   * @param fromAddress 출발지 주소
   * @param toAddress   도착지 주소
   * @return 거리 및 시간 정보
   */
  MapAnalysisResult calculateDistance(String fromAddress, String toAddress);

  /**
   * 검증된 주소(좌표 포함)를 사용하여 이동 거리 및 시간을 계산합니다. (좌표 기반)
   * 
   * @param from 검증된 출발지 주소
   * @param to   검증된 도착지 주소
   * @return 거리 및 시간 정보
   */
  MapAnalysisResult calculateDistance(MapValidatedAddress from, MapValidatedAddress to);

  /**
   * 외부 지도 API를 호출하여 원시 주소 문자열을 지오코딩하고 검증된 주소 정보를 반환합니다.
   * 
   * @param rawAddress 원시 주소 문자열
   * @return 지오코딩된 주소 정보
   */
  MapValidatedAddress geocodeAddress(String rawAddress);
}