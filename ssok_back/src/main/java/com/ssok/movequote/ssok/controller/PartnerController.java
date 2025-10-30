package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.dto.PartnerResponse;
import com.ssok.movequote.ssok.service.VendorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 일반 사용자(공개)가 파트너(Vendor) 목록을 검색하고 조회하는 API를 처리합니다.
 * 이 엔드포인트는 인증이 필요 없습니다. (JWT 없이 접근 가능)
 */
@RestController
@RequestMapping("/api/v1/partners")
@RequiredArgsConstructor
public class PartnerController {

  private final VendorService vendorService;

  // 프론트엔드 page.tsx에서 ITEMS_PER_PAGE가 8로 정의되어 있으므로, size의 기본값은 8로 설정합니다.
  private static final int DEFAULT_PAGE_SIZE = 8;

  /**
   * GET /api/v1/partners : 전체 파트너 목록을 조회하고 필터링/정렬/페이지네이션을 적용합니다.
   * * @param category 카테고리 필터 (예: 포장이사)
   * @param region 지역 필터 (예: 서울)
   * @param search 검색어
   * @param sortKey 정렬 기준 (예: rating, reviewCount)
   * @param page 현재 페이지 번호 (0부터 시작)
   * @return 조건에 맞는 PartnerResponse DTO 리스트
   */
  @GetMapping
  public ResponseEntity<List<PartnerResponse>> getPartners(
      // FilterAndSortControls.tsx에 대응하는 파라미터
      @RequestParam(required = false, defaultValue = "전체") String category,
      @RequestParam(required = false, defaultValue = "전체") String region,
      @RequestParam(required = false) String search,
      @RequestParam(required = false, defaultValue = "rating") String sortKey,

      // Pagination.tsx에 대응하는 파라미터
      @RequestParam(required = false, defaultValue = "0") int page,
      @RequestParam(required = false, defaultValue = "" + DEFAULT_PAGE_SIZE) int size) {

    // Service Layer의 메서드를 호출하여 동적 쿼리 결과를 받습니다.
    List<PartnerResponse> partners = vendorService.getFilteredAndSortedPartners(
        category, region, search, sortKey, page, size);

    return ResponseEntity.ok(partners);
  }

  /**
   * GET /api/v1/partners/count : 필터링 조건에 맞는 전체 파트너 수를 조회합니다.
   * (Pagination 컴포넌트의 totalItems 계산에 사용됨)
   * * @param category 카테고리 필터
   * @param region 지역 필터
   * @param search 검색어
   * @return 조건에 맞는 파트너의 총 개수 (long)
   */
  @GetMapping("/count")
  public ResponseEntity<Long> getPartnerCount(
      @RequestParam(required = false, defaultValue = "전체") String category,
      @RequestParam(required = false, defaultValue = "전체") String region,
      @RequestParam(required = false) String search) {

    long totalCount = vendorService.getTotalPartnerCount(category, region, search);

    return ResponseEntity.ok(totalCount);
  }
}