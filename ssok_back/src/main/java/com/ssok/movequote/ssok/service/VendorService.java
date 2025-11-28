package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.*;
import com.ssok.movequote.ssok.dto.*;
import com.ssok.movequote.ssok.dto.PartnerResponse;
import com.ssok.movequote.ssok.dto.PartnerDetailResponse;
import com.ssok.movequote.ssok.repository.EstimateRequestRepository;
import com.ssok.movequote.ssok.repository.PortfolioRepository;
import com.ssok.movequote.ssok.repository.QuoteRepository;
import com.ssok.movequote.ssok.repository.UserRepository;
import com.ssok.movequote.ssok.repository.PartnerRepository;
import com.ssok.movequote.ssok.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VendorService {

  private static final Logger log = LoggerFactory.getLogger(VendorService.class);
  private final EstimateRequestRepository estimateRequestRepository;
  private final QuoteRepository quoteRepository;
  private final PortfolioRepository portfolioRepository;
  private final UserRepository userRepository;
  private final PartnerRepository partnerRepository;
  private final ReviewRepository reviewRepository;
  private final NotificationService notificationService;
  private final com.ssok.movequote.ssok.repository.LayoutRepository layoutRepository;

  // --------------------------------------------------------------------------
  // 1. 견적 요청 및 제출
  // --------------------------------------------------------------------------

  /**
   * [수정] 파트너에게 공개되는 '요청됨(REQUESTED)' 상태의 견적 요청 목록을 조회합니다.
   * 💡 AUCTION 방식이거나, 자신에게 온 DIRECT 요청만 필터링합니다.
   */
  @Transactional(readOnly = true)
  public List<VendorEstimateListResponse> getOpenEstimates(String vendorId) {

    // 1. 파트너가 응답 가능한 모든 요청을 조회 (AUCTION or DIRECT to me)
    List<EstimateRequest> requests = estimateRequestRepository.findAvailableRequestsForVendor(vendorId);

    // 2. 내가 이미 견적을 제출한 요청은 제외
    return requests.stream()
        .filter(request -> {
            // 이 요청에 내가 이미 견적을 제출했는지 확인
            boolean alreadySubmitted = quoteRepository.findByEstimateRequestIdAndVendorId(
                request.getId(), vendorId
            ).isPresent();
            return !alreadySubmitted; // 제출하지 않은 요청만 포함
        })
        .map(request -> {
            // 고객 정보 조회
            User customer = userRepository.findById(request.getUserId()).orElse(null);
            String customerName = (customer != null) ? customer.getName() : "고객 정보 없음";

            // 레이아웃 정보 조회
            Layout layout = null;
            if (request.getLayoutId() != null) {
                layout = layoutRepository.findById(request.getLayoutId()).orElse(null);
            }
            String layoutName = (layout != null) ? layout.getName() : "도면 정보 없음";

            // 받은 견적 수 조회
            int quotesReceived = (int) quoteRepository.countAllByEstimateRequestId(request.getId());


            return VendorEstimateListResponse.builder()
                    .id(request.getId())
                    .layoutId(request.getLayoutId())
                    .layoutName(layoutName)
                    .pdfUrl(layout != null ? layout.getPdfUrl() : null)
                    .imageUrl(layout != null ? layout.getImageUrl() : null)
                    .customerName(customerName)
                    .moveDate(request.getMoveDate())
                    .fromAddress(request.getFromAddress())
                    .toAddress(request.getToAddress())
                    .fromBuildingInfo(request.getFromBuildingInfo())
                    .toBuildingInfo(request.getToBuildingInfo())
                    .status(request.getStatus())
                    .requestedAt(request.getRequestedAt())
                    .volumeInfo(request.getVolumeInfo())
                    .requestMethod(request.getRequestMethod())
                    .quotesReceived(quotesReceived)
                    .build();
        })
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
        .orElseThrow(() -> new NoSuchElementException("요청된 견적 요청을 찾을 수 없습니다."));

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
        .estimatedDuration(request.getEstimatedDuration())
        .availableTime(request.getAvailableTime())
        .quotedAt(LocalDateTime.now())
        .build();

    quoteRepository.save(quote);

    // 4. 견적 요청 상태 업데이트 (중복 저장 방지 로직 추가)
    if (estimateRequest.getStatus() == EstimateRequest.Status.REQUESTED) {
      estimateRequest.setStatus(EstimateRequest.Status.IN_PROGRESS);
      // DB 상태 변경이 필요할 때만 저장 메서드 호출
      estimateRequestRepository.save(estimateRequest);
    }

    // 5. 💡 [알림 생성] 견적 요청을 올린 고객에게 알림 전송
    String message = "새로운 견적이 도착했습니다. 지금 확인해보세요!";
    notificationService.createNotification(
        estimateRequest.getUserId(),
        Notification.RecipientRole.USER,
        Notification.NotificationType.NEW_QUOTE_ARRIVED,
        message,
        estimateRequest.getId()
    );
  }

  // --------------------------------------------------------------------------
  // 2. 포트폴리오 관리
  // --------------------------------------------------------------------------

  /**
   * [완성] 새로운 포트폴리오를 저장합니다.
   *
   * @param request 포트폴리오 저장 요청 DTO
   * @param vendorId 현재 인증된 파트너 ID
   * @return 저장된 포트폴리오의 응답 DTO
   */
  @Transactional
  public PortfolioResponse savePortfolio(PortfolioSaveRequest request, String vendorId) {

    // 1. DTO를 Domain 객체로 변환
    Portfolio portfolio = Portfolio.builder()
        .vendorId(vendorId) // 인증된 파트너 ID 사용
        .title(request.getTitle())
        .description(request.getDescription())
        .imageUrls(request.getImageUrls())
        .build();

    // 2. Repository 저장
    Portfolio savedPortfolio = portfolioRepository.save(portfolio);

    // 3. 응답 DTO로 변환 후 반환
    return PortfolioResponse.of(savedPortfolio);
  }

  /**
   * [완성] 특정 포트폴리오의 상세 정보를 조회합니다.
   *
   * @param portfolioId 조회할 포트폴리오 ID
   * @return 포트폴리오 상세 응답 DTO
   */
  @Transactional(readOnly = true)
  public PortfolioResponse getPortfolioDetail(String portfolioId) {

    // 1. ID로 조회 (404 처리)
    Portfolio portfolio = portfolioRepository.findById(portfolioId)
        .orElseThrow(() -> new NoSuchElementException("포트폴리오 ID를 찾을 수 없습니다: " + portfolioId));

    // 2. 응답 DTO로 변환 후 반환
    return PortfolioResponse.of(portfolio);
  }

  /**
   * [완성] 특정 파트너가 등록한 모든 포트폴리오 목록을 조회합니다.
   *
   * @param vendorId 조회할 파트너 ID
   * @return 포트폴리오 목록 응답 DTO
   */
  @Transactional(readOnly = true)
  public List<PortfolioResponse> getMyPortfolios(String vendorId) {

    // 1. vendorId로 최신순 정렬하여 모든 포트폴리오 조회 (Repository의 쿼리 메서드 사용)
    List<Portfolio> portfolios = portfolioRepository.findAllByVendorIdOrderByCreatedAtDesc(vendorId);

    // 2. Domain 목록을 Response DTO 목록으로 변환
    return portfolios.stream()
        .map(PortfolioResponse::of)
        .collect(Collectors.toList());
  }

  /**
   * 포트폴리오 수정
   * @param portfolioId 수정할 포트폴리오 ID
   * @param request 수정 요청 DTO
   * @param vendorId 현재 로그인한 파트너 ID
   * @return 수정된 포트폴리오 응답 DTO
   */
  @Transactional
  public PortfolioResponse updatePortfolio(String portfolioId, PortfolioSaveRequest request, String vendorId) {

    // 1. 포트폴리오 조회
    Portfolio portfolio = portfolioRepository.findById(portfolioId)
        .orElseThrow(() -> new IllegalArgumentException("포트폴리오를 찾을 수 없습니다: " + portfolioId));

    // 2. 권한 확인 (본인의 포트폴리오인지)
    if (!portfolio.getVendorId().equals(vendorId)) {
      throw new IllegalArgumentException("본인의 포트폴리오만 수정할 수 있습니다.");
    }

    // 3. 포트폴리오 정보 업데이트
    portfolio.setTitle(request.getTitle());
    portfolio.setDescription(request.getDescription());
    portfolio.setImageUrls(request.getImageUrls());

    // 4. 저장
    Portfolio updated = portfolioRepository.save(portfolio);

    // 5. DTO 변환 후 반환
    return PortfolioResponse.of(updated);
  }

  /**
   * 포트폴리오 삭제
   * @param portfolioId 삭제할 포트폴리오 ID
   * @param vendorId 현재 로그인한 파트너 ID
   */
  @Transactional
  public void deletePortfolio(String portfolioId, String vendorId) {

    // 1. 포트폴리오 조회
    Portfolio portfolio = portfolioRepository.findById(portfolioId)
        .orElseThrow(() -> new IllegalArgumentException("포트폴리오를 찾을 수 없습니다: " + portfolioId));

    // 2. 권한 확인 (본인의 포트폴리오인지)
    if (!portfolio.getVendorId().equals(vendorId)) {
      throw new IllegalArgumentException("본인의 포트폴리오만 삭제할 수 있습니다.");
    }

    // 3. 삭제
    portfolioRepository.delete(portfolio);

    log.info("포트폴리오 삭제 완료: portfolioId={}, vendorId={}", portfolioId, vendorId);
  }

  // --------------------------------------------------------------------------
  // 3. 파트너 목록 및 상세 조회
  // --------------------------------------------------------------------------

  /**
   * 일반 사용자에게 제공되는 파트너 중, 필터링 조건에 맞는 전체 개수를 조회합니다.
   */
  @Transactional(readOnly = true)
  public long getTotalPartnerCount(
      String category, String region, String search) {

    // Repository의 countPartnersByCriteria 메서드를 호출하여 개수를 조회합니다.
    return partnerRepository.countPartnersByCriteria(category, region, search);
  }

  /**
   * 파트너 대시보드에 필요한 핵심 요약 정보를 조회합니다.
   *
   * @param vendorId 현재 로그인한 파트너 ID
   * @return VendorDashboardResponse DTO
   */
  @Transactional(readOnly = true)
  public VendorDashboardResponse getDashboardSummary(String vendorId) {

    // 1. 파트너 기본 정보 및 평점/리뷰 정보 조회 (404 처리 포함)
    Partner partner = partnerRepository.findById(vendorId)
        .orElseThrow(() -> new NoSuchElementException("파트너 ID를 찾을 수 없습니다: " + vendorId));

    // 2. 포트폴리오 개수 및 최근 목록 조회
    int portfolioCount = (int) portfolioRepository.countAllByVendorId(vendorId);

    List<PortfolioResponse> recentPortfolios = portfolioRepository
        .findAllByVendorIdOrderByCreatedAtDesc(vendorId).stream()
        .limit(3) // 최근 3개만 표시
        .map(PortfolioResponse::of)
        .collect(Collectors.toList());

    // 3. 견적 관련 건수 조회
    int openEstimateCount = (int) estimateRequestRepository.countByFinalVendorIdAndStatus(
        vendorId,
        EstimateRequest.Status.REQUESTED
    );

    // 내가 제출한 총 견적 건수
    int submittedQuoteCount = (int) quoteRepository.countAllByVendorId(vendorId);

    // 💡 [추가] 통계 지표 계산
    // 1. 전체 견적 요청 건수 (내가 응답 가능한 모든 요청 수)
    int totalRequests = estimateRequestRepository.findAvailableRequestsForVendor(vendorId).size();

    // 2. 성사된 거래 건수 & 월 매출
    List<Quote> myQuotes = quoteRepository.findAllByVendorIdOrderByQuotedAtDesc(vendorId);
    int acceptedQuotes = 0;
    long monthlyRevenue = 0;

    for (Quote quote : myQuotes) {
      EstimateRequest request = estimateRequestRepository.findById(quote.getEstimateRequestId()).orElse(null);
      if (request != null && request.getStatus() == EstimateRequest.Status.COMPLETED && vendorId.equals(request.getFinalVendorId())) {
         acceptedQuotes++;
         monthlyRevenue += quote.getQuotePrice();
      }
    }

    // 4. VendorDashboardResponse DTO 생성 및 반환
    return VendorDashboardResponse.builder()
        .vendorId(partner.getId())
        .vendorName(partner.getName())
        .averageRating(partner.getRating())
        .reviewCount(partner.getReviewCount())
        .portfolioCount(portfolioCount)
        .submittedQuoteCount(submittedQuoteCount)
        .openEstimateCount(openEstimateCount)
        .totalRequests(totalRequests)
        .acceptedQuotes(acceptedQuotes)
        .monthlyRevenue(monthlyRevenue)
        .recentPortfolios(recentPortfolios)
        .build();
  }

  /**
   * 일반 사용자에게 제공되는 파트너 목록을 동적 필터링, 검색, 정렬하여 조회합니다.
   */
  @Transactional(readOnly = true)
  public PartnerPageResponse getFilteredAndSortedPartners(
      String category, String region, String search, String sortKey, String sortDirection, int page, int size) {

    // 1. 정렬 기준 설정: 프론트엔드에서 넘어온 sortKey와 sortDirection을 기반으로 Sort 객체 생성
    Sort sort;
    if ("recommended".equals(sortKey)) {
      // '추천순'은 백엔드에서 복합적인 로직으로 구현될 수 있으나, 현재는 기본 정렬로 처리
      // 예: 평점 높은 순, 리뷰 많은 순 등
      sort = Sort.by(Sort.Direction.DESC, "rating").and(Sort.by(Sort.Direction.DESC, "reviewCount"));
    } else if (sortKey != null && !sortKey.isEmpty()) {
      Sort.Direction direction = "asc".equalsIgnoreCase(sortDirection) ? Sort.Direction.ASC : Sort.Direction.DESC;
      sort = Sort.by(direction, sortKey);
    } else {
      // 기본 정렬 (예: 최신순)
      sort = Sort.by(Sort.Direction.DESC, "createdAt");
    }

    log.info(">> Applying Sort: {}", sort); // 디버깅 로그 추가

    // 2. Pageable 객체 생성 (커스텀 쿼리에서 정렬과 페이지네이션 정보를 사용)
    Pageable pageable = PageRequest.of(page, size, sort);

    // 3. Repository의 동적 쿼리 호출
    List<Partner> partners = partnerRepository.findPartnersByCriteria(
        category, region, search, pageable);

    // 4. Domain 객체를 Response DTO로 변환
    List<PartnerResponse> partnerResponses = partners.stream()
        .map(PartnerResponse::of)
        .collect(Collectors.toList());

    // 5. 필터링 조건에 맞는 전체 파트너 수 조회
    long totalCount = partnerRepository.countPartnersByCriteria(category, region, search);

    // 6. PartnerPageResponse DTO로 감싸서 반환
    return PartnerPageResponse.builder()
        .partners(partnerResponses)
        .totalElements(totalCount)
        .build();
  }

  /**
   * 특정 파트너의 상세 정보(기본 정보, 포트폴리오, 리뷰 요약 및 통계)를 조회합니다.
   *
   * @param vendorId 조회할 파트너 ID (Partner 도메인의 ID와 동일)
   * @return PartnerDetailResponse DTO
   */
  @Transactional(readOnly = true)
  public PartnerDetailResponse getPartnerDetail(String vendorId) {

    // 1. 파트너 기본 정보 조회 (404 처리)
    Partner partner = partnerRepository.findById(vendorId)
        .orElseThrow(() -> new NoSuchElementException("파트너 ID를 찾을 수 없습니다: " + vendorId));

    // 2. 파트너의 포트폴리오 목록 조회
    List<Portfolio> portfolios = portfolioRepository.findAllByVendorIdOrderByCreatedAtDesc(vendorId);

    // 3. 최신 리뷰 목록 조회 (최대 5개 제한)
    List<Review> reviews = reviewRepository.findAllByVendorIdOrderByCreatedAtDesc(vendorId);
    List<Review> recentReviews = reviews.stream().limit(5).collect(Collectors.toList());

    // 4. 리뷰 평점 분포 통계 조회 (ReviewRepositoryCustom의 Aggregation 사용)
    Map<Integer, Long> ratingDistribution = reviewRepository.getRatingDistributionByVendorId(vendorId);

    // 💡 [수정] null 키로 인한 JSON 직렬화 오류 방지
    ratingDistribution.remove(null);

    // 5. 모든 데이터를 취합하여 DTO로 변환
    return PartnerDetailResponse.of(partner, portfolios, recentReviews, ratingDistribution);
  }

  /**
   * 모든 활성 파트너 목록을 조회합니다. (리뷰 작성 시 업체 선택 드롭다운용)
   * 페이지네이션 없이 전체 목록을 반환합니다.
   *
   * @return 모든 파트너의 기본 정보 목록
   */
  @Transactional(readOnly = true)
  public List<PartnerResponse> getAllPartners() {

    // 1. 모든 파트너 조회 (평점 높은 순으로 정렬)
    Sort sort = Sort.by(Sort.Direction.DESC, "rating");
    List<Partner> partners = partnerRepository.findAll(sort);

    // 2. Domain 객체를 Response DTO로 변환
    return partners.stream()
        .map(PartnerResponse::of)
        .collect(Collectors.toList());
  }

  /**
   * 파트너가 제출한 모든 견적 목록을 조회합니다.
   * 견적 정보와 함께 해당 견적 요청 정보를 포함하여 반환합니다.
   *
   * @param vendorId 현재 로그인한 파트너 ID
   * @return 보낸 견적 목록 (최신순)
   */
  @Transactional(readOnly = true)
  public List<SentQuoteResponse> getMySentQuotes(String vendorId) {

    // 1. 파트너가 제출한 모든 견적 조회 (최신순)
    List<Quote> quotes = quoteRepository.findAllByVendorIdOrderByQuotedAtDesc(vendorId);

    // 2. 각 견적에 대한 EstimateRequest, User, Layout 정보를 조회하고 DTO로 변환
    return quotes.stream()
        .map(quote -> {
          // 견적 요청 정보 조회
          EstimateRequest estimateRequest = estimateRequestRepository
              .findById(quote.getEstimateRequestId())
              .orElse(null);

          // EstimateRequest가 없으면 해당 견적은 스킵
          if (estimateRequest == null) {
            return null;
          }

          // 고객 정보 조회
          User customer = userRepository.findById(estimateRequest.getUserId()).orElse(null);

          // 평면도 정보 조회
          Layout layout = null;
          if (estimateRequest.getLayoutId() != null) {
            layout = layoutRepository.findById(estimateRequest.getLayoutId()).orElse(null);
          }

          // DTO로 변환
          return SentQuoteResponse.of(quote, estimateRequest, customer, layout);
        })
        .filter(response -> response != null) // null 제거
        .collect(Collectors.toList());
  }

}