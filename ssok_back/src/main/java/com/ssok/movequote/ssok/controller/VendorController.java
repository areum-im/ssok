package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.VendorEstimateListResponse;
import com.ssok.movequote.ssok.dto.VendorQuoteSubmitRequest;
import com.ssok.movequote.ssok.service.VendorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/vendors")
@RequiredArgsConstructor
public class VendorController {

  private final VendorService vendorService;

  /**
   * GET /api/v1/vendors/estimates : 파트너가 응답할 수 있는 견적 요청 목록 조회
   * SecurityConfig에서 ROLE_VENDOR 권한이 검증됩니다.
   */
  @GetMapping("/estimates")
  public ResponseEntity<List<VendorEstimateListResponse>> getOpenEstimates() {

    List<VendorEstimateListResponse> responses = vendorService.getOpenEstimates();

    return ResponseEntity.ok(responses);
  }

  /**
   * POST /api/v1/vendors/quotes : 견적 제출
   * @AuthenticationPrincipal을 통해 견적을 제출하는 파트너 ID를 얻습니다.
   */
  @PostMapping("/quotes")
  public ResponseEntity<Void> submitQuote(
      @Valid @RequestBody VendorQuoteSubmitRequest request,
      @AuthenticationPrincipal User vendor) { // VENDOR 권한을 가진 User 객체

    // 파트너 ID는 userDetails의 ID(MongoDB ObjectId)를 사용합니다.
    vendorService.submitQuote(request, vendor.getId());

    // 200 OK, 응답 본문 없음
    return ResponseEntity.ok().build();
  }
}