package com.ssok.movequote.ssok.repository;

import java.util.Map;
import java.util.Set;

public interface QuoteRepositoryCustom {

  /**
   * 💡 [추가] 주어진 견적 요청 ID 목록에 대해, 각 요청별 견적 개수를 집계합니다.
   * @param estimateRequestIds 견적 요청 ID 목록
   * @return Map<견적_요청_ID, 견적_개수>
   */
  Map<String, Long> countAllByEstimateRequestIdIn(Set<String> estimateRequestIds);
}