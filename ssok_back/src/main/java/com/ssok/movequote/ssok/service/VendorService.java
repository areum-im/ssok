package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.*;
import com.ssok.movequote.ssok.dto.*;
import com.ssok.movequote.ssok.dto.PartnerResponse;
import com.ssok.movequote.ssok.repository.EstimateRequestRepository;
import com.ssok.movequote.ssok.repository.PortfolioRepository;
import com.ssok.movequote.ssok.repository.QuoteRepository;
import com.ssok.movequote.ssok.repository.UserRepository;
import com.ssok.movequote.ssok.repository.PartnerRepository; // PartnerRepository import
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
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
  private final PortfolioRepository portfolioRepository;
  private final UserRepository userRepository;
  private final PartnerRepository partnerRepository; // 💡 파트너 목록 조회를 위한 Repository 주입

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
  // 2. 포트폴리오 관리 (기존 로직 유지)
  // --------------------------------------------------------------------------

  // ... (savePortfolio, getPortfolioDetail, getMyPortfolios 메서드 생략)
  @Transactional
  public PortfolioResponse savePortfolio(PortfolioSaveRequest request, String vendorId) {
    // ... (기존 로직 유지)
    return null;
  }
  @Transactional(readOnly = true)
  public PortfolioResponse getPortfolioDetail(String portfolioId) {
    // ... (기존 로직 유지)
    return null;
  }
  @Transactional(readOnly = true)
  public List<PortfolioResponse> getMyPortfolios(String vendorId) {
    // ... (기존 로직 유지)
    return List.of();
  }

  // --------------------------------------------------------------------------
  // 3. 파트너 대시보드 요약 정보 조회 (기존 로직 유지)
  // --------------------------------------------------------------------------

  // ... (getDashboardSummary 메서드 생략)
  @Transactional(readOnly = true)
  public VendorDashboardResponse getDashboardSummary(String vendorId) {
    // ... (기존 로직 유지)
    return null;
  }


  // --------------------------------------------------------------------------
  // 4. 💡 [추가/수정] 일반 사용자용 파트너 검색 목록 조회 (page.tsx 지원)
  // --------------------------------------------------------------------------

  /**
   * 일반 사용자에게 제공되는 파트너 목록을 동적 필터링, 검색, 정렬하여 조회합니다.
   *
   * @param category 카테고리 필터
   * @param region 지역 필터
   * @param search 검색어
   * @param sortKey 정렬 기준 (예: "rating", "reviewCount")
   * @param page 현재 페이지 번호 (0부터 시작)
   * @param size 페이지 크기
   * @return 조건에 맞는 PartnerResponse DTO 리스트
   */
  @Transactional(readOnly = true)
  public List<PartnerResponse> getFilteredAndSortedPartners(
      String category, String region, String search, String sortKey, int page, int size) {

    // 1. 정렬 기준 설정: 프론트엔드에서 넘어온 sortKey를 기반으로 Sort 객체 생성
    // (기본 정렬: 평점(rating) 내림차순)
    Sort sort = Sort.by(Sort.Direction.DESC, sortKey.toLowerCase());

    // 2. Pageable 객체 생성 (커스텀 쿼리에서 정렬과 페이지네이션 정보를 사용)
    Pageable pageable = PageRequest.of(page, size, sort);

    // 3. Repository의 동적 쿼리 호출
    List<Partner> partners = partnerRepository.findPartnersByCriteria(
        category, region, search, pageable);

    // 4. Domain 객체를 Response DTO로 변환
    return partners.stream()
        .map(PartnerResponse::of)
        .collect(Collectors.toList());
  }

  // --------------------------------------------------------------------------
  // 5. 💡 [추가] 필터링 조건에 맞는 전체 파트너 수 조회 (Pagination 지원)
  // --------------------------------------------------------------------------

  /**
   * 일반 사용자에게 제공되는 파트너 중, 필터링 조건에 맞는 전체 개수를 조회합니다.
   * (Pagination.tsx의 totalItems 계산에 사용됩니다.)
   *
   * @param category 카테고리 필터
   * @param region 지역 필터
   * @param search 검색어
   * @return 조건에 맞는 파트너의 총 개수
   */
  @Transactional(readOnly = true)
  public long getTotalPartnerCount(
      String category, String region, String search) {

    // Repository의 countPartnersByCriteria 메서드를 호출하여 개수를 조회합니다.
    return partnerRepository.countPartnersByCriteria(category, region, search);
  }
}