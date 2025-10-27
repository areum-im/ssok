package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.EstimateRequest;
import com.ssok.movequote.ssok.dto.EstimateRequestResponse;
import com.ssok.movequote.ssok.dto.EstimateRequestSaveRequest;
import com.ssok.movequote.ssok.repository.EstimateRequestRepository;
import com.ssok.movequote.ssok.repository.LayoutRepository; // Layout Repository 주입
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EstimateRequestService {

  private final EstimateRequestRepository estimateRequestRepository;
  private final LayoutRepository layoutRepository; // Layout 존재 여부 검증용

  /**
   * 견적 요청을 생성하고 저장합니다.
   * @param request 요청 DTO
   * @param userId 현재 인증된 사용자 ID
   * @return 생성된 요청 응답 DTO
   */
  @Transactional
  public EstimateRequestResponse createRequest(EstimateRequestSaveRequest request, String userId) {

    // 1. 필수 검증: 요청된 layoutId가 존재하는지 확인합니다.
    // 해당 레이아웃이 사용자 본인의 것인지 추가 검증할 수도 있으나, MVP에서는 단순 존재 여부만 확인합니다.
    layoutRepository.findById(request.getLayoutId())
        .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 배치도(Layout) ID입니다."));

    // 2. EstimateRequest 객체 생성
    EstimateRequest estimateRequest = EstimateRequest.builder()
        .userId(userId)
        .layoutId(request.getLayoutId())
        .moveDate(request.getMoveDate())
        .fromAddress(request.getFromAddress())
        .toAddress(request.getToAddress())
        .additionalRequests(request.getAdditionalRequests())
        .volumeInfo(request.getVolumeInfo())
        .fromBuildingInfo(request.getFromBuildingInfo())
        .toBuildingInfo(request.getToBuildingInfo())
        .status(EstimateRequest.Status.REQUESTED)
//        .requestedAt(LocalDateTime.now()) 수동 설정 제거
        .build();

    // 3. DB 저장 및 Response DTO 반환
    EstimateRequest savedRequest = estimateRequestRepository.save(estimateRequest);
    return EstimateRequestResponse.of(savedRequest);
  }

  /**
   * 특정 사용자의 모든 견적 요청 목록을 조회합니다.
   */
  @Transactional(readOnly = true)
  public List<EstimateRequestResponse> getMyRequests(String userId) {

    List<EstimateRequest> requests = estimateRequestRepository.findAllByUserIdOrderByRequestedAtDesc(userId);

    return requests.stream()
        .map(EstimateRequestResponse::of)
        .collect(Collectors.toList());
  }

  /**
   * 특정 견적 요청 상세 정보를 조회하고 접근 권한을 검증합니다.
   * @param requestId 견적 요청 ID
   * @param userId 현재 인증된 사용자 ID
   */
  @Transactional(readOnly = true)
  public EstimateRequestResponse getRequestDetail(String requestId, String userId) {

    EstimateRequest request = estimateRequestRepository.findById(requestId)
        .orElseThrow(() -> new IllegalArgumentException("견적 요청을 찾을 수 없습니다: " + requestId));

    // 🚨 인가(Authorization) 검증: 요청의 주인과 요청자가 일치하는지 확인합니다.
    if (!request.getUserId().equals(userId)) {
      // 이 요청은 본인 것만 볼 수 있어야 하므로, 권한이 없으면 예외 발생
      throw new RuntimeException("해당 견적 요청에 접근할 권한이 없습니다.");
    }

    return EstimateRequestResponse.of(request);
  }
}