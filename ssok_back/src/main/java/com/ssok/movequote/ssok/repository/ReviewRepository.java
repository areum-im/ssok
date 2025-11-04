package com.ssok.movequote.ssok.repository;

// com.ssok.movequote.ssok.repository.ReviewRepository.java

import com.ssok.movequote.ssok.domain.Review;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Map;

public interface ReviewRepository extends MongoRepository<Review, String>,ReviewRepositoryCustom {

  /**
   * 특정 파트너에게 작성된 모든 후기를 최신 순으로 조회합니다. (고객 후기 섹션)
   */
  List<Review> findAllByVendorIdOrderByCreatedAtDesc(String vendorId);
  /**
   * 특정 파트너의 평균 평점을 계산합니다.
   * (MongoDB Aggregation을 사용하거나, 서비스 레이어에서 List를 받아 계산)
   */
  }
