package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.Partner;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface PartnerRepositoryCustom {
  List<Partner> findPartnersByCriteria(
      String category,
      String region,
      String search,
      Pageable pageable);

  // 💡 [추가] 필터링 조건에 맞는 전체 파트너 수 조회 메서드 구현
  long countPartnersByCriteria(
      String category,
      String region,
      String search);
}