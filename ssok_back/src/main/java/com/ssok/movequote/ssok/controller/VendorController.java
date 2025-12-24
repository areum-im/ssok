package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.PortfolioResponse;
import com.ssok.movequote.ssok.dto.PortfolioSaveRequest;
import com.ssok.movequote.ssok.dto.SentQuoteResponse;
import com.ssok.movequote.ssok.dto.VendorDashboardResponse;
import com.ssok.movequote.ssok.dto.VendorEstimateListResponse;
import com.ssok.movequote.ssok.dto.VendorQuoteSubmitRequest;
import com.ssok.movequote.ssok.client.dto.SloganOptimizationRequest; // SloganOptimizationRequest import 추가
import com.ssok.movequote.ssok.service.VendorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map; // Map import 추가

@RestController
@RequestMapping("/api/v1/vendors")
@RequiredArgsConstructor
public class VendorController {

  private static final Logger log = LoggerFactory.getLogger(VendorController.class);
  private final VendorService vendorService;

  // --------------------------------------------------------------------------
  // 1. 견적 요청 및 제출 (기존)
  // --------------------------------------------------------------------------

  /**
   * GET /api/v1/vendors/estimates : 파트너가 응답할 수 있는 견적 요청 목록 조회
   * SecurityConfig에서 ROLE_VENDOR 권한이 검증됩니다.
   */
  @GetMapping("/estimates")
  public ResponseEntity<List<VendorEstimateListResponse>> getOpenEstimates(@AuthenticationPrincipal User vendor) {

    List<VendorEstimateListResponse> responses = vendorService.getOpenEstimates(vendor.getId());

    return ResponseEntity.ok(responses);
  }

  /**
   * POST /api/v1/vendors/quotes : 견적 제출
   * 
   * @AuthenticationPrincipal을 통해 견적을 제출하는 파트너 ID를 얻습니다.
   */
  @PostMapping("/quotes")
  public ResponseEntity<Void> submitQuote(
      @Valid @RequestBody VendorQuoteSubmitRequest request,
      @AuthenticationPrincipal User vendor) { // ROLE_VENDOR만 접근 가능

    log.info("견적 제출 요청 수신: vendorId={}, request={}", vendor.getId(), request);

    vendorService.submitQuote(request, vendor.getId());

    return ResponseEntity.status(HttpStatus.CREATED).build();
  }

  // --------------------------------------------------------------------------
  // 2. 포트폴리오 관리 (추가된 로직)
  // --------------------------------------------------------------------------

  /**
   * POST /api/v1/vendors/portfolios : 새로운 포트폴리오 저장
   */
  @PostMapping("/portfolios")
  public ResponseEntity<PortfolioResponse> savePortfolio(
      @Valid @RequestBody PortfolioSaveRequest request,
      @AuthenticationPrincipal User vendor) {

    PortfolioResponse response = vendorService.savePortfolio(request, vendor.getId());

    return ResponseEntity.status(HttpStatus.CREATED).body(response);
  }

  /**
   * GET /api/v1/vendors/portfolios/{id} : 특정 포트폴리오 상세 조회
   */
  @GetMapping("/portfolios/{id}")
  public ResponseEntity<PortfolioResponse> getPortfolioDetail(@PathVariable String id) {
    // 포트폴리오는 파트너 외 일반 고객에게도 공개될 수 있으므로, 인증 불필요할 수 있습니다.
    // 여기서는 서비스에서 조회만 하므로 @AuthenticationPrincipal을 제거하고 ID만 전달합니다.
    PortfolioResponse response = vendorService.getPortfolioDetail(id);

    return ResponseEntity.ok(response);
  }

  /**
   * GET /api/v1/vendors/portfolios/my : 현재 파트너의 포트폴리오 목록 조회
   */
  @GetMapping("/portfolios/my")
  public ResponseEntity<List<PortfolioResponse>> getMyPortfolios(@AuthenticationPrincipal User vendor) {

    List<PortfolioResponse> responses = vendorService.getMyPortfolios(vendor.getId());

    return ResponseEntity.ok(responses);
  }

  /**
   * PUT /api/v1/vendors/portfolios/{id} : 포트폴리오 수정
   */
  @PutMapping("/portfolios/{id}")
  public ResponseEntity<PortfolioResponse> updatePortfolio(
      @PathVariable String id,
      @Valid @RequestBody PortfolioSaveRequest request,
      @AuthenticationPrincipal User vendor) {

    PortfolioResponse response = vendorService.updatePortfolio(id, request, vendor.getId());

    return ResponseEntity.ok(response);
  }

  /**
   * DELETE /api/v1/vendors/portfolios/{id} : 포트폴리오 삭제
   */
  @DeleteMapping("/portfolios/{id}")
  public ResponseEntity<Void> deletePortfolio(
      @PathVariable String id,
      @AuthenticationPrincipal User vendor) {

    vendorService.deletePortfolio(id, vendor.getId());

    return ResponseEntity.noContent().build();
  }

  /**
   * POST /api/v1/vendors/portfolios/{id}/views : 포트폴리오 조회수 증가
   * 인증 불필요 (누구나 조회 가능)
   */
  @PostMapping("/portfolios/{id}/views")
  public ResponseEntity<Void> incrementPortfolioViews(@PathVariable String id) {
    vendorService.incrementPortfolioViews(id);
    return ResponseEntity.ok().build();
  }

  /**
   * POST /api/v1/vendors/portfolios/{id}/likes : 포트폴리오 좋아요 토글
   * 인증 불필요 (누구나 좋아요 가능)
   * 
   * @param id     포트폴리오 ID
   * @param isLike true면 좋아요, false면 좋아요 취소
   * @return 변경된 좋아요 수
   */
  @PostMapping("/portfolios/{id}/likes")
  public ResponseEntity<Map<String, Long>> togglePortfolioLike(
      @PathVariable String id,
      @RequestParam boolean isLike) {

    Long likes = vendorService.togglePortfolioLike(id, isLike);
    return ResponseEntity.ok(Map.of("likes", likes));
  }

  /**
   * POST /api/v1/vendors/portfolio-images : 포트폴리오 이미지 업로드
   * (현재는 주석 처리 - Base64 방식 사용 중)
   */
  /*
   * @PostMapping("/portfolio-images")
   * public ResponseEntity<Map<String, String>> uploadPortfolioImage(
   * 
   * @RequestParam("image") MultipartFile file,
   * 
   * @AuthenticationPrincipal User vendor) throws IOException {
   * 
   * // 파일 유효성 검사
   * if (file.isEmpty()) {
   * throw new IllegalArgumentException("파일이 비어있습니다.");
   * }
   * if (file.getSize() > 5 * 1024 * 1024) { // 5MB 제한
   * throw new IllegalArgumentException("파일 크기는 5MB 이하여야 합니다.");
   * }
   * String contentType = file.getContentType();
   * if (contentType == null || !contentType.startsWith("image/")) {
   * throw new IllegalArgumentException("이미지 파일만 업로드 가능합니다.");
   * }
   * 
   * // 파일 저장
   * String originalFilename = file.getOriginalFilename();
   * String extension = originalFilename != null && originalFilename.contains(".")
   * ? originalFilename.substring(originalFilename.lastIndexOf("."))
   * : "";
   * String filename = UUID.randomUUID().toString() + extension;
   * 
   * Path uploadPath = Paths.get("uploads/portfolios");
   * if (!Files.exists(uploadPath)) {
   * Files.createDirectories(uploadPath);
   * }
   * 
   * Path filePath = uploadPath.resolve(filename);
   * Files.copy(file.getInputStream(), filePath,
   * StandardCopyOption.REPLACE_EXISTING);
   * 
   * String imageUrl = "http://localhost:8080/uploads/portfolios/" + filename;
   * 
   * return ResponseEntity.ok(Map.of("imageUrl", imageUrl));
   * }
   */

  // --------------------------------------------------------------------------
  // 3. 파트너 대시보드 (추가된 로직)
  // --------------------------------------------------------------------------

  /**
   * GET /api/v1/vendors/dashboard : 파트너 대시보드 요약 정보 조회
   */
  @GetMapping("/dashboard")
  public ResponseEntity<VendorDashboardResponse> getDashboardSummary(@AuthenticationPrincipal User vendor) {

    VendorDashboardResponse response = vendorService.getDashboardSummary(vendor.getId());

    return ResponseEntity.ok(response);
  }

  // --------------------------------------------------------------------------
  // 4. 보낸 견적 목록 조회 (추가된 로직)
  // --------------------------------------------------------------------------

  /**
   * GET /api/v1/vendors/quotes/sent : 파트너가 제출한 견적 목록 조회
   */
  @GetMapping("/quotes/sent")
  public ResponseEntity<List<SentQuoteResponse>> getMySentQuotes(@AuthenticationPrincipal User vendor) {

    List<SentQuoteResponse> responses = vendorService.getMySentQuotes(vendor.getId());

    return ResponseEntity.ok(responses);
  }

  // --------------------------------------------------------------------------
  // 5. 💡 [NEW] 파트너 슬로건 최적화
  // --------------------------------------------------------------------------

  /**
   * PATCH /api/v1/vendors/slogan/optimize : 파트너 슬로건을 Gemini AI를 통해 최적화하고 업데이트합니다.
   *
   * @param request 최적화할 슬로건 및 설명이 포함된 요청 DTO
   * @param vendor  현재 인증된 파트너 사용자 객체
   * @return 최적화된 슬로건이 포함된 응답 (JSON 형태)
   */
  @PatchMapping("/slogan/optimize")
  public ResponseEntity<Map<String, String>> optimizeSlogan(
      @Valid @RequestBody SloganOptimizationRequest request,
      @AuthenticationPrincipal User vendor) {

    String optimizedSlogan = vendorService.optimizeVendorSlogan(
        vendor.getId(),
        request.getOriginalSlogan(),
        request.getDescription());

    return ResponseEntity.ok(Map.of("optimizedSlogan", optimizedSlogan));
  }
}
