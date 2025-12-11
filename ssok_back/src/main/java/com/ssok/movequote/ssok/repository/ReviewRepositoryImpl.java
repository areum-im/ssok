package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.Review;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.data.mongodb.core.aggregation.GroupOperation;
import org.springframework.data.mongodb.core.aggregation.MatchOperation;
import org.springframework.data.mongodb.core.query.Criteria;

import java.util.Map;
import java.util.stream.Collectors;

// Spring Data 규칙: 기본 Repository 이름 + Impl
@RequiredArgsConstructor
public class ReviewRepositoryImpl implements ReviewRepositoryCustom {

  private final MongoTemplate mongoTemplate;

  /**
   * Aggregation 결과를 매핑할 DTO (내부에서만 사용)
   */
  private static class RatingCount {
    private Integer rating;
    private Long count;

    // Getter/Setter는 AggregationResults 매핑을 위해 필요
    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }
    public Long getCount() { return count; }
    public void setCount(Long count) { this.count = count; }
  }

  @Override
  public Map<Integer, Long> getRatingDistributionByVendorId(String vendorId) {

    // 💡 디버깅: 입력 vendorId 확인
    System.out.println("📊 [getRatingDistributionByVendorId] vendorId: " + vendorId);

    // 1. Match: 특정 vendorId를 가진 리뷰만 필터링
    MatchOperation match = Aggregation.match(Criteria.where("vendorId").is(vendorId));

    // 2. Group: 'rating' 필드를 기준으로 그룹화하고, 각 그룹의 개수를 count 필드에 저장
    GroupOperation group = Aggregation.group("rating").count().as("count");

    // 3. Aggregation 파이프라인 구성
    Aggregation aggregation = Aggregation.newAggregation(match, group);

    // 4. Aggregation 실행 및 결과 매핑
    AggregationResults<RatingCount> results = mongoTemplate.aggregate(
        aggregation,
        Review.class, // Review 도메인을 대상으로 실행
        RatingCount.class // 결과를 RatingCount DTO로 매핑
    );

    // 💡 디버깅: Aggregation 결과 확인
    System.out.println("📊 [getRatingDistributionByVendorId] results.getMappedResults(): " + results.getMappedResults());
    results.getMappedResults().forEach(rc ->
        System.out.println("  - RatingCount: rating=" + rc.getRating() + ", count=" + rc.getCount())
    );

    // 5. 결과를 Map<Integer, Long>으로 변환
    Map<Integer, Long> distribution = results.getMappedResults().stream()
        .filter(rc -> rc.getRating() != null) // null 키 결과 제거
        .collect(Collectors.toMap(
            RatingCount::getRating,
            RatingCount::getCount,
            Long::sum // 중복 키 발생 시 값을 합산
        ));

    // 💡 디버깅: 최종 결과 확인
    System.out.println("📊 [getRatingDistributionByVendorId] 최종 distribution: " + distribution);

    return distribution;
  }
}