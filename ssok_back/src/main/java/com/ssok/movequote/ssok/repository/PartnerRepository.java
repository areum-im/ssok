package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.Partner;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.domain.Pageable;
import java.util.List;

@Repository
public interface PartnerRepository extends MongoRepository<Partner, String> {
    // 파트너 리스트용 리포지토리
    /**
     * 카테고리와 지역 필터링을 위한 기본 조회 메서드 정의.
     * (실제 복잡한 검색 및 정렬은 Querydsl이나 동적 쿼리 구현이 필요하지만,
     * 여기서는 간단한 필터링 예시를 제공합니다.)
     */
    List<Partner> findByCategoryAndRegion(String category, String region);

    // 향후 구현: 파트너 검색 페이지에 맞춘 동적 필터링 및 정렬 기능을 위한 메서드가 필요합니다.
    // 예: List<Partner> findByCriteria(Criteria criteria, Sort sort, Pageable
    // pageable);
    List<Partner> findPartnersByCriteria(
            String category,
            String region,
            String search,
            Pageable pageable);

    /**
     * [사용자 정의 쿼리] 동적 필터링 및 검색 조건에 맞는 전체 파트너 수를 조회합니다.
     * (Pagination.tsx의 totalItems 계산에 사용됨)
     */
    long countPartnersByCriteria(
            String category,
            String region,
            String search);

    /**
     * [NEW] 특정 지역으로 시작하는 서비스 지역을 가진 활성 파트너 조회
     * 예: "서울"로 검색 시 → "서울", "서울 강남구" 등 매칭
     * 
     * @param regionPrefix 지역 접두사 (예: "서울", "경기")
     * @return 해당 지역을 서비스하는 파트너 목록
     */
    List<Partner> findByRegionStartingWithAndIsActiveTrue(String regionPrefix);
}