package com.ssok.movequote.ssok.repository;


import java.util.Map;

public interface ReviewRepositoryCustom  {

  /**
   * 특정 파트너에 대한 평점별 리뷰 개수 (5점 몇 개, 4점 몇 개...)를 MongoDB Aggregation을 사용하여 집계합니다.
   *
   * @param vendorId 파트너 ID
   * @return 평점(1~5, Integer)을 키로, 개수(Long)를 값으로 하는 Map
   */
  Map<Integer, Long> getRatingDistributionByVendorId(String vendorId);
}