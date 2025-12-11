package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.FloorPlan;
import lombok.*;

/**
 * 도면 저장 요청 DTO
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FloorPlanSaveRequest {

    private String buildingName; // 건물명
    private String roadAddress; // 도로명 주소
    private String jibunAddress; // 지번 주소
    private String floorPlanImageUrl; // 도면 이미지 URL
    private FloorPlan.FloorStructure structure; // 간소화된 구조 정보
    private String layoutId; // Layout ID (기존 Layout과 연결)

    // 메타데이터
    private Integer floor; // 층수
    private Double area; // 평수
    private String buildingType; // 건물 타입 (아파트, 빌라, 오피스텔 등)
    private String roomType; // 방 구조 (원룸, 투룸, 쓰리룸 등)

    // 좌표
    private Double latitude; // 위도
    private Double longitude; // 경도

    // 출처
    private String estimateRequestId; // 연관된 견적 요청 ID (선택)
}
