package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.EstimateRequestResponse;
import com.ssok.movequote.ssok.dto.EstimateRequestSaveRequest;
import com.ssok.movequote.ssok.service.EstimateRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 견적 요청(EstimateRequest) 관련 API를 처리합니다.
 * 주로 일반 사용자(ROLE_USER)가 견적 요청을 생성하고 관리하는 데 사용됩니다.
 */
@RestController
@RequestMapping("/api/v1/estimates")
@RequiredArgsConstructor
public class EstimateRequestController {

  private final EstimateRequestService estimateRequestService;

  // --------------------------------------------------------------------------
  // 1. 견적 요청 생성 및 조회
  // --------------------------------------------------------------------------

  /**
   * POST /api/v1/estimates : 새로운 견적 요청을 생성합니다.
   */
  @PostMapping
  public ResponseEntity<EstimateRequestResponse> createRequest(
      @Valid @RequestBody EstimateRequestSaveRequest request,
      @AuthenticationPrincipal User user) {

    EstimateRequestResponse response = estimateRequestService.createRequest(request, user.getId());

    return ResponseEntity.status(HttpStatus.CREATED).body(response);
  }

  /**
   * GET /api/v1/estimates/my : 현재 사용자의 모든 견적 요청 목록을 조회합니다.
   * (UserController의 /my/estimates 엔드포인트와 기능적으로 동일하며, 여기서도 제공합니다.)
   */
  @GetMapping("/my")
  public ResponseEntity<List<EstimateRequestResponse>> getMyRequests(@AuthenticationPrincipal User user) {

    List<EstimateRequestResponse> responses = estimateRequestService.getMyRequests(user.getId());

    return ResponseEntity.ok(responses);
  }

  /**
   * GET /api/v1/estimates/{id} : 특정 견적 요청의 상세 정보를 조회합니다.
   * 접근 권한(소유자 여부)을 검증합니다.
   */
  @GetMapping("/{id}")
  public ResponseEntity<EstimateRequestResponse> getRequestDetail(
      @PathVariable String id,
      @AuthenticationPrincipal User user) {

    // Service에서 요청 ID의 존재 여부 및 사용자 ID의 소유 권한을 모두 검증합니다.
    EstimateRequestResponse response = estimateRequestService.getRequestDetail(id, user.getId());

    return ResponseEntity.ok(response);
  }

  // --------------------------------------------------------------------------
  // 2. 견적 요청 액션 (취소 및 선택)
  // --------------------------------------------------------------------------

  /**
   * POST /api/v1/estimates/{id}/cancel : 견적 요청을 취소합니다.
   * Status가 SELECTED나 CANCELED가 아닌 경우에만 취소가 가능합니다.
   */
  @PostMapping("/{id}/cancel")
  public ResponseEntity<Void> cancelRequest(
      @PathVariable String id,
      @AuthenticationPrincipal User user) {

    estimateRequestService.cancelRequest(id, user.getId());

    // 성공적인 처리를 알리며 응답 본문이 없음을 나타냅니다.
    return ResponseEntity.noContent().build(); // 204 No Content
  }

  /**
   * POST /api/v1/estimates/{requestId}/select/{quoteId} : 특정 견적을 선택(낙찰)합니다.
   * 견적 요청 상태를 SELECTED로 변경하고, 최종 낙찰 정보를 기록합니다.
   */
  @PostMapping("/{requestId}/select/{quoteId}")
  public ResponseEntity<Void> selectQuote(
      @PathVariable String requestId,
      @PathVariable String quoteId,
      @AuthenticationPrincipal User user) {

    estimateRequestService.selectQuote(requestId, quoteId, user.getId());

    return ResponseEntity.ok().build(); // 200 OK
  }
}