package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.EstimateRequest;
import com.ssok.movequote.ssok.domain.Quote;
import com.ssok.movequote.ssok.dto.VendorEstimateListResponse;
import com.ssok.movequote.ssok.dto.VendorQuoteSubmitRequest;
import com.ssok.movequote.ssok.repository.EstimateRequestRepository;
import com.ssok.movequote.ssok.repository.QuoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VendorService {

  private final EstimateRequestRepository estimateRequestRepository;
  private final QuoteRepository quoteRepository;

  /**
   * 파트너에게 공개되는 '요청됨(REQUESTED)' 상태의 견적 요청 목록을 조회합니다.
   */
  @Transactional(readOnly = true)
  public List<VendorEstimateListResponse> getOpenEstimates() {

    // 상태가 REQUESTED인 모든 견적 요청을 조회
    List<EstimateRequest> requests = estimateRequestRepository.findAllByStatusOrderByRequestedAtDesc(
        EstimateRequest.Status.REQUESTED
    );

    return requests.stream()
        .map(VendorEstimateListResponse::of)
        .collect(Collectors.toList());
  }

  /**
   * 파트너가 특정 견적 요청에 견적을 제출합니다.
   * @param request 견적 제출 DTO
   * @param vendorId 현재 인증된 파트너 ID
   */
  @Transactional
  public void submitQuote(VendorQuoteSubmitRequest request, String vendorId) {

    // 1. 견적 요청 존재 확인
    EstimateRequest estimateRequest = estimateRequestRepository.findById(request.getRequestId())
        .orElseThrow(() -> new IllegalArgumentException("요청 ID를 찾을 수 없습니다."));

    // 2. 이미 견적을 제출했는지 확인 (중복 제출 방지)
    if (quoteRepository.findByEstimateRequestIdAndVendorId(estimateRequest.getId(), vendorId).isPresent()) {
      throw new IllegalStateException("이미 해당 요청에 견적을 제출했습니다. 수정하려면 별도 API를 사용해야 합니다.");
    }

    // 3. 견적(Quote) 객체 생성 및 저장
    Quote quote = Quote.builder()
        .estimateRequestId(estimateRequest.getId())
        .vendorId(vendorId)
        .quotePrice(request.getQuotePrice())
        .vendorMessage(request.getVendorMessage())
        .build();

    quoteRepository.save(quote);

    estimateRequest.setStatus(EstimateRequest.Status.IN_PROGRESS); // IN_PROGRESS로 상태 변경
    estimateRequestRepository.save(estimateRequest); // DB에 상태 변경 내용 반영
    // 4. (추가 로직) 견적이 제출되면, 해당 파트너에게 이메일/알림을 보내거나 견적 요청 상태를 업데이트하는 로직이 추가될 수 있습니다.
  }
}