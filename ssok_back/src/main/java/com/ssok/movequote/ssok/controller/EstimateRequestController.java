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

@RestController
@RequestMapping("/api/v1/estimates") // 견적 요청 관련 API 경로
@RequiredArgsConstructor
public class EstimateRequestController {

  private final EstimateRequestService estimateRequestService;

  /**
   * POST /api/v1/estimates : 새로운 견적 요청 생성
   * JWT 인증을 통해 사용자 정보를 얻어 요청서에 연결합니다.
   */
  @PostMapping
  public ResponseEntity<EstimateRequestResponse> createRequest(
      @Valid @RequestBody EstimateRequestSaveRequest request,
      @AuthenticationPrincipal User user) {

    // @Valid 검증 후, 인증된 사용자 ID와 요청 데이터를 서비스에 전달
    EstimateRequestResponse response = estimateRequestService.createRequest(request, user.getId());

    return ResponseEntity.status(HttpStatus.CREATED).body(response);
  }

  /**
   * GET /api/v1/estimates : 내 견적 요청 목록 조회
   */
  @GetMapping
  public ResponseEntity<List<EstimateRequestResponse>> getMyRequests(@AuthenticationPrincipal User user) {

    List<EstimateRequestResponse> responses = estimateRequestService.getMyRequests(user.getId());

    return ResponseEntity.ok(responses);
  }

  /**
   * GET /api/v1/estimates/{id} : 특정 견적 요청 상세 조회 (본인 여부 검증)
   */
  @GetMapping("/{id}")
  public ResponseEntity<EstimateRequestResponse> getRequestDetail(
      @PathVariable String id,
      @AuthenticationPrincipal User user) {

    // 견적 요청 ID와 사용자 ID를 전달하여 상세 조회 및 권한 검증을 동시에 수행
    EstimateRequestResponse response = estimateRequestService.getRequestDetail(id, user.getId());

    return ResponseEntity.ok(response);
  }
}