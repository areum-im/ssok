package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.FloorPlanResponse;
import com.ssok.movequote.ssok.dto.FloorPlanSaveRequest;
import com.ssok.movequote.ssok.service.FloorPlanService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/floor-plans")
@RequiredArgsConstructor
@Slf4j
public class FloorPlanController {

    private final FloorPlanService floorPlanService;

    /**
     * 도면 저장
     * POST /api/v1/floor-plans
     */
    @PostMapping
    public ResponseEntity<FloorPlanResponse> saveFloorPlan(
            @RequestBody FloorPlanSaveRequest request,
            @AuthenticationPrincipal User user) {
        log.info("도면 저장 요청: userId={}, buildingName={}",
                user != null ? user.getId() : "anonymous",
                request.getBuildingName());

        String userId = user != null ? user.getId() : null;
        FloorPlanResponse response = floorPlanService.saveFloorPlan(request, userId);

        return ResponseEntity.ok(response);
    }

    /**
     * 건물명으로 도면 검색
     * GET /api/v1/floor-plans/search?buildingName=그린빌
     */
    @GetMapping("/search")
    public ResponseEntity<List<FloorPlanResponse>> searchFloorPlans(
            @RequestParam(required = false) String buildingName,
            @RequestParam(required = false) String address) {
        log.info("도면 검색 요청: buildingName={}, address={}", buildingName, address);

        List<FloorPlanResponse> floorPlans;

        if (buildingName != null && !buildingName.isEmpty()) {
            floorPlans = floorPlanService.searchByBuildingName(buildingName);
        } else if (address != null && !address.isEmpty()) {
            floorPlans = floorPlanService.searchByAddress(address);
        } else {
            return ResponseEntity.badRequest().build();
        }

        return ResponseEntity.ok(floorPlans);
    }

    /**
     * 좌표 기반 근처 도면 검색
     * GET
     * /api/v1/floor-plans/nearby?latitude=37.5665&longitude=126.9780&radiusMeters=500
     */
    @GetMapping("/nearby")
    public ResponseEntity<List<FloorPlanResponse>> getNearbyFloorPlans(
            @RequestParam double latitude,
            @RequestParam double longitude,
            @RequestParam(defaultValue = "500") double radiusMeters) {
        log.info("근처 도면 검색: lat={}, lon={}, radius={}m", latitude, longitude, radiusMeters);

        List<FloorPlanResponse> floorPlans = floorPlanService.searchNearby(latitude, longitude, radiusMeters);

        return ResponseEntity.ok(floorPlans);
    }

    /**
     * 인기 도면 조회
     * GET /api/v1/floor-plans/popular
     */
    @GetMapping("/popular")
    public ResponseEntity<List<FloorPlanResponse>> getPopularFloorPlans() {
        log.info("인기 도면 조회");

        List<FloorPlanResponse> floorPlans = floorPlanService.getPopularFloorPlans();

        return ResponseEntity.ok(floorPlans);
    }

    /**
     * 도면 ID로 조회
     * GET /api/v1/floor-plans/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<FloorPlanResponse> getFloorPlanById(@PathVariable String id) {
        log.info("도면 조회: id={}", id);

        return floorPlanService.getFloorPlanById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * 도면 검증 (관리자용)
     * PUT /api/v1/floor-plans/{id}/verify
     */
    @PutMapping("/{id}/verify")
    public ResponseEntity<Void> verifyFloorPlan(@PathVariable String id) {
        log.info("도면 검증 요청: id={}", id);

        floorPlanService.verifyFloorPlan(id);

        return ResponseEntity.ok().build();
    }
}
