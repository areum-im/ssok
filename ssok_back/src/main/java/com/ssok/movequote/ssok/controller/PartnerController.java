package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.dto.PartnerDetailResponse;
import com.ssok.movequote.ssok.dto.PartnerPageResponse;
import com.ssok.movequote.ssok.dto.PartnerResponse;
import com.ssok.movequote.ssok.service.VendorService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/partners")
@RequiredArgsConstructor
public class PartnerController {

  private final VendorService vendorService;
  private static final Logger log = LoggerFactory.getLogger(PartnerController.class);

  // --------------------------------------------------------------------------
  // 1. 파트너 목록 조회 (페이지네이션)
  // --------------------------------------------------------------------------

  /**
   * GET /api/v1/partners : 필터링, 검색, 정렬된 파트너 목록을 조회합니다.
   */
  @GetMapping
  public ResponseEntity<PartnerPageResponse> getPartners(
      @RequestParam(defaultValue = "전체") String category,
      @RequestParam(defaultValue = "전체") String region,
      @RequestParam(defaultValue = "") String search,
      @RequestParam(defaultValue = "rating") String sortKey,
      @RequestParam(defaultValue = "desc") String sortDirection, // 정렬 방향 추가
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "8") int size) {

    log.info(">> getPartners: category={}, region={}, search={}, sortKey={}, sortDirection={}, page={}, size={}",
        category, region, search, sortKey, sortDirection, page, size);

    PartnerPageResponse partners = vendorService.getFilteredAndSortedPartners(
        category, region, search, sortKey, sortDirection, page, size);

    return ResponseEntity.ok(partners);
  }

  // --------------------------------------------------------------------------
  // 2. 💡 파트너 전체 목록 조회 (리뷰 작성용 - 페이지네이션 없음) ✅ 추가
  // --------------------------------------------------------------------------

  /**
   * GET /api/v1/partners/all : 모든 활성 파트너 목록을 조회합니다.
   * (리뷰 작성 시 업체 선택 드롭다운용)
   */
  @GetMapping("/all")
  public ResponseEntity<List<PartnerResponse>> getAllPartners() {
    List<PartnerResponse> partners = vendorService.getAllPartners();
    return ResponseEntity.ok(partners);
  }

  // --------------------------------------------------------------------------
  // 3. 파트너 상세 정보 조회
  // --------------------------------------------------------------------------

  /**
   * GET /api/v1/partners/{vendorId} : 특정 파트너의 상세 정보를 조회합니다.
   *
   * @param vendorId 조회할 파트너의 고유 ID
   * @return 200 OK와 PartnerDetailResponse DTO
   */
  @GetMapping("/{vendorId}")
  public ResponseEntity<PartnerDetailResponse> getPartnerDetail(
      @PathVariable String vendorId) {

    PartnerDetailResponse detail = vendorService.getPartnerDetail(vendorId);

    return ResponseEntity.ok(detail);
  }
}