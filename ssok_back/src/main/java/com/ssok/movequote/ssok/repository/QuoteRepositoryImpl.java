package com.ssok.movequote.ssok.repository;

import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.stereotype.Repository;
import lombok.RequiredArgsConstructor;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class QuoteRepositoryImpl implements QuoteRepositoryCustom {

  private final MongoTemplate mongoTemplate;

  @Override
  public Map<String, Long> countAllByEstimateRequestIdIn(Set<String> estimateRequestIds) {
    if (estimateRequestIds == null || estimateRequestIds.isEmpty()) {
      return Collections.emptyMap();
    }

    // 1. match: 주어진 estimateRequestId 목록에 해당하는 문서만 필터링
    Aggregation aggregation = Aggregation.newAggregation(
        Aggregation.match(Criteria.where("estimateRequestId").in(estimateRequestIds)),
        // 2. group: estimateRequestId를 기준으로 그룹핑하고, 각 그룹의 개수(count)를 셈
        Aggregation.group("estimateRequestId").count().as("count"),
        // 3. project: 결과 필드를 estimateRequestId, count로 재정의
        Aggregation.project()
            .and("_id").as("estimateRequestId")
            .and("count").as("count"));

    // 집계 실행
    AggregationResults<CountResult> results = mongoTemplate.aggregate(
        aggregation,
        "quotes", // 컬렉션 이름 (Quote 도메인의 @Document 참조)
        CountResult.class);

    // 결과를 Map<String, Long>으로 변환
    return results.getMappedResults().stream()
        .collect(Collectors.toMap(CountResult::getEstimateRequestId, CountResult::getCount));
  }

  // 집계 결과를 담기 위한 내부 클래스 (필수)
  private static class CountResult {
    private String estimateRequestId;
    private Long count;

    // Getter 및 Setter, 생성자 필요 (혹은 Lombok @Getter)
    public String getEstimateRequestId() {
      return estimateRequestId;
    }

    public Long getCount() {
      return count;
    }
    // ... Lombok 사용 시 필드만 정의해도 무방
  }
}