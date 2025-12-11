package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.FloorPlan;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 도면 응답 DTO
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FloorPlanResponse {

    private String id;
    private String buildingName;
    private String roadAddress;
    private String jibunAddress;
    private String floorPlanImageUrl;
    private FloorPlan.FloorStructure structure; // 간소화된 구조 정보
    private String layoutId;

    // 메타데이터
    private Integer floor;
    private Double area;
    private String buildingType;
    private String roomType;

    // 좌표
    private Double latitude;
    private Double longitude;

    // 통계
    private Integer usageCount;
    private Boolean isVerified;

    // 감사 정보
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
