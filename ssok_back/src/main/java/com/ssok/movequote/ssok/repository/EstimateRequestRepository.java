package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.EstimateRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface EstimateRequestRepository extends MongoRepository<EstimateRequest, String> {

  /**
   * 특정 사용자가 생성한 모든 견적 요청 목록을 최신 순으로 조회합니다.
   */
  List<EstimateRequest> findAllByUserIdOrderByRequestedAtDesc(String userId);

  /**
   * 특정 상태를 가진 모든 견적 요청 목록을 최신 순으로 조회합니다. (파트너 목록 조회용)
   */
  List<EstimateRequest> findAllByStatusOrderByRequestedAtDesc(EstimateRequest.Status status);

  // =======================================================
  // 추가된 count 메서드 (사용자 대시보드 및 통계용)
  // =======================================================

  /**
   * 💡 특정 사용자가 생성한 총 견적 요청의 개수를 조회합니다.
   */
  long countByUserId(String userId);

  /**
   * 💡 특정 사용자가 생성한 견적 요청 중 특정 상태를 가진 요청의 개수를 조회합니다.
   */
  long countByUserIdAndStatus(String userId, EstimateRequest.Status status);

  /**
   * 특정 상태를 가진 견적 요청의 개수를 조회합니다. (기존 메서드 유지)
   */
  long countAllByStatus(EstimateRequest.Status status);
}