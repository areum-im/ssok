package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.FloorPlan;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FloorPlanRepository extends MongoRepository<FloorPlan, String> {

    /**
     * 건물명으로 도면 검색 (활성화된 것만, 사용 횟수 내림차순)
     */
    List<FloorPlan> findByBuildingNameContainingAndIsActiveTrueOrderByUsageCountDesc(String buildingName);

    /**
     * 도로명 주소로 도면 검색
     */
    List<FloorPlan> findByRoadAddressContainingAndIsActiveTrueOrderByUsageCountDesc(String roadAddress);

    /**
     * 건물명 + 주소로 정확한 매칭 검색 (중복 방지용)
     */
    Optional<FloorPlan> findByBuildingNameAndRoadAddressAndIsActiveTrue(String buildingName, String roadAddress);

    /**
     * 좌표 기반 근처 도면 검색 (MongoDB GeoSpatial Query)
     * @param longitude 경도
     * @param latitude 위도
     * @param maxDistanceMeters 최대 거리 (미터)
     */
    @Query("{ 'location': { $near: { $geometry: { type: 'Point', coordinates: [?0, ?1] }, $maxDistance: ?2 } }, 'isActive': true }")
    List<FloorPlan> findNearbyFloorPlans(double longitude, double latitude, double maxDistanceMeters);

    /**
     * 검증된 도면만 조회
     */
    List<FloorPlan> findByIsVerifiedTrueAndIsActiveTrueOrderByUsageCountDesc();

    /**
     * 특정 사용자가 생성한 도면 조회
     */
    List<FloorPlan> findByUserIdAndIsActiveTrueOrderByCreatedAtDesc(String userId);

    /**
     * 인기 도면 조회 (사용 횟수 기준 상위 10개)
     */
    List<FloorPlan> findTop10ByIsActiveTrueOrderByUsageCountDesc();

    /**
     * 특정 견적 요청과 연관된 도면 조회
     */
    Optional<FloorPlan> findByEstimateRequestIdAndIsActiveTrue(String estimateRequestId);
}
