package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.EstimateRequest;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;

public interface EstimateRequestRepository extends
    MongoRepository<EstimateRequest, String> {

  List<EstimateRequest> findAllByUserIdOrderByRequestedAtDesc(String userId);

  List<EstimateRequest> findAllByUserIdAndRequestMethod(String userId, EstimateRequest.RequestMethod requestMethod);

  List<EstimateRequest> findTop3ByOrderByRequestedAtDesc();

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

  // =======================================================
  // 💡 [추가] 파트너가 응답 가능한 견적 요청 목록 조회 (AUCTION + DIRECT 필터링)
  // =======================================================

  /**
   * 💡 현재 파트너(vendorId)가 응답할 수 있는 견적 요청 목록을 조회합니다. (포트폴리오 요청 제외)
   * 조건:
   * 1. 요청 상태(status)가 REQUESTED 또는 IN_PROGRESS 상태이며,
   * 2. 요청 방식(requestMethod)이 AUCTION 방식 이거나,
   * 3. 요청 방식(requestMethod)이 DIRECT 방식이며, targetedVendorIds에 해당 파트너 ID가 포함된 경우.
   *
   * @param vendorId 현재 파트너 ID
   * @return 조건에 맞는 견적 요청 목록 (최신순)
   */
  // =======================================================
  // 💡 [수정] 파트너가 응답 가능한 견적 요청 목록 조회 (REQUESTED + IN_PROGRESS 포함)
  // =======================================================
  @Query("{ 'status': { '$in': ['REQUESTED', 'IN_PROGRESS'] }, '$or': [ { 'requestMethod': 'AUCTION' }, { 'requestMethod': 'DIRECT', 'designatedVendorIds': ?0 } ] }")
  List<EstimateRequest> findAvailableRequestsForVendor(String vendorId);

  /**
   * [NEW] 파트너의 서비스 지역에 맞는 견적 요청만 조회
   * 조건:
   * 1. 상태가 REQUESTED 또는 IN_PROGRESS
   * 2. AUCTION 방식이거나 DIRECT 방식(지정된 파트너)
   * 3. 출발지 또는 도착지가 파트너의 서비스 지역으로 시작
   * 
   * @param vendorId     파트너 ID
   * @param regionPrefix 파트너의 서비스 지역 (예: "서울", "경기")
   * @return 조건에 맞는 견적 요청 목록
   */
  @Query("{ " +
      "'status': { '$in': ['REQUESTED', 'IN_PROGRESS'] }, " +
      "'$or': [ " +
      "  { 'requestMethod': 'AUCTION', '$or': [ " +
      "    { 'fromAddress': { '$regex': ?1 } }, " +
      "    { 'toAddress': { '$regex': ?1 } } " +
      "  ] }, " +
      "  { 'requestMethod': 'DIRECT', 'designatedVendorIds': ?0 } " +
      "] " +
      "}")
  List<EstimateRequest> findAvailableRequestsForVendorByRegion(String vendorId, String regionPrefix);
}