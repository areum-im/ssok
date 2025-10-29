package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.Quote;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface QuoteRepository extends MongoRepository<Quote, String> {
  // 💡 [추가] 특정 파트너(Vendor)가 제출한 모든 견적 목록을 최신 순으로 조회합니다. (마이페이지 - 내 견적 기록)
  List<Quote> findAllByVendorIdOrderByQuotedAtDesc(String vendorId);
  /**
   * 특정 견적 요청(EstimateRequest)에 대해 특정 파트너(Vendor)가 이미 견적을 제출했는지 확인합니다.
   */
  Optional<Quote> findByEstimateRequestIdAndVendorId(String estimateRequestId, String vendorId);

  /**
   * 특정 견적 요청에 제출된 모든 견적 목록을 조회합니다. (고객용 기능에서 사용 예정)
   */
  List<Quote> findAllByEstimateRequestId(String estimateRequestId);

  /**
   * 특정 견적 요청에 제출된 견적의 개수를 조회합니다.
   */
  long countAllByEstimateRequestId(String estimateRequestId);

  /**
   * 특정 파트너가 제출한 전체 견적의 개수를 조회합니다.
   */
  long countAllByVendorId(String vendorId);
}
