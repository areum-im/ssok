package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.Portfolio;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PortfolioRepository extends MongoRepository<Portfolio, String> {

  /**
   * 특정 파트너(vendorId)가 등록한 모든 포트폴리오의 개수를 조회합니다.
   */
  long countAllByVendorId(String vendorId);

  /**
   * 특정 파트너가 등록한 모든 포트폴리오를 최신순으로 조회합니다.
   * (VendorService의 getDashboardSummary 및 getMyPortfolios 메서드에서 사용을 가정)
   */
  List<Portfolio> findAllByVendorIdOrderByCreatedAtDesc(String vendorId);

  List<Portfolio> findAllByVendorId(String vendorId, Pageable pageable);
}