package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.dto.PartnerDetailResponse;
import com.ssok.movequote.ssok.dto.PartnerPageResponse; // Import added
import com.ssok.movequote.ssok.dto.PartnerResponse;
import com.ssok.movequote.ssok.service.VendorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Pageable; // 필요한 경우 사용

import java.util.List;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/v1/partners")
@RequiredArgsConstructor
public class PartnerController {

  private final VendorService vendorService;

  // --------------------------------------------------------------------------
  // 1. 파트너 목록 조회 (기존 로직 가정)
  // --------------------------------------------------------------------------

  /**
   * GET /api/v1/partners : 필터링, 검색, 정렬된 파트너 목록을 조회합니다.
   */
  @GetMapping
  public ResponseEntity<PartnerPageResponse> getPartners( // Return type changed
      @RequestParam(defaultValue = "전체") String category,
      @RequestParam(defaultValue = "전체") String region,
      @RequestParam(defaultValue = "") String search,
      @RequestParam(defaultValue = "rating") String sortKey,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "8") int size) {

    PartnerPageResponse partners = vendorService.getFilteredAndSortedPartners( // Method call updated
        category, region, search, sortKey, page, size);

    return ResponseEntity.ok(partners);
  }

  // --------------------------------------------------------------------------
  // 2. 💡 파트너 상세 정보 조회 (핵심 구현)
  // --------------------------------------------------------------------------

  /**
   * GET /api/v1/partners/{vendorId} : 특정 파트너의 상세 정보를 조회합니다.
   * * @param vendorId 조회할 파트너의 고유 ID
   * @return 200 OK와 PartnerDetailResponse DTO
   */
  @GetMapping("/{vendorId}")
  public ResponseEntity<PartnerDetailResponse> getPartnerDetail(
      @PathVariable String vendorId) {

    // Service 계층의 로직 호출
    PartnerDetailResponse detail = vendorService.getPartnerDetail(vendorId);

    // 결과 반환
    return ResponseEntity.ok(detail);
  }
}