package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.Review;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ReviewRepository extends MongoRepository<Review, String>, ReviewRepositoryCustom {

  /**
   * 특정 파트너에게 작성된 모든 후기를 최신 순으로 조회합니다. (고객 후기 섹션)
   */
  List<Review> findAllByVendorIdOrderByCreatedAtDesc(String vendorId);

  // --------------------------------------------------------------------------
  // ✅ [추가] 모든 리뷰를 최신순으로 조회
  // --------------------------------------------------------------------------

  /**
   * 모든 리뷰를 최신순으로 조회합니다.
   */
  List<Review> findAllByOrderByCreatedAtDesc();

  // --------------------------------------------------------------------------
  // ✅ [추가] 특정 사용자가 작성한 리뷰를 최신순으로 조회
  // --------------------------------------------------------------------------

  /**
   * 특정 사용자가 작성한 모든 리뷰를 최신순으로 조회합니다.
   */
  List<Review> findAllByUserIdOrderByCreatedAtDesc(String userId);

  /**
   * 특정 견적 요청에 대한 리뷰가 존재하는지 확인합니다.
   */
  boolean existsByEstimateRequestId(String estimateRequestId);
}