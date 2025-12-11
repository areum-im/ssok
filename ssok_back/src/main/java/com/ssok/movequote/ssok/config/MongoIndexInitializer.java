package com.ssok.movequote.ssok.config;

import com.mongodb.client.MongoCollection;
import com.mongodb.client.model.IndexOptions;
import com.mongodb.client.model.Indexes;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.Document;
import org.springframework.boot.CommandLineRunner;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Component;

/**
 * MongoDB 인덱스 초기화
 * 애플리케이션 시작 시 필요한 인덱스를 자동으로 생성합니다.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class MongoIndexInitializer implements CommandLineRunner {

    private final MongoTemplate mongoTemplate;

    @Override
    public void run(String... args) {
        try {
            createFloorPlanIndexes();
            log.info("✅ MongoDB 인덱스 초기화 완료");
        } catch (Exception e) {
            log.error("❌ MongoDB 인덱스 초기화 실패: {}", e.getMessage());
        }
    }

    /**
     * FloorPlan 컬렉션의 GeoSpatial 인덱스 생성
     */
    private void createFloorPlanIndexes() {
        MongoCollection<Document> collection = mongoTemplate.getCollection("floor_plans");

        // 1. GeoSpatial 인덱스 생성 (location 필드)
        try {
            collection.createIndex(
                    Indexes.geo2dsphere("location"),
                    new IndexOptions().name("location_2dsphere"));
            log.info("✅ FloorPlan GeoSpatial 인덱스 생성 완료");
        } catch (Exception e) {
            log.warn("GeoSpatial 인덱스 이미 존재하거나 생성 실패: {}", e.getMessage());
        }

        // 2. 복합 인덱스 생성 (buildingName + roadAddress)
        try {
            collection.createIndex(
                    Indexes.compoundIndex(
                            Indexes.ascending("buildingName"),
                            Indexes.ascending("roadAddress")),
                    new IndexOptions().name("building_address_idx"));
            log.info("✅ FloorPlan 복합 인덱스 생성 완료");
        } catch (Exception e) {
            log.warn("복합 인덱스 이미 존재하거나 생성 실패: {}", e.getMessage());
        }

        // 3. usageCount 인덱스 생성 (인기 도면 조회용)
        try {
            collection.createIndex(
                    Indexes.descending("usageCount"),
                    new IndexOptions().name("usage_count_idx"));
            log.info("✅ FloorPlan usageCount 인덱스 생성 완료");
        } catch (Exception e) {
            log.warn("usageCount 인덱스 이미 존재하거나 생성 실패: {}", e.getMessage());
        }
    }
}
