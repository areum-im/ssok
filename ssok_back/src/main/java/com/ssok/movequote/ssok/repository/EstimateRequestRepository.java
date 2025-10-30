package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.EstimateRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface EstimateRequestRepository extends MongoRepository<EstimateRequest, String> {

  // =======================================================
  // 1. 사용자 (User) 관점 쿼리 (요청 생성자 기준)
  // =======================================================

  /**
   * 특정 사용자가 생성한 모든 견적 요청 목록을 최신 순으로 조회합니다.
   */
  List<EstimateRequest> findAllByUserIdOrderByRequestedAtDesc(String userId);

  /**
   * 💡 특정 사용자가 생성한 총 견적 요청의 개수를 조회합니다.
   */
  long countByUserId(String userId);

  /**
   * 💡 특정 사용자가 생성한 견적 요청 중 특정 상태를 가진 요청의 개수를 조회합니다.
   */
  long countByUserIdAndStatus(String userId, EstimateRequest.Status status);


  // =======================================================
  // 2. 파트너 (Vendor) 관점 쿼리 (견적 참여자/조회자 기준)
  // =======================================================

  /**
   * 특정 상태를 가진 모든 견적 요청 목록을 최신 순으로 조회합니다. (파트너에게 전체 공개되는 목록용)
   */
  List<EstimateRequest> findAllByStatusOrderByRequestedAtDesc(EstimateRequest.Status status);

  /**
   * 특정 상태를 가진 견적 요청의 총 개수를 조회합니다. (전체 통계용)
   */
  long countAllByStatus(EstimateRequest.Status status);

  /**
   * 💡 [파트너 대시보드용] 특정 파트너(vendorId)에게 배정된 견적 요청의 총 개수를 조회합니다.
   * (EstimateRequest 도메인에 'vendorId' 또는 'assignedVendorIds' 필드가 있다는 가정 하에 동작합니다.)
   */

  /**
   * 💡 [파트너 대시보드용] 특정 파트너에게 배정된 견적 요청 중, 특정 상태를 가진 요청의 개수를 조회합니다.
   * (예: 응답 가능한 'REQUESTED' 상태의 요청 건수 집계)
   */
  long countByFinalVendorIdAndStatus(String finalVendorId, EstimateRequest.Status status);

}