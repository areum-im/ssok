package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.client.FastApiClient;
import com.ssok.movequote.ssok.client.MapApiClient;
import com.ssok.movequote.ssok.client.dto.GeminiRequestAnalysisResult;
import com.ssok.movequote.ssok.domain.EstimateRequest;
import com.ssok.movequote.ssok.domain.Notification;
import com.ssok.movequote.ssok.domain.Partner;
import com.ssok.movequote.ssok.domain.Quote;
import com.ssok.movequote.ssok.dto.EstimateRequestResponse;
import com.ssok.movequote.ssok.dto.EstimateRequestSaveRequest;
import com.ssok.movequote.ssok.dto.ReverseAuctionResponse;
import com.ssok.movequote.ssok.dto.DirectQuoteResponse;
import com.ssok.movequote.ssok.repository.EstimateRequestRepository;
import com.ssok.movequote.ssok.repository.LayoutRepository;
import com.ssok.movequote.ssok.repository.PartnerRepository;
import com.ssok.movequote.ssok.repository.QuoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
 import com.ssok.movequote.ssok.client.dto.LayoutAnalysisResult;
 import com.ssok.movequote.ssok.client.dto.MapAnalysisResult;
import java.util.concurrent.ExecutionException; // 💡 import 추가
import java.util.concurrent.CompletableFuture; // 💡 import 추가
import java.util.concurrent.Executor; // 💡 import 추가

import java.time.LocalDateTime;
import java.util.Collections; // 💡 Collections import 추가
import java.util.List;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
public class EstimateRequestService {

  private final EstimateRequestRepository estimateRequestRepository;
  private final LayoutRepository layoutRepository;
  private final QuoteRepository quoteRepository;
  private final NotificationService notificationService; // 💡 알림 서비스 주입
  private final FastApiClient fastApiClient;
  private final MapApiClient mapApiClient;
  private final PartnerRepository partnerRepository; // 💡 파트너 리포지토리 주입
  private final com.ssok.movequote.ssok.repository.UserRepository userRepository; // 💡 사용자 리포지토리 주입

  // 💡 [추가] I/O 전용 스레드 풀 주입
  @Qualifier("apiThreadPoolExecutor")
  private final Executor apiThreadPoolExecutor;

  private void performAnalysis(EstimateRequest request) {

    // 1. 비동기 API 호출 정의 (I/O 전용 스레드 풀 사용)

    // 1.1. FastAPI 호출 (물류 분석)
    CompletableFuture<LayoutAnalysisResult> layoutFuture = CompletableFuture.supplyAsync(() ->
        fastApiClient.analyzeLayout(request.getLayoutId()), apiThreadPoolExecutor
    );

    // 1.2. Map API 호출 (거리 분석)
    CompletableFuture<MapAnalysisResult> mapFuture = CompletableFuture.supplyAsync(() ->
        mapApiClient.calculateDistance(request.getFromAddress(), request.getToAddress()), apiThreadPoolExecutor
    );

    // 1.3. 💡 [수정] FastAPI 호출 (난이도 분석 - AI 대리 역할)
    // GeminiClient 대신 FastApiClient에 새로 정의된 메서드를 사용합니다.
    CompletableFuture<GeminiRequestAnalysisResult> analysisFuture = CompletableFuture.supplyAsync(() ->
        fastApiClient.analyzeRequestComplexity( // 이 메서드는 FastApiClient에 새로 추가되어야 합니다.
            request.getAdditionalRequests(),
            request.getVolumeInfo(),
            request.getFromBuildingInfo(),
            request.getToBuildingInfo()
        ), apiThreadPoolExecutor
    );

    try {
      // 2. 모든 Future가 완료될 때까지 대기
      CompletableFuture.allOf(layoutFuture, mapFuture, analysisFuture).join(); // geminiFuture -> analysisFuture로 이름 변경

      // 3. 결과 추출 및 EstimateRequest 객체 업데이트

      // 3.1. FastAPI 결과 반영
      LayoutAnalysisResult volumeResult = layoutFuture.get();
      request.setTotalVolume(volumeResult.getTotalVolume());
      request.setEstimatedTrucks(volumeResult.getEstimatedTrucks());

      // 3.2. Map API 결과 반영
      MapAnalysisResult mapResult = mapFuture.get();
      request.setDistanceKm(mapResult.getDistanceKm());
      request.setEstimatedTravelTime(mapResult.getEstimatedTravelTime());

      // 3.3. 💡 [수정] AI 분석 결과 반영 (Gemini DTO 이름은 유지)
      GeminiRequestAnalysisResult analysisResult = analysisFuture.get();
      request.setClassifiedTags(analysisResult.getClassifiedTags());
      request.setSummarizedRequests(analysisResult.getSummarizedRequests());

    } catch (InterruptedException | ExecutionException e) {
      // ... (기존 예외 처리 로직 유지)
      throw new RuntimeException("병렬 API 분석 결과 추출 중 오류가 발생했습니다.", e);
    }
  }

  // EstimateRequestService.java

  @Transactional
  public EstimateRequestResponse createEstimateRequest(EstimateRequestSaveRequest request, String userId) {
    // 1. DTO에서 필요한 값 추출
    EstimateRequest.RequestMethod method = request.getRequestMethod();
    List<String> designatedVendors = request.getDesignatedVendorIds();

    // 2. 요청 방식에 따른 designatedVendorIds 처리 및 유효성 검증 (로직 생략)
    List<String> finalVendorIds = processDesignatedVendors(method, designatedVendors);

    // 3. EstimateRequest 도메인 객체 생성 및 초기 상태 설정
    EstimateRequest newRequest = EstimateRequest.builder()
        .userId(userId)
        .layoutId(request.getLayoutId())
        .moveDate(request.getMoveDate())
        .fromAddress(request.getFromAddress())
        .toAddress(request.getToAddress())
        .additionalRequests(request.getAdditionalRequests())
        .volumeInfo(request.getVolumeInfo())
        .fromBuildingInfo(request.getFromBuildingInfo())
        .toBuildingInfo(request.getToBuildingInfo())
        .requestMethod(method)
        .designatedVendorIds(finalVendorIds)
        .status(EstimateRequest.Status.REQUESTED)
        .requestedAt(LocalDateTime.now())
        .build();

    // 4. 초기 저장: ID를 확보하고 DB에 기본 요청 정보를 저장합니다.
    EstimateRequest savedRequest = estimateRequestRepository.save(newRequest);

    // 5. AI/API 오케스트레이션 수행 및 DB 업데이트
    try {
      // 5.1. 오케스트레이션 실행 (병렬 API 호출 및 request 객체에 결과 반영)
      performAnalysis(savedRequest);

      // 5.2. 분석 결과가 반영된 최종 데이터 저장 (업데이트)
      savedRequest = estimateRequestRepository.save(savedRequest);

    } catch (Exception e) {
      throw new RuntimeException("견적 요청 데이터 분석 중 오류가 발생했습니다. (롤백)", e);
    }

    final String requestId = savedRequest.getId();

    // 6. 알림 생성 로직 (기존 로직 유지)
    if (method == EstimateRequest.RequestMethod.DIRECT) {
      String message = "회원님을 지목한 새로운 견적 요청이 도착했습니다.";
      finalVendorIds.forEach(vendorId ->
          notificationService.createNotification(
              vendorId,
              Notification.RecipientRole.VENDOR,
              Notification.NotificationType.DESIGNATED_REQUEST,
              message,
              requestId
          )
      );
    } else if (method == EstimateRequest.RequestMethod.AUCTION) {
      String message = "새로운 공개 견적 요청이 등록되었습니다.";
      List<Partner> allPartners = partnerRepository.findAll();
      allPartners.forEach(partner ->
          notificationService.createNotification(
              partner.getId(),
              Notification.RecipientRole.VENDOR,
              Notification.NotificationType.NEW_ESTIMATE_REQUEST,
              message,
              requestId
          )
      );
    }

    // 7. 응답 DTO 반환
    return EstimateRequestResponse.of(savedRequest);
  }





  /**
   * 💡 [추가된 내부 로직] 요청 방식에 따라 designatedVendorIds를 검증하고 정리합니다.
   */
  private List<String> processDesignatedVendors(
      EstimateRequest.RequestMethod method, List<String> designatedVendorIds) {

    if (method == null) {
      throw new IllegalArgumentException("견적 요청 방식(requestMethod)은 필수 항목입니다.");
    }

    if (method == EstimateRequest.RequestMethod.DIRECT) {
      // DIRECT 요청 시: ID가 반드시 존재해야 함
      if (designatedVendorIds == null || designatedVendorIds.isEmpty()) {
        throw new IllegalArgumentException("지정 파트너 요청(DIRECT) 시에는 파트너 ID가 1개 이상 필요합니다.");
      }
      // 빈 문자열 제거 후 반환 (trimming/validation은 DTO에서 처리 권장하나, 여기서는 필터링만)
      return designatedVendorIds.stream()
          .filter(id -> id != null && !id.isBlank())
          .collect(Collectors.toList());

    } else if (method == EstimateRequest.RequestMethod.AUCTION) {
      // AUCTION 요청 시: designatedVendorIds는 무시하고 빈 리스트로 저장 (DB에 저장할 때 깔끔하게)
      return Collections.emptyList();

    } else {
      // 이 코드는 Enum 사용으로 도달하기 어렵지만 안전장치로 유지
      throw new IllegalArgumentException("유효하지 않은 견적 요청 방식입니다.");
    }
  }


  // --------------------------------------------------------------------------
  // 2. 견적 요청 조회/액션 (기존 로직 유지)
  // --------------------------------------------------------------------------

  /**
   * 특정 사용자의 모든 견적 요청 목록을 조회합니다 (마이페이지 대시보드 리스트).
   * (기존 로직 유지)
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
   * (기존 로직 유지)
   */
  @Transactional(readOnly = true)
  public EstimateRequestResponse getRequestDetail(String requestId, String userId) {

    EstimateRequest request = estimateRequestRepository.findById(requestId)
        .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

    if (!request.getUserId().equals(userId)) {
      throw new AccessDeniedException("해당 견적 요청에 접근할 권한이 없습니다.");
    }

    return EstimateRequestResponse.of(request);
  }

  /**
   * 사용자가 자신의 견적 요청을 취소합니다.
   * (기존 로직 유지)
   */
  @Transactional
  public void cancelRequest(String requestId, String userId) {
    EstimateRequest request = estimateRequestRepository.findById(requestId)
        .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

    if (!request.getUserId().equals(userId)) {
      throw new AccessDeniedException("해당 견적 요청을 취소할 권한이 없습니다.");
    }

    if (request.getStatus() == EstimateRequest.Status.SELECTED ||
        request.getStatus() == EstimateRequest.Status.CANCELED) {
      throw new IllegalStateException("이미 낙찰되었거나 취소된 견적 요청은 취소할 수 없습니다.");
    }

    request.setStatus(EstimateRequest.Status.CANCELED);
    estimateRequestRepository.save(request);
  }

  /**
   * 사용자가 특정 견적을 선택하여 프로젝트를 확정(낙찰)합니다.
   * (기존 로직 유지)
   */
  @Transactional
  public void selectQuote(String requestId, String quoteId, String userId) {
    EstimateRequest request = estimateRequestRepository.findById(requestId)
        .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

    if (!request.getUserId().equals(userId)) {
      throw new AccessDeniedException("해당 견적 요청에 대한 선택 권한이 없습니다.");
    }

    if (request.getStatus() == EstimateRequest.Status.SELECTED ||
        request.getStatus() == EstimateRequest.Status.CANCELED) {
      throw new IllegalStateException("해당 견적 요청은 이미 낙찰 또는 취소되어 선택할 수 없습니다.");
    }

    Quote selectedQuote = quoteRepository.findById(quoteId)
        .orElseThrow(() -> new NoSuchElementException("선택된 견적을 찾을 수 없습니다: " + quoteId));

    if (!selectedQuote.getEstimateRequestId().equals(requestId)) {
      throw new IllegalArgumentException("선택된 견적이 해당 요청에 속하지 않습니다.");
    }

    // EstimateRequest에 낙찰 정보 기록 및 상태 업데이트
    request.setStatus(EstimateRequest.Status.SELECTED);
    request.setSelectedQuoteId(quoteId);
    request.setFinalVendorId(selectedQuote.getVendorId());

    estimateRequestRepository.save(request);

    // 💡 [알림 생성] 견적이 채택된 파트너에게 알림 전송
    String message = "회원님의 견적이 채택되었습니다! 고객과 상세 일정을 조율하세요.";
    notificationService.createNotification(
        selectedQuote.getVendorId(),
        Notification.RecipientRole.VENDOR,
        Notification.NotificationType.QUOTE_SUCCESS,
        message,
        request.getId()
    );
  }

  // --------------------------------------------------------------------------
  // 3. 💡 [NEW] 견적 목록 조회 (Quote + Partner + Vendor 정보 조합)
  // --------------------------------------------------------------------------

  /**
   * 특정 견적 요청에 대해 파트너들이 제출한 견적 목록을 조회합니다.
   * Quote, Partner, Vendor(User) 정보를 조합하여 QuoteResponse 리스트로 반환합니다.
   *
   * @param requestId 견적 요청 ID
   * @param userId 요청한 사용자 ID (권한 검증용)
   * @return QuoteResponse 리스트
   */
  @Transactional(readOnly = true)
  public List<com.ssok.movequote.ssok.dto.QuoteResponse> getQuotesForRequest(String requestId, String userId) {
    // 1. 견적 요청 존재 및 권한 검증
    EstimateRequest request = estimateRequestRepository.findById(requestId)
        .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

    if (!request.getUserId().equals(userId)) {
      throw new AccessDeniedException("해당 견적 요청에 접근할 권한이 없습니다.");
    }

    // 2. 해당 견적 요청에 대한 모든 Quote 조회
    List<Quote> quotes = quoteRepository.findAllByEstimateRequestId(requestId);

    // 3. 각 Quote에 대해 Partner와 Vendor(User) 정보를 조합하여 QuoteResponse 생성
    return quotes.stream()
        .map(quote -> {
          // Partner 정보 조회 (vendorId로)
          Partner partner = partnerRepository.findById(quote.getVendorId()).orElse(null);

          // Vendor(User) 정보 조회
          com.ssok.movequote.ssok.domain.User vendor = userRepository.findById(quote.getVendorId()).orElse(null);

          return com.ssok.movequote.ssok.dto.QuoteResponse.of(quote, partner, vendor);
        })
        .collect(Collectors.toList());
  }

  // --------------------------------------------------------------------------
  // 4. 💡 [NEW] 마이페이지 견적 현황 조회
  // --------------------------------------------------------------------------

  /**
   * 사용자의 모든 역경매 견적 목록을 조회합니다.
   */
  @Transactional(readOnly = true)
  public List<ReverseAuctionResponse> getReverseAuctionsForUser(String userId) {
    List<EstimateRequest> auctionRequests = estimateRequestRepository
        .findAllByUserIdAndRequestMethod(userId, EstimateRequest.RequestMethod.AUCTION);

    return auctionRequests.stream().map(request -> {
      List<Quote> quotes = quoteRepository.findAllByEstimateRequestId(request.getId());
      List<ReverseAuctionResponse.QuoteDetail> quoteDetails = quotes.stream().map(quote -> {
        Partner partner = partnerRepository.findById(quote.getVendorId()).orElse(null);
        // TODO: Partner, User 정보에서 필요한 값들 매핑
        return ReverseAuctionResponse.QuoteDetail.builder()
            .id(quote.getId())
            .companyName(partner != null ? partner.getName() : "알 수 없는 업체")
            .amount(quote.getQuotePrice())
            .createdAt(quote.getQuotedAt().toString())
            .status(ReverseAuctionResponse.QuoteStatus.PENDING) // TODO: 실제 상태 매핑
            .rating(partner != null ? partner.getRating() : 0)
            .reviewCount(partner != null ? partner.getReviewCount() : 0)
            // TODO: 나머지 필드들 채우기
            .build();
      }).collect(Collectors.toList());

      return ReverseAuctionResponse.builder()
          .id(request.getId())
          .designName(layoutRepository.findById(request.getLayoutId()).map(com.ssok.movequote.ssok.domain.Layout::getName).orElse("알 수 없는 도면"))
          .createdAt(request.getRequestedAt().toString())
          .quotesReceived(quotes.size())
          .status(request.getStatus())
          .quotes(quoteDetails)
          .build();
    }).collect(Collectors.toList());
  }

  /**
   * 사용자의 모든 직접 선택 견적 목록을 조회합니다.
   */
  @Transactional(readOnly = true)
  public List<DirectQuoteResponse> getDirectQuotesForUser(String userId) {
    List<EstimateRequest> directRequests = estimateRequestRepository
        .findAllByUserIdAndRequestMethod(userId, EstimateRequest.RequestMethod.DIRECT);

    // 직접 선택은 요청 하나당 견적도 하나(또는 0개)인 경우가 많음
    return directRequests.stream().flatMap(request -> {
      List<Quote> quotes = quoteRepository.findAllByEstimateRequestId(request.getId());
      if (quotes.isEmpty()) {
        // 아직 견적이 없는 경우
        // TODO: 지정된 파트너 정보를 기반으로 응답을 구성할지 결정
        return Stream.of(DirectQuoteResponse.builder()
            .id(request.getId()) // 임시로 요청 ID 사용
            .designName(layoutRepository.findById(request.getLayoutId()).map(com.ssok.movequote.ssok.domain.Layout::getName).orElse("알 수 없는 도면"))
            .companyName("응답 대기중") // TODO: 지정 파트너 이름 표시
            .createdAt(request.getRequestedAt().toString())
            .status(request.getStatus())
            .build());
      }
      return quotes.stream().map(quote -> {
        Partner partner = partnerRepository.findById(quote.getVendorId()).orElse(null);
        // TODO: Partner, User 정보에서 필요한 값들 매핑
        return DirectQuoteResponse.builder()
            .id(quote.getId())
            .designName(layoutRepository.findById(request.getLayoutId()).map(com.ssok.movequote.ssok.domain.Layout::getName).orElse("알 수 없는 도면"))
            .companyName(partner != null ? partner.getName() : "알 수 없는 업체")
            .createdAt(quote.getQuotedAt().toString())
            .amount(quote.getQuotePrice())
            .status(request.getStatus())
            .rating(partner != null ? partner.getRating() : 0)
            .reviewCount(partner != null ? partner.getReviewCount() : 0)
            // TODO: 나머지 필드들 채우기
            .build();
      });
    }).collect(Collectors.toList());
  }
}