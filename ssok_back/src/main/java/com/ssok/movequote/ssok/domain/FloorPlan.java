package com.ssok.movequote.ssok.domain;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexed;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 도면 데이터 Document (MongoDB)
 * 사용자가 입력한 주소와 도면 정보를 저장하여 크라우드소싱 방식으로 도면 DB 구축
 */
@Document(collection = "floor_plans")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@CompoundIndex(name = "building_address_idx", def = "{'buildingName': 1, 'roadAddress': 1}")
public class FloorPlan {

    @Id
    private String id; // MongoDB ObjectId

    // 건물 정보
    @Indexed
    private String buildingName; // 건물명

    @Indexed
    private String roadAddress; // 도로명 주소

    private String jibunAddress; // 지번 주소

    // 도면 데이터 (간소화)
    private String floorPlanImageUrl; // 도면 이미지 URL (S3 등) - 시각적 참고용

    private String layoutId; // Layout 컬렉션의 ID (원본 참조용, 선택)

    // ✅ 구조 정보만 저장 (가구, 소품 제외)
    private FloorStructure structure; // 간소화된 구조 정보

    // 메타데이터
    private Integer floor; // 층수

    private Double area; // 평수

    private String buildingType; // 건물 타입 (아파트, 빌라, 오피스텔 등)

    private String roomType; // 방 구조 (원룸, 투룸, 쓰리룸 등)

    // 좌표 정보 (지리 공간 인덱스)
    @GeoSpatialIndexed
    private Location location; // 위도, 경도를 포함하는 내장 객체

    // 통계 및 검증
    @Indexed
    @Builder.Default
    private Integer usageCount = 0; // 사용 횟수 (인기도 측정)

    @Builder.Default
    private Boolean isVerified = false; // 관리자 검증 여부

    @Indexed
    @Builder.Default
    private Boolean isActive = true; // 활성화 여부

    // 출처 정보
    private String userId; // 도면을 생성한 사용자 ID

    private String estimateRequestId; // 연관된 견적 요청 ID (선택)

    // 감사 정보
    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    // 내장 클래스: 간소화된 구조 정보
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FloorStructure {
        private List<Room> rooms; // 방 목록
        private Double totalArea; // 총 면적 (m²)
        private Integer roomCount; // 방 개수
        private Integer bathroomCount; // 욕실 개수
    }


                       
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Room {
        private String type; // living_room, bedroom, kitchen, bathroom, etc.
        private Double width; // 너비 (m)
        private Double height; // 높이 (m)
        private Double area; // 면적 (m²)
        private Integer doorCount; // 문 개수
        private Integer windowCount; // 창문 개수
    }

    // 내장 클래스: 위치 정보
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Location {
        @Builder.Default
        private String type = "Point"; // GeoJSON 타입
        private double[] coordinates; // [경도, 위도] 순서 (GeoJSON 표준)

        public static Location of(double latitude, double longitude) {
            return Location.builder()
                    .type("Point")   
                    .coordinates(new double[]{longitude, latitude}) // [경도, 위도]
                    .build();
        }

        public double getLatitude() {
            return coordinates[1];
        }

        public double getLongitude() {
            return coordinates[0];
        }
    }

    // 비즈니스 메서드
    public void incrementUsageCount() {
        this.usageCount++;
    }

    public void verify() {
        this.isVerified = true;
    }

    public void deactivate() {
        this.isActive = false;
    }
}
