package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.EstimateRequest;
import com.ssok.movequote.ssok.domain.Quote;
import com.ssok.movequote.ssok.dto.EstimateRequestResponse;
import com.ssok.movequote.ssok.dto.EstimateRequestSaveRequest; // DTO 이름 통일
import com.ssok.movequote.ssok.repository.EstimateRequestRepository;
import com.ssok.movequote.ssok.repository.LayoutRepository;
import com.ssok.movequote.ssok.repository.QuoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException; // 권한 예외 추가
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException; // 리소스 부재 예외 추가
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EstimateRequestService {

  private final EstimateRequestRepository estimateRequestRepository;
  private final LayoutRepository layoutRepository;
  private final QuoteRepository quoteRepository; // 견적 액션 로직에 필수

  // --------------------------------------------------------------------------
  // 1. 견적 요청 생성 및 조회
  // --------------------------------------------------------------------------

  /**
   * 새로운 견적 요청을 생성하고 저장합니다.
   * @param request 요청 DTO
   * @param userId 현재 인증된 사용자 ID
   * @return 생성된 요청 응답 DTO
   */
  @Transactional
  public EstimateRequestResponse createRequest(EstimateRequestSaveRequest request, String userId) {

    // 1. 필수 검증: 요청된 layoutId가 존재하는지 확인합니다.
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
        .requestedAt(LocalDateTime.now()) // @CreatedDate를 사용하지 않는 경우 수동 설정
        .build();

    // 3. DB 저장 및 Response DTO 반환
    EstimateRequest savedRequest = estimateRequestRepository.save(estimateRequest);
    return EstimateRequestResponse.of(savedRequest);
  }

  /**
   * 특정 사용자의 모든 견적 요청 목록을 조회합니다 (마이페이지 대시보드 리스트).
   */
  @Transactional(readOnly = true)
  public List<EstimateRequestResponse> getMyRequests(String userId) {

    List<EstimateRequest> requests = estimateRequestRepository.findAllByUserIdOrderByRequestedAtDesc(userId);

    // 견적 개수 조회 로직은 DTO 변환 시에 포함하지 않음 (단순 목록 반환)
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
        .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId)); // NoSuchElementException 사용

    // 인가(Authorization) 검증
    if (!request.getUserId().equals(userId)) {
      throw new AccessDeniedException("해당 견적 요청에 접근할 권한이 없습니다."); // AccessDeniedException 사용
    }

    return EstimateRequestResponse.of(request);
  }

  // --------------------------------------------------------------------------
  // 2. 견적 요청 액션 (취소, 선택) 로직
  // --------------------------------------------------------------------------

  /**
   * 사용자가 자신의 견적 요청을 취소합니다.
   */
  @Transactional
  public void cancelRequest(String requestId, String userId) {
    EstimateRequest request = estimateRequestRepository.findById(requestId)
        .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

    // 1. 소유자 및 권한 확인
    if (!request.getUserId().equals(userId)) {
      throw new AccessDeniedException("해당 견적 요청을 취소할 권한이 없습니다.");
    }

    // 2. 상태에 따른 취소 가능 여부 확인: SELECTED(낙찰)되었거나 이미 CANCELED된 상태는 취소 불가
    if (request.getStatus() == EstimateRequest.Status.SELECTED ||
        request.getStatus() == EstimateRequest.Status.CANCELED) {
      throw new IllegalStateException("이미 낙찰되었거나 취소된 견적 요청은 취소할 수 없습니다.");
    }

    // 3. 상태 업데이트 및 저장
    request.setStatus(EstimateRequest.Status.CANCELED);
    estimateRequestRepository.save(request);
  }

  /**
   * 사용자가 특정 견적을 선택하여 프로젝트를 확정(낙찰)합니다.
   */
  @Transactional
  public void selectQuote(String requestId, String quoteId, String userId) {
    EstimateRequest request = estimateRequestRepository.findById(requestId)
        .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

    // 1. 소유자 및 상태 확인
    if (!request.getUserId().equals(userId)) {
      throw new AccessDeniedException("해당 견적 요청에 대한 선택 권한이 없습니다.");
    }
    // 이미 낙찰(SELECTED)되었거나 취소된(CANCELED) 견적 요청은 선택 불가
    if (request.getStatus() == EstimateRequest.Status.SELECTED ||
        request.getStatus() == EstimateRequest.Status.CANCELED) {
      throw new IllegalStateException("해당 견적 요청은 이미 낙찰 또는 취소되어 선택할 수 없습니다.");
    }

    // 2. 선택하려는 견적(Quote)이 해당 요청에 속하는지 확인
    Quote selectedQuote = quoteRepository.findById(quoteId)
        .orElseThrow(() -> new NoSuchElementException("선택된 견적을 찾을 수 없습니다: " + quoteId));

    if (!selectedQuote.getEstimateRequestId().equals(requestId)) {
      throw new IllegalArgumentException("선택된 견적이 해당 요청에 속하지 않습니다.");
    }

    // 3. EstimateRequest에 낙찰 정보 기록 및 상태 업데이트
    request.setStatus(EstimateRequest.Status.SELECTED); // SELECTED 상태로 변경
    request.setSelectedQuoteId(quoteId);
    request.setFinalVendorId(selectedQuote.getVendorId());

    estimateRequestRepository.save(request);
  }
}