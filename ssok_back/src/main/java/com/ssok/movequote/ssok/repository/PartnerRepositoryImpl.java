package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.Partner;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

// PartnerRepositoryCustom 인터페이스의 역할만 구현합니다.
@RequiredArgsConstructor
public class PartnerRepositoryImpl implements PartnerRepositoryCustom {

  private final MongoTemplate mongoTemplate;

  @Override
  public List<Partner> findPartnersByCriteria(
      String category,
      String region,
      String search,
      Pageable pageable) {

    final Query query = new Query().with(pageable);
    final List<Criteria> criteriaList = new ArrayList<>();

    // 1. 카테고리 필터링
    if (!"전체".equals(category) && StringUtils.hasText(category)) {
      criteriaList.add(Criteria.where("category").is(category));
    }

    // 2. 지역 필터링 (개선된 로직)
    // 2. 지역 필터링 (regex 사용 - 계층적 검색 지원)
    // 예: "서울" 검색 시 -> ^서울.* (서울 전체, 서울 강남구 등 매칭)
    // 예: "서울 강남구" 검색 시 -> ^서울 강남구.* (서울 강남구 매칭)
    if (!"전체".equals(region) && StringUtils.hasText(region)) {
      criteriaList.add(Criteria.where("region").regex("^" + region));
    }

    // 3. 검색어 필터링 (OR 조건)
    if (StringUtils.hasText(search)) {
      String regex = ".*" + search.toLowerCase() + ".*";
      criteriaList.add(new Criteria().orOperator(
          Criteria.where("name").regex(regex, "i"),
          Criteria.where("description").regex(regex, "i"),
          Criteria.where("services").regex(regex, "i")
      ));
    }

    // 4. 활성화 상태인 파트너만 조회
    criteriaList.add(Criteria.where("isActive").is(true));

    // 모든 Criteria를 AND 조건으로 묶음
    if (!criteriaList.isEmpty()) {
      query.addCriteria(new Criteria().andOperator(criteriaList.toArray(new Criteria[0])));
    }

    return mongoTemplate.find(query, Partner.class);
  }

  // 💡 [추가] 필터링 조건에 맞는 전체 파트너 수 조회 메서드 구현
  @Override
  public long countPartnersByCriteria(
      String category,
      String region,
      String search) {

    final Query query = new Query();
    final List<Criteria> criteriaList = new ArrayList<>();

    // 1. 카테고리 필터링 (목록 조회와 동일한 로직)
    if (!"전체".equals(category) && StringUtils.hasText(category)) {
      criteriaList.add(Criteria.where("category").is(category));
    }

    // 2. 지역 필터링 (목록 조회와 동일한 로직)
    // 2. 지역 필터링 (regex 사용 - 계층적 검색 지원)
    if (!"전체".equals(region) && StringUtils.hasText(region)) {
      criteriaList.add(Criteria.where("region").regex("^" + region));
    }

    // 3. 검색어 필터링 (OR 조건 - 목록 조회와 동일한 로직)
    if (StringUtils.hasText(search)) {
      String regex = ".*" + search.toLowerCase() + ".*";
      criteriaList.add(new Criteria().orOperator(
          Criteria.where("name").regex(regex, "i"),
          Criteria.where("description").regex(regex, "i"),
          Criteria.where("services").regex(regex, "i")
      ));
    }

    // 4. 활성화 상태인 파트너만 조회 (목록 조회와 동일한 로직)
    criteriaList.add(Criteria.where("isActive").is(true));

    // 모든 Criteria를 AND 조건으로 묶음
    if (!criteriaList.isEmpty()) {
      query.addCriteria(new Criteria().andOperator(criteriaList.toArray(new Criteria[0])));
    }

    // 쿼리 실행: MongoTemplate의 count() 메서드를 사용하여 개수만 조회
    return mongoTemplate.count(query, Partner.class);
  }
}