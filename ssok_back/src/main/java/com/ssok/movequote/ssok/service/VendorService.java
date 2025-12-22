package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.*;
import com.ssok.movequote.ssok.dto.*;
import com.ssok.movequote.ssok.client.FastApiClient; // FastApiClient import 추가
import com.ssok.movequote.ssok.client.dto.SloganOptimizationRequest; // SloganOptimizationRequest import 추가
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
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Set;
import java.util.function.Function;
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
  private final FastApiClient fastApiClient; // FastApiClient 주입

  // --------------------------------------------------------------------------
  // 1. 견적 요청 및 제출
  // --------------------------------------------------------------------------

  /**
   * [수정] 파트너에게 공개되는 '요청됨(REQUESTED)' 상태의 견적 요청 목록을 조회합니다.
   * 💡 N+1 쿼리 문제를 해결하기 위해 배치 조회(Bulk Fetching)를 적용했습니다.
   */
  @Transactional(readOnly = true)
  public List<VendorEstimateListResponse> getOpenEstimates(String vendorId) {
    // [수정] 파트너의 서비스 지역에 맞는 견적 요청만 조회
    // 1. 파트너 정보 조회하여 서비스 지역 확인
    Partner partner = partnerRepository.findById(vendorId)
        .orElseThrow(() -> new NoSuchElementException("파트너를 찾을 수 없습니다: " + vendorId));
    log.info("파트너 조회: id={}, name={}, region={}", partner.getId(), partner.getName(), partner.getRegion());

    // 2. 파트너의 서비스 지역에 맞는 견적 요청만 조회
    // 2. 파트너의 서비스 지역에 맞는 견적 요청만 조회
    List<EstimateRequest> requests;
    String region = partner.getRegion();

    // 만약 region이 없고 serviceArea가 있다면 대체 사용 (호환성)
    if ((region == null || region.trim().isEmpty()) && partner.getServiceArea() != null) {
      region = partner.getServiceArea();
    }

    if (region != null && !region.trim().isEmpty()) {
      // 주소 문자열 파싱: 공백 기준으로 잘라서 앞 1~2어절만 사용
      // 예: "서울 강남구 가로수길 5" -> "서울 강남구" -> Pattern "^서울 강남구"
      String[] parts = region.trim().split("\\s+");
      String searchKeyword = parts[0];
      // 만약 "서울 상세주소..." 처럼 2어절 이상이면 2어절까지 포함하여 정확도 높임 (선택사항, 일단은 시/도 단위가 안전할 수 있음 ->
      // 여기서는 2어절까지 시도)
      if (parts.length >= 2) {
        searchKeyword += " " + parts[1];
      }

      String regionPattern = "^" + searchKeyword;
      requests = estimateRequestRepository.findAvailableRequestsForVendorByRegion(vendorId, regionPattern);
      log.info("지역 필터링 적용: 원본 region='{}', 키워드='{}', 매칭={}건", region, searchKeyword, requests.size());
    } else {
      // 지역이 미설정된 경우: 모든 요청 조회
      requests = estimateRequestRepository.findAvailableRequestsForVendor(vendorId);
      log.warn("파트너 지역 미설정: 모든 견적 요청 조회 ({}건)", requests.size());
    }

    // 2. 배치 조회(Bulk Fetching)를 위한 ID 수집 및 데이터 로드
    // 모든 요청에 대한 ID 목록
    Set<String> requestIds = requests.stream()
        .map(EstimateRequest::getId)
        .collect(Collectors.toSet());

    // 고객 ID 및 레이아웃 ID 수집
    Set<String> userIds = requests.stream()
        .map(EstimateRequest::getUserId)
        .collect(Collectors.toSet());

    Set<String> layoutIds = requests.stream()
        .map(EstimateRequest::getLayoutId)
        .filter(id -> id != null) // null 값 필터링
        .collect(Collectors.toSet());

    // 💡 (N+1 해결) 필요한 모든 User, Layout 정보를 한 번에 조회 후 Map으로 저장
    Map<String, User> userMap = userRepository.findAllById(userIds).stream()
        .collect(Collectors.toMap(User::getId, Function.identity()));

    Map<String, Layout> layoutMap = layoutRepository.findAllById(layoutIds).stream()
        .collect(Collectors.toMap(Layout::getId, Function.identity()));

    // 💡 (N+1 해결) 이미 제출된 견적을 한 번에 조회하여 Map으로 저장 (중복 제출 필터링용)
    // Map<EstimateRequestId, Optional<Quote>> 구조로 구성
    Map<String, Quote> submittedQuoteMap = quoteRepository.findAllByEstimateRequestIdInAndVendorId(requestIds, vendorId)
        .stream()
        .collect(Collectors.toMap(Quote::getEstimateRequestId, Function.identity()));

    // 💡 (N+1 해결) 받은 견적 수 (quotesReceived)를 한 번에 조회 (Repository에 커스텀 메서드가 필요하다고 가정)
    // ⚠️ 경고: 이 메서드가 Repository에 구현되어 있어야 합니다. (예: JpaRepository는 기본 제공 안함)
    Map<String, Long> quotesCountMap = quoteRepository.countAllByEstimateRequestIdIn(requestIds);

    // 3. 스트림 처리 및 DTO 변환 (Map을 사용하여 O(1) 조회)
    return requests.stream()
        .filter(request -> !submittedQuoteMap.containsKey(request.getId())) // 💡 제출하지 않은 요청만 포함 (O(1) 체크)
        .map(request -> {
          // Map에서 데이터 조회 (O(1))
          User customer = userMap.get(request.getUserId());
          Layout layout = layoutMap.get(request.getLayoutId()); // layoutId가 null일 수 있음

          String customerName = (customer != null) ? customer.getName() : "고객 정보 없음";
          String customerPhone = (customer != null) ? customer.getContact() : null; // 💡 고객 전화번호 추가

          String layoutName = (layout != null) ? layout.getName() : "도면 정보 없음";

          // Map에서 견적 수 조회 (O(1))
          int quotesReceived = quotesCountMap.getOrDefault(request.getId(), 0L).intValue();

          return VendorEstimateListResponse.builder()
              .id(request.getId())
              .layoutId(request.getLayoutId())
              .layoutName(layoutName)
              .pdfUrl(layout != null ? layout.getPdfUrl() : null)
              .imageUrl(layout != null ? layout.getImageUrl() : null)
              .customerName(customerName)
              .customerPhone(customerPhone) // 고객 전화번호 추가
              .moveDate(request.getMoveDate())
              .moveType(request.getMoveType())
              .fromAddress(request.getFromAddress())
              .toAddress(request.getToAddress())
              .fromBuildingInfo(request.getFromBuildingInfo())
              .toBuildingInfo(request.getToBuildingInfo())
              .status(request.getStatus())
              .requestedAt(request.getRequestedAt())
              .volumeInfo(request.getVolumeInfo())
              .additionalRequests(request.getAdditionalRequests())
              .totalVolume(request.getTotalVolume())
              .estimatedTrucks(request.getEstimatedTrucks())
              .distanceKm(request.getDistanceKm())
              .estimatedTravelTime(request.getEstimatedTravelTime())
              .classifiedTags(request.getClassifiedTags())
              .summarizedRequests(request.getSummarizedRequests())
              .requestMethod(request.getRequestMethod())
              .quotesReceived(quotesReceived)
              .build();
        })
        .collect(Collectors.toList());
  }

  /**
   * 파트너가 특정 견적 요청에 견적을 제출합니다.
   * 
   * @param request  견적 제출 DTO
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
        .workersCount(request.getWorkersCount())
        .quotedAt(LocalDateTime.now())
        .build();

    quoteRepository.save(quote);

    // 4. 견적 요청 상태 업데이트 (Dirty Checking 활용)
    if (estimateRequest.getStatus() == EstimateRequest.Status.REQUESTED) {
      estimateRequest.setStatus(EstimateRequest.Status.IN_PROGRESS);
      // 💡 [수정] @Transactional 환경에서 객체 변경은 자동 반영(Dirty Checking)되므로 save 호출을 제거합니다.
      // estimateRequestRepository.save(estimateRequest);
    }

    // 5. 💡 [알림 생성] 견적 요청을 올린 고객에게 알림 전송
    String message = "새로운 견적이 도착했습니다. 지금 확인해보세요!";
    notificationService.createNotification(
        estimateRequest.getUserId(),
        Notification.RecipientRole.USER,
        Notification.NotificationType.NEW_QUOTE_ARRIVED,
        message,
        estimateRequest.getId());
  }

  // --------------------------------------------------------------------------
  // 2. 포트폴리오 관리 (변경 없음)
  // --------------------------------------------------------------------------

  /**
   * [완성] 새로운 포트폴리오를 저장합니다.
   *
   * @param request  포트폴리오 저장 요청 DTO
   * @param vendorId 현재 인증된 파트너 ID
   * @return 저장된 포트폴리오의 응답 DTO
   */
  @Transactional
  public PortfolioResponse savePortfolio(PortfolioSaveRequest request, String vendorId) {
    // ... (변경 없음)
    Portfolio portfolio = Portfolio.builder()
        .vendorId(vendorId) // 인증된 파트너 ID 사용
        .title(request.getTitle())
        .description(request.getDescription())
        .imageUrls(request.getImageUrls())
        .build();

    Portfolio savedPortfolio = portfolioRepository.save(portfolio);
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
    // ... (변경 없음)
    Portfolio portfolio = portfolioRepository.findById(portfolioId)
        .orElseThrow(() -> new NoSuchElementException("포트폴리오 ID를 찾을 수 없습니다: " + portfolioId));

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
    // ... (변경 없음)
    List<Portfolio> portfolios = portfolioRepository.findAllByVendorIdOrderByCreatedAtDesc(vendorId);

    return portfolios.stream()
        .map(PortfolioResponse::of)
        .collect(Collectors.toList());
  }

  /**
   * 포트폴리오 수정
   * 
   * @param portfolioId 수정할 포트폴리오 ID
   * @param request     수정 요청 DTO
   * @param vendorId    현재 로그인한 파트너 ID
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
   * 
   * @param portfolioId 삭제할 포트폴리오 ID
   * @param vendorId    현재 로그인한 파트너 ID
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
    // ... (변경 없음)
    return partnerRepository.countPartnersByCriteria(category, region, search);
  }

  /**
   * 파트너 대시보드에 필요한 핵심 요약 정보를 조회합니다.
   * 💡 [수정] 포트폴리오 조회 및 월 매출 계산 시 N+1 쿼리 및 비효율적인 로직을 개선했습니다.
   *
   * @param vendorId 현재 로그인한 파트너 ID
   * @return VendorDashboardResponse DTO
   */

  @Transactional(readOnly = true)
  public VendorDashboardResponse getDashboardSummary(String vendorId) {

    // 1. 파트너 기본 정보 및 평점/리뷰 정보 조회 (404 처리 포함)
    Partner partner = partnerRepository.findById(vendorId)
        .orElseThrow(() -> new NoSuchElementException("파트너 ID를 찾을 수 없습니다: " + vendorId));

    // 2. 💡 포트폴리오 개수 및 최근 목록 조회 (DB에서 3개만 가져오도록 최적화)
    int portfolioCount = (int) portfolioRepository.countAllByVendorId(vendorId);

    // PageRequest를 사용하여 DB 레벨에서 3개만 조회
    Pageable topThree = PageRequest.of(0, 3, Sort.by(Sort.Direction.DESC, "createdAt"));
    List<PortfolioResponse> recentPortfolios = portfolioRepository
        // ⚠️ findAllByVendorId가 Pageable을 받도록 Repository 인터페이스에 메서드 추가 필요
        .findAllByVendorId(vendorId, topThree).stream()
        .map(PortfolioResponse::of)
        .collect(Collectors.toList());

    // 3. 견적 관련 건수 조회 - 지역 기반으로 수정
    // 파트너의 서비스 지역에 맞는 견적 요청 조회
    List<EstimateRequest> availableRequests;
    String region = partner.getRegion();

    // region이 없고 serviceArea가 있다면 대체 사용
    if ((region == null || region.trim().isEmpty()) && partner.getServiceArea() != null) {
      region = partner.getServiceArea();
    }

    if (region != null && !region.trim().isEmpty()) {
      // 주소 파싱: 시/도 + 구/시 추출
      String[] parts = region.trim().split("\\s+");
      String searchKeyword = parts[0];
      if (parts.length >= 2) {
        searchKeyword += " " + parts[1];
      }
      String regionPattern = "^" + searchKeyword;
      availableRequests = estimateRequestRepository.findAvailableRequestsForVendorByRegion(vendorId, regionPattern);
    } else {
      availableRequests = estimateRequestRepository.findAvailableRequestsForVendor(vendorId);
    }

    // 이미 견적을 제출한 요청 ID 수집
    Set<String> submittedRequestIds = quoteRepository.findAllByVendorIdOrderByQuotedAtDesc(vendorId)
        .stream()
        .map(Quote::getEstimateRequestId)
        .collect(Collectors.toSet());

    // 아직 견적을 제출하지 않은 요청만 필터링
    List<EstimateRequest> newRequests = availableRequests.stream()
        .filter(req -> !submittedRequestIds.contains(req.getId()))
        .collect(Collectors.toList());

    int openEstimateCount = newRequests.size();

    int submittedQuoteCount = (int) quoteRepository.countAllByVendorId(vendorId);

    // 4. 통계 지표 계산 (N+1 쿼리 해결)
    int totalRequests = availableRequests.size();

    // 내가 제출한 모든 견적 조회
    List<Quote> myQuotes = quoteRepository.findAllByVendorIdOrderByQuotedAtDesc(vendorId);

    // N+1 해결을 위해 관련된 EstimateRequest ID를 모두 수집
    Set<String> relatedRequestIds = myQuotes.stream()
        .map(Quote::getEstimateRequestId)
        .collect(Collectors.toSet());

    // EstimateRequest를 배치 조회하여 Map으로 저장
    Map<String, EstimateRequest> requestMap = estimateRequestRepository.findAllById(relatedRequestIds).stream()
        .collect(Collectors.toMap(EstimateRequest::getId, Function.identity()));

    int acceptedQuotes = 0;
    long monthlyRevenue = 0;

    // Map을 사용하여 O(1) 조회
    for (Quote quote : myQuotes) {
      EstimateRequest request = requestMap.get(quote.getEstimateRequestId());
      // request가 존재하고, 상태가 완료(COMPLETED)이며, 최종 낙찰자가 나(vendorId)인 경우
      if (request != null && request.getStatus() == EstimateRequest.Status.COMPLETED
          && vendorId.equals(request.getFinalVendorId())) {
        acceptedQuotes++;
        monthlyRevenue += quote.getQuotePrice();
      }
    }

    // 5. 통계 카드 데이터 생성 (DashboardStat 리스트)
    List<VendorDashboardResponse.DashboardStat> dashboardStats = new ArrayList<>();

    // 신규 견적 요청
    dashboardStats.add(VendorDashboardResponse.DashboardStat.builder()
        .label("신규 견적 요청")
        .value(String.valueOf(openEstimateCount))
        .unit("건")
        .change(openEstimateCount > 0 ? "+2" : "0") // ✅ 조건부 처리
        .trend(openEstimateCount > 0 ? "up" : "down")
        .icon("FileText")
        .color("#6366F1")
        .build());

    // 제출한 견적서
    dashboardStats.add(VendorDashboardResponse.DashboardStat.builder()
        .label("제출한 견적서")
        .value(String.valueOf(submittedQuoteCount))
        .unit("건")
        .change(submittedQuoteCount > 0 ? "+5" : "0") // ✅ 조건부
        .trend(submittedQuoteCount > 0 ? "up" : "down")
        .icon("CheckCircle")
        .color("#10B981")
        .build());

    // 월 매출
    dashboardStats.add(VendorDashboardResponse.DashboardStat.builder()
        .label("월 매출")
        .value(String.format("%.1f", monthlyRevenue / 1_000_000.0))
        .unit("백만원")
        .change(monthlyRevenue > 0 ? "+12%" : "0%") // ✅ 조건부
        .trend(monthlyRevenue > 0 ? "up" : "down")
        .icon("DollarSign")
        .color("#F59E0B")
        .build());

    // 6. 최근 견적 요청 데이터 생성 (아직 견적 제출하지 않은 요청 5개만)
    List<VendorDashboardResponse.RecentRequest> recentRequestsList = new ArrayList<>();

    // newRequests에서 최근 5개만 선택 (이미 제출한 견적 제외됨)
    List<EstimateRequest> recentEstimateRequests = newRequests.stream()
        .limit(5)
        .collect(Collectors.toList());

    // 견적 요청을 RecentRequest DTO로 변환
    for (EstimateRequest req : recentEstimateRequests) {
      String statusLabel;
      String statusColor;

      switch (req.getStatus()) {
        case REQUESTED:
          statusLabel = "신규";
          statusColor = "#6366F1";
          break;
        case IN_PROGRESS:
          statusLabel = "검토중";
          statusColor = "#F59E0B";
          break;
        case COMPLETED:
          statusLabel = "완료";
          statusColor = "#10B981";
          break;
        default:
          statusLabel = "기타";
          statusColor = "#64748B";
      }

      // 요청일로부터 마감 일수 계산
      long daysUntilDeadline = ChronoUnit.DAYS.between(
          LocalDate.now(),
          req.getMoveDate());
      String deadlineText = daysUntilDeadline == 0 ? "오늘"
          : daysUntilDeadline == 1 ? "1일 남음"
              : daysUntilDeadline + "일 남음";

      recentRequestsList.add(VendorDashboardResponse.RecentRequest.builder()
          .id(req.getId())
          .location(req.getFromAddress())
          .date(req.getRequestedAt().format(DateTimeFormatter.ofPattern("yyyy.MM.dd")))
          .status(statusLabel)
          .statusColor(statusColor)
          .moveType(req.getMoveType())
          .size(req.getVolumeInfo() != null ? req.getVolumeInfo() : "미정")
          .deadline(deadlineText)
          .build());
    }

    // 7. VendorDashboardResponse DTO 생성 및 반환
    return VendorDashboardResponse.builder()
        .vendorId(partner.getId())
        .companyName(partner.getName())
        .averageRating(partner.getRating())
        .reviewCount(partner.getReviewCount())
        .portfolioCount(portfolioCount)
        .submittedQuoteCount(submittedQuoteCount)
        .openEstimateCount(openEstimateCount)
        .totalRequests(totalRequests)
        .acceptedQuotes(acceptedQuotes)
        .monthlyRevenue(monthlyRevenue)
        .recentPortfolios(recentPortfolios)
        .stats(dashboardStats) // ✅ 추가
        .recentRequests(recentRequestsList) // ✅ 추가
        .build();
  }

  /**
   * 일반 사용자에게 제공되는 파트너 목록을 동적 필터링, 검색, 정렬하여 조회
   */
  @Transactional(readOnly = true)
  public PartnerPageResponse getFilteredAndSortedPartners(
      String category, String region, String search, String sortKey, String sortDirection, int page, int size) {
    // ... (변경 없음)
    Sort sort;
    if ("recommended".equals(sortKey)) {
      sort = Sort.by(Sort.Direction.DESC, "rating").and(Sort.by(Sort.Direction.DESC, "reviewCount"));
    } else if (sortKey != null && !sortKey.isEmpty()) {
      Sort.Direction direction = "asc".equalsIgnoreCase(sortDirection) ? Sort.Direction.ASC : Sort.Direction.DESC;
      sort = Sort.by(direction, sortKey);
    } else {
      sort = Sort.by(Sort.Direction.DESC, "createdAt");
    }

    log.info(">> Applying Sort: {}", sort);

    Pageable pageable = PageRequest.of(page, size, sort);

    List<Partner> partners = partnerRepository.findPartnersByCriteria(
        category, region, search, pageable);

    List<PartnerResponse> partnerResponses = partners.stream()
        .map(PartnerResponse::of)
        .collect(Collectors.toList());

    long totalCount = partnerRepository.countPartnersByCriteria(category, region, search);

    return PartnerPageResponse.builder()
        .partners(partnerResponses)
        .totalElements(totalCount)
        .build();
  }

  /**
   * 특정 파트너의 상세 정보(기본 정보, 포트폴리오, 리뷰 요약 및 통계)를 조회합니다. (변경 없음)
   *
   * @param vendorId 조회할 파트너 ID (Partner 도메인의 ID와 동일)
   * @return PartnerDetailResponse DTO
   */
  @Transactional(readOnly = true)
  public PartnerDetailResponse getPartnerDetail(String vendorId) {
    // ... (변경 없음)
    Partner partner = partnerRepository.findById(vendorId)
        .orElseThrow(() -> new NoSuchElementException("파트너 ID를 찾을 수 없습니다: " + vendorId));

    List<Portfolio> portfolios = portfolioRepository.findAllByVendorIdOrderByCreatedAtDesc(vendorId);

    List<Review> reviews = reviewRepository.findAllByVendorIdOrderByCreatedAtDesc(vendorId);
    List<Review> recentReviews = reviews.stream().limit(5).collect(Collectors.toList());

    // 💡 디버깅: 리뷰 데이터 확인
    System.out.println("📊 [getPartnerDetail] vendorId: " + vendorId);
    System.out.println("📊 [getPartnerDetail] reviews 개수: " + reviews.size());
    reviews.forEach(r -> System.out
        .println("  - Review ID: " + r.getId() + ", vendorId: " + r.getVendorId() + ", rating: " + r.getRating()));

    Map<Integer, Long> ratingDistribution = reviewRepository.getRatingDistributionByVendorId(vendorId);

    // 💡 디버깅: ratingDistribution 확인
    System.out.println("📊 [getPartnerDetail] ratingDistribution: " + ratingDistribution);

    ratingDistribution.remove(null);

    return PartnerDetailResponse.of(partner, portfolios, recentReviews, ratingDistribution);
  }

  /**
   * 모든 활성 파트너 목록을 조회합니다. (변경 없음)
   *
   * @return 모든 파트너의 기본 정보 목록
   */
  @Transactional(readOnly = true)
  public List<PartnerResponse> getAllPartners() {
    // ... (변경 없음)
    Sort sort = Sort.by(Sort.Direction.DESC, "rating");
    List<Partner> partners = partnerRepository.findAll(sort);

    return partners.stream()
        .map(PartnerResponse::of)
        .collect(Collectors.toList());
  }

  /**
   * 파트너가 제출한 모든 견적 목록을 조회합니다.
   * 💡 [수정] N+1 쿼리 문제를 해결하기 위해 배치 조회(Bulk Fetching)를 적용했습니다.
   *
   * @param vendorId 현재 로그인한 파트너 ID
   * @return 보낸 견적 목록 (최신순)
   */
  @Transactional(readOnly = true)
  public List<SentQuoteResponse> getMySentQuotes(String vendorId) {

    // 1. 파트너가 제출한 모든 견적 조회 (최신순)
    List<Quote> quotes = quoteRepository.findAllByVendorIdOrderByQuotedAtDesc(vendorId);

    // 2. 배치 조회(Bulk Fetching)를 위한 ID 수집 및 데이터 로드
    // EstimateRequest ID 수집
    Set<String> estimateRequestIds = quotes.stream()
        .map(Quote::getEstimateRequestId)
        .collect(Collectors.toSet());

    // 💡 EstimateRequest를 한 번에 조회하여 Map으로 저장
    Map<String, EstimateRequest> requestMap = estimateRequestRepository.findAllById(estimateRequestIds).stream()
        .collect(Collectors.toMap(EstimateRequest::getId, Function.identity()));

    // 고객 ID 및 레이아웃 ID 수집
    Set<String> userIds = requestMap.values().stream()
        .map(EstimateRequest::getUserId)
        .collect(Collectors.toSet());

    Set<String> layoutIds = requestMap.values().stream()
        .map(EstimateRequest::getLayoutId)
        .filter(id -> id != null)
        .collect(Collectors.toSet());

    // 💡 User 및 Layout 정보를 한 번에 조회하여 Map으로 저장
    Map<String, User> userMap = userRepository.findAllById(userIds).stream()
        .collect(Collectors.toMap(User::getId, Function.identity()));

    Map<String, Layout> layoutMap = layoutRepository.findAllById(layoutIds).stream()
        .collect(Collectors.toMap(Layout::getId, Function.identity()));

    // 3. 각 견적에 대한 정보를 Map을 사용하여 조회하고 DTO로 변환
    return quotes.stream()
        .map(quote -> {
          // 견적 요청 정보 조회 (O(1) 조회)
          EstimateRequest estimateRequest = requestMap.get(quote.getEstimateRequestId());

          // EstimateRequest가 없으면 해당 견적은 스킵
          if (estimateRequest == null) {
            return null;
          }

          // 고객 정보 조회 (O(1) 조회)
          User customer = userMap.get(estimateRequest.getUserId());

          // 평면도 정보 조회 (O(1) 조회)
          Layout layout = layoutMap.get(estimateRequest.getLayoutId());

          // DTO로 변환
          return SentQuoteResponse.of(quote, estimateRequest, customer, layout);
        })
        .filter(response -> response != null) // null 제거
        .collect(Collectors.toList());
  }

  // --------------------------------------------------------------------------
  // 4. 💡 [NEW] 파트너 슬로건 최적화
  // --------------------------------------------------------------------------
  /**
   * 파트너의 슬로건과 설명을 Gemini AI를 통해 최적화합니다.
   *
   * @param vendorId       파트너 ID
   * @param originalSlogan 현재 슬로건
   * @param description    파트너 상세 설명
   * @return Gemini AI가 생성한 최적화된 슬로건 (String)
   */
  @Transactional
  public String optimizeVendorSlogan(String vendorId, String originalSlogan, String description) {
    // 1. 파트너 조회 (존재하지 않으면 예외 발생)
    Partner partner = partnerRepository.findById(vendorId)
        .orElseThrow(() -> new NoSuchElementException("파트너를 찾을 수 없습니다: " + vendorId));

    // 2. FastAPI에 전달할 요청 DTO 구성
    SloganOptimizationRequest request = SloganOptimizationRequest.builder()
        .originalSlogan(originalSlogan)
        .description(description)
        .build();

    // 3. FastApiClient를 통해 FastAPI 서버 호출 및 결과 반환
    String optimizedSlogan = fastApiClient.optimizeSlogan(request);

    // 4. 파트너 정보 업데이트
    partner.setGeminiSummary(optimizedSlogan); // setSlogan -> setGeminiSummary
    partnerRepository.save(partner); // 변경된 슬로건 저장

    return optimizedSlogan;
  }
}