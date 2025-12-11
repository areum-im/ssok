package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.FloorPlan;
import com.ssok.movequote.ssok.dto.FloorPlanResponse;
import com.ssok.movequote.ssok.dto.FloorPlanSaveRequest;
import com.ssok.movequote.ssok.repository.FloorPlanRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class FloorPlanService {

    private final FloorPlanRepository floorPlanRepository;

    /**
     * 도면 저장 (중복 체크 포함)
     */
    @Transactional
    public FloorPlanResponse saveFloorPlan(FloorPlanSaveRequest request, String userId) {
        log.info("도면 저장 요청: buildingName={}, roadAddress={}", request.getBuildingName(), request.getRoadAddress());

        // 중복 체크: 같은 건물명 + 주소가 이미 있는지 확인
        Optional<FloorPlan> existing = floorPlanRepository.findByBuildingNameAndRoadAddressAndIsActiveTrue(
                request.getBuildingName(),
                request.getRoadAddress());

        FloorPlan floorPlan;

        if (existing.isPresent()) {
            // 이미 존재하면 사용 횟수만 증가
            floorPlan = existing.get();
            floorPlan.incrementUsageCount();
            log.info("기존 도면 발견, 사용 횟수 증가: id={}, usageCount={}", floorPlan.getId(), floorPlan.getUsageCount());
        } else {
            // 새로운 도면 생성
            floorPlan = FloorPlan.builder()
                    .buildingName(request.getBuildingName())
                    .roadAddress(request.getRoadAddress())
                    .jibunAddress(request.getJibunAddress())
                    .floorPlanImageUrl(request.getFloorPlanImageUrl())
                    .structure(request.getStructure()) // 간소화된 구조 정보
                    .layoutId(request.getLayoutId())
                    .floor(request.getFloor())
                    .area(request.getArea())
                    .buildingType(request.getBuildingType())
                    .roomType(request.getRoomType())
                    .location(FloorPlan.Location.of(request.getLatitude(), request.getLongitude()))
                    .userId(userId)
                    .estimateRequestId(request.getEstimateRequestId())
                    .usageCount(1)
                    .isVerified(false)
                    .isActive(true)
                    .build();

            log.info("새 도면 생성: buildingName={}", request.getBuildingName());
        }

        FloorPlan saved = floorPlanRepository.save(floorPlan);
        return toResponse(saved);
    }

    /**
     * 건물명으로 도면 검색
     */
    public List<FloorPlanResponse> searchByBuildingName(String buildingName) {
        log.info("건물명으로 도면 검색: buildingName={}", buildingName);
        List<FloorPlan> floorPlans = floorPlanRepository
                .findByBuildingNameContainingAndIsActiveTrueOrderByUsageCountDesc(buildingName);
        return floorPlans.stream().map(this::toResponse).collect(Collectors.toList());
    }

    /**
     * 주소로 도면 검색
     */
    public List<FloorPlanResponse> searchByAddress(String address) {
        log.info("주소로 도면 검색: address={}", address);
        List<FloorPlan> floorPlans = floorPlanRepository
                .findByRoadAddressContainingAndIsActiveTrueOrderByUsageCountDesc(address);
        return floorPlans.stream().map(this::toResponse).collect(Collectors.toList());
    }

    /**
     * 좌표 기반 근처 도면 검색
     */
    public List<FloorPlanResponse> searchNearby(double latitude, double longitude, double radiusMeters) {
        log.info("🔍 좌표 기반 도면 검색 시작: lat={}, lon={}, radius={}m", latitude, longitude, radiusMeters);

        List<FloorPlan> floorPlans = floorPlanRepository.findNearbyFloorPlans(longitude, latitude, radiusMeters);

        log.info("📊 검색 결과: {}개 도면 발견", floorPlans.size());

        if (!floorPlans.isEmpty()) {
            floorPlans.forEach(fp -> {
                log.info("  - 도면: {} ({}), 사용횟수: {}, 좌표: ({}, {})",
                        fp.getBuildingName(),
                        fp.getRoadAddress(),
                        fp.getUsageCount(),
                        fp.getLocation() != null ? fp.getLocation().getLatitude() : "null",
                        fp.getLocation() != null ? fp.getLocation().getLongitude() : "null");
            });
        } else {
            log.warn("⚠️ 반경 {}m 내에 도면이 없습니다. DB에 저장된 도면을 확인하세요.", radiusMeters);
        }

        // 사용 횟수 증가 (조회된 도면들)
        floorPlans.forEach(fp -> {
            fp.incrementUsageCount();
            floorPlanRepository.save(fp);
        });

        return floorPlans.stream().map(this::toResponse).collect(Collectors.toList());
    }

    /**
     * 인기 도면 조회
     */
    public List<FloorPlanResponse> getPopularFloorPlans() {
        log.info("인기 도면 조회");
        List<FloorPlan> floorPlans = floorPlanRepository.findTop10ByIsActiveTrueOrderByUsageCountDesc();
        return floorPlans.stream().map(this::toResponse).collect(Collectors.toList());
    }

    /**
     * 도면 ID로 조회
     */
    public Optional<FloorPlanResponse> getFloorPlanById(String id) {
        log.info("도면 ID로 조회: id={}", id);
        return floorPlanRepository.findById(id).map(this::toResponse);
    }

    /**
     * 도면 검증 (관리자용)
     */
    @Transactional
    public void verifyFloorPlan(String id) {
        log.info("도면 검증: id={}", id);
        FloorPlan floorPlan = floorPlanRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("도면을 찾을 수 없습니다: " + id));
        floorPlan.verify();
        floorPlanRepository.save(floorPlan);
    }

    /**
     * Entity -> DTO 변환
     */
    private FloorPlanResponse toResponse(FloorPlan floorPlan) {
        return FloorPlanResponse.builder()
                .id(floorPlan.getId())
                .buildingName(floorPlan.getBuildingName())
                .roadAddress(floorPlan.getRoadAddress())
                .jibunAddress(floorPlan.getJibunAddress())
                .floorPlanImageUrl(floorPlan.getFloorPlanImageUrl())
                .structure(floorPlan.getStructure()) // 간소화된 구조 정보
                .layoutId(floorPlan.getLayoutId())
                .floor(floorPlan.getFloor())
                .area(floorPlan.getArea())
                .buildingType(floorPlan.getBuildingType())
                .roomType(floorPlan.getRoomType())
                .latitude(floorPlan.getLocation() != null ? floorPlan.getLocation().getLatitude() : null)
                .longitude(floorPlan.getLocation() != null ? floorPlan.getLocation().getLongitude() : null)
                .usageCount(floorPlan.getUsageCount())
                .isVerified(floorPlan.getIsVerified())
                .createdAt(floorPlan.getCreatedAt())
                .updatedAt(floorPlan.getUpdatedAt())
                .build();
    }
}
