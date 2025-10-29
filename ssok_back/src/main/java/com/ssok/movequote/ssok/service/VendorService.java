package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.EstimateRequest;
import com.ssok.movequote.ssok.domain.Portfolio;
import com.ssok.movequote.ssok.domain.Quote;
import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.PortfolioResponse;
import com.ssok.movequote.ssok.dto.PortfolioSaveRequest;
import com.ssok.movequote.ssok.dto.VendorDashboardResponse;
import com.ssok.movequote.ssok.dto.VendorEstimateListResponse;
import com.ssok.movequote.ssok.dto.VendorQuoteSubmitRequest;
import com.ssok.movequote.ssok.repository.EstimateRequestRepository;
import com.ssok.movequote.ssok.repository.PortfolioRepository;
import com.ssok.movequote.ssok.repository.QuoteRepository;
import com.ssok.movequote.ssok.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VendorService {

  private final EstimateRequestRepository estimateRequestRepository;
  private final QuoteRepository quoteRepository;
  private final PortfolioRepository portfolioRepository; // 👈 추가된 Repository
  private final UserRepository userRepository; // 👈 추가된 Repository

  // --------------------------------------------------------------------------
  // 1. 견적 요청 및 제출 (기존 로직 유지 및 개선)
  // --------------------------------------------------------------------------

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
        .orElseThrow(() -> new NoSuchElementException("요청 ID를 찾을 수 없습니다: " + request.getRequestId()));

    // 2. 이미 견적을 제출했는지 확인 (중복 제출 방지)
    if (quoteRepository.findByEstimateRequestIdAndVendorId(estimateRequest.getId(), vendorId).isPresent()) {
      throw new IllegalStateException("이미 해당 요청에 견적을 제출했습니다. 수정/삭제 API를 이용해야 합니다.");
    }

    // 3. 견적(Quote) 객체 생성 및 저장
    Quote quote = Quote.builder()
        .estimateRequestId(estimateRequest.getId())
        .vendorId(vendorId)
        .quotePrice(request.getQuotePrice())
        .vendorMessage(request.getVendorMessage())
        .quotedAt(LocalDateTime.now())
        .build();

    quoteRepository.save(quote);

    // 4. 견적 요청 상태 업데이트 (견적이 하나라도 달리면 IN_PROGRESS로 변경)
    if (estimateRequest.getStatus() == EstimateRequest.Status.REQUESTED) {
      estimateRequest.setStatus(EstimateRequest.Status.IN_PROGRESS);
      estimateRequestRepository.save(estimateRequest); // DB에 상태 변경 내용 반영
    }
  }

  // --------------------------------------------------------------------------
  // 2. 포트폴리오 관리 (새로 추가된 로직)
  // --------------------------------------------------------------------------

  /**
   * 파트너의 포트폴리오를 저장합니다.
   * @param request 저장 요청 DTO
   * @param vendorId 현재 인증된 파트너 ID
   * @return 저장된 포트폴리오 응답 DTO
   */
  /**
   * 파트너의 포트폴리오를 저장합니다.
   * @param request 저장 요청 DTO (imageUrls가 List<String>으로 변경됨을 가정)
   * @param vendorId 현재 인증된 파트너 ID
   * @return 저장된 포트폴리오 응답 DTO
   */
  @Transactional
  public PortfolioResponse savePortfolio(PortfolioSaveRequest request, String vendorId) {

    // 1. 포트폴리오 객체 생성
    Portfolio portfolio = Portfolio.builder()
        .vendorId(vendorId) // 인증된 파트너 ID
        .title(request.getTitle())
        .description(request.getDescription())
        .imageUrls(request.getImageUrls()) // 👈 List<String> 형태로 사용하도록 수정
        .createdAt(LocalDateTime.now())
        .build();

    // 2. DB 저장 및 Response DTO 반환
    Portfolio savedPortfolio = portfolioRepository.save(portfolio);
    return PortfolioResponse.of(savedPortfolio);
  }

  /**
   * 특정 포트폴리오 상세 정보를 조회합니다.
   */
  @Transactional(readOnly = true)
  public PortfolioResponse getPortfolioDetail(String portfolioId) {
    Portfolio portfolio = portfolioRepository.findById(portfolioId)
        .orElseThrow(() -> new NoSuchElementException("포트폴리오를 찾을 수 없습니다: " + portfolioId));

    return PortfolioResponse.of(portfolio);
  }

  /**
   * 특정 파트너의 모든 포트폴리오 목록을 조회합니다.
   */
  @Transactional(readOnly = true)
  public List<PortfolioResponse> getMyPortfolios(String vendorId) {
    // Repository에 findAllByVendorIdOrderByCreatedAtDesc 메서드가 있다고 가정
    List<Portfolio> portfolios = portfolioRepository.findAllByVendorIdOrderByCreatedAtDesc(vendorId);

    return portfolios.stream()
        .map(PortfolioResponse::of)
        .collect(Collectors.toList());
  }

  // --------------------------------------------------------------------------
  // 3. 파트너 대시보드 요약 정보 조회 (새로 추가된 로직)
  // --------------------------------------------------------------------------

  /**
   * 파트너 대시보드에 필요한 요약 정보를 조회합니다.
   * @param vendorId 현재 인증된 파트너 ID
   */
  @Transactional(readOnly = true)
  public VendorDashboardResponse getDashboardSummary(String vendorId) {

    // 1. 파트너 기본 정보 조회 (User 도메인에 상호명이 있다고 가정)
    User vendor = userRepository.findById(vendorId)
        .orElseThrow(() -> new NoSuchElementException("파트너 정보를 찾을 수 없습니다: " + vendorId));

    // 2. 통계 정보 조회 (추가된 Repository count 메서드 사용)
    // 현재 '요청됨' 상태의 전체 견적 요청 건수
    long openEstimateCount = estimateRequestRepository
        .countAllByStatus(EstimateRequest.Status.REQUESTED);

    // 내가 제출한 견적 총 건수
    long submittedQuoteCount = quoteRepository
        .countAllByVendorId(vendorId);

    // 등록된 포트폴리오 총 개수
    long portfolioCount = portfolioRepository
        .countAllByVendorId(vendorId);

    // 3. 최근 포트폴리오 목록 조회 (최신 3개만)
    // findAllByVendorIdOrderByCreatedAtDesc(String vendorId, Pageable pageable)를 사용해야 효율적이나,
    // 단순 구현을 위해 전체를 가져와 limit 하는 방식으로 가정합니다.
    List<Portfolio> allPortfolios = portfolioRepository.findAllByVendorIdOrderByCreatedAtDesc(vendorId);

    List<PortfolioResponse> recentPortfolios = allPortfolios.stream()
        .limit(3)
        .map(PortfolioResponse::of)
        .collect(Collectors.toList());

    // 4. 응답 DTO 빌드
    return VendorDashboardResponse.builder()
        .vendorId(vendorId)
        .vendorName(vendor.getCompanyName()) // User 도메인의 companyName 사용 가정
        .openEstimateCount((int) openEstimateCount)
        .submittedQuoteCount((int) submittedQuoteCount)
        .portfolioCount((int) portfolioCount)
        .recentPortfolios(recentPortfolios)
        .build();
  }
}