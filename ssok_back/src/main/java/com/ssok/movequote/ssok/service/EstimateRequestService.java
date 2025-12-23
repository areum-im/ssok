package com.ssok.movequote.ssok.service;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssok.movequote.ssok.client.FastApiClient;
import com.ssok.movequote.ssok.client.MapApiClient;
import com.ssok.movequote.ssok.client.dto.ComplexityAnalysisRequest;
import com.ssok.movequote.ssok.client.dto.GeminiRequestAnalysisResult;
import com.ssok.movequote.ssok.client.dto.LayoutAnalysisResult;
import com.ssok.movequote.ssok.client.dto.LogisticsAnalysisRequest;
import com.ssok.movequote.ssok.client.dto.MapAnalysisResult;
import com.ssok.movequote.ssok.client.dto.MapValidatedAddress;
import com.ssok.movequote.ssok.client.dto.PriceAnalysisRequest;
import com.ssok.movequote.ssok.domain.EstimateRequest;
import com.ssok.movequote.ssok.domain.Layout;
import com.ssok.movequote.ssok.domain.Notification;
import com.ssok.movequote.ssok.domain.Partner;
import com.ssok.movequote.ssok.domain.Quote;
import com.ssok.movequote.ssok.dto.DirectQuoteResponse;
import com.ssok.movequote.ssok.dto.EstimateRequestResponse;
import com.ssok.movequote.ssok.dto.EstimateRequestSaveRequest;
import com.ssok.movequote.ssok.dto.ReverseAuctionResponse;
import com.ssok.movequote.ssok.repository.EstimateRequestRepository;
import com.ssok.movequote.ssok.repository.LayoutRepository;
import com.ssok.movequote.ssok.repository.PartnerRepository;
import com.ssok.movequote.ssok.repository.QuoteRepository;
import com.ssok.movequote.ssok.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class EstimateRequestService {

    private final EstimateRequestRepository estimateRequestRepository;
    private final LayoutRepository layoutRepository;
    private final PartnerRepository partnerRepository;
    private final QuoteRepository quoteRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final FastApiClient fastApiClient;
    private final MapApiClient mapApiClient;
    private final ObjectMapper objectMapper;
    private final FloorPlanService floorPlanService; // 도면 저장용
    private final com.ssok.movequote.ssok.repository.ReviewRepository reviewRepository; // 💡 리뷰 조회용 추가

    private void performAnalysis(EstimateRequest request) {
        // 0. Layout ID 유효성 검사
        boolean hasLayout = request.getLayoutId() != null && !request.getLayoutId().trim().isEmpty();

        // 1. Layout Data Preparation
        Map<String, Object> finalRawLayoutData = Collections.emptyMap();
        if (hasLayout) {
            Layout layout = layoutRepository.findById(request.getLayoutId())
                    .orElseThrow(() -> new NoSuchElementException("Layout not found: " + request.getLayoutId()));

            try {
                if (layout.getLayoutData() != null) {
                    finalRawLayoutData = objectMapper.readValue(layout.getLayoutData(), Map.class);
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
        final Map<String, Object> layoutDataForApi = finalRawLayoutData; // effectively final for lambda

        // 2. Async API Calls
        CompletableFuture<LayoutAnalysisResult> layoutFuture = null;
        if (hasLayout) {
            layoutFuture = CompletableFuture
                    .supplyAsync(() -> fastApiClient.analyzeLayout(LogisticsAnalysisRequest.builder()
                            .layoutId(request.getLayoutId())
                            .rawLayoutData(layoutDataForApi)
                            // 💡 [수정] 프론트엔드에서 계산된 박스 부피 전달
                            .additionalVolume(request.getTotalVolume() != null ? request.getTotalVolume() : 0.0)
                            .build()));
        }

        // 2.1. 주소 지오코딩 (출발지)
        CompletableFuture<MapValidatedAddress> fromAddressGeocodeFuture = CompletableFuture
                .supplyAsync(() -> mapApiClient.geocodeAddress(request.getFromAddress()));

        // 2.2. 주소 지오코딩 (도착지)
        CompletableFuture<MapValidatedAddress> toAddressGeocodeFuture = CompletableFuture
                .supplyAsync(() -> mapApiClient.geocodeAddress(request.getToAddress()));

        // 2.3. 거리 계산 (지오코딩 결과가 나온 후 실행)
        CompletableFuture<MapAnalysisResult> mapFuture = fromAddressGeocodeFuture.thenCombine(toAddressGeocodeFuture,
                (fromValidated, toValidated) -> {
                    return mapApiClient.calculateDistance(fromValidated, toValidated);
                });

        CompletableFuture<GeminiRequestAnalysisResult> analysisFuture = CompletableFuture
                .supplyAsync(() -> fastApiClient.analyzeRequestComplexity(ComplexityAnalysisRequest.builder()
                        .additionalRequests(request.getAdditionalRequests())
                        .volumeInfo(request.getVolumeInfo())
                        .moveType(request.getMoveType()) // 이사 유형 전달
                        .fromBuildingInfo(request.getFromBuildingInfo())
                        .toBuildingInfo(request.getToBuildingInfo())
                        .build()));

        try {
            // 3. 결과 추출 및 EstimateRequest 객체 업데이트

            // 3.1. FastAPI 결과 반영 (레이아웃이 있을 때만)
            if (layoutFuture != null) {
                LayoutAnalysisResult volumeResult = layoutFuture.get();
                // 💡 [수정] AI 분석 결과가 유효한 경우(0보다 큰 경우)에만 덮어쓰기 수행
                // 에러 등으로 인해 0이 반환되면 프론트엔드에서 보낸 값을 보존함
                if (volumeResult.getTotalVolume() != null && volumeResult.getTotalVolume() > 0.001) {
                    request.setTotalVolume(volumeResult.getTotalVolume());
                }

                if (volumeResult.getEstimatedTrucks() != null && !volumeResult.getEstimatedTrucks().isEmpty()
                        && !volumeResult.getEstimatedTrucks().equals("짐 없음")) {
                    request.setEstimatedTrucks(volumeResult.getEstimatedTrucks());
                }
            } else {
                // 레이아웃이 없는 경우: 프론트엔드에서 계산된 estimatedTrucks 값을 유지합니다.
                // 필요한 경우 여기서 로그를 남기거나 추가 처리를 할 수 있습니다.
                // System.out.println("No layout provided. Keeping existing estimatedTrucks: " +
                // request.getEstimatedTrucks());
            }

            // 3.2. Map API 지오코딩 및 거리 계산 결과 반영
            MapValidatedAddress fromValidatedAddress = fromAddressGeocodeFuture.get();
            MapValidatedAddress toValidatedAddress = toAddressGeocodeFuture.get();

            // 💡 [수정] 컴파일 에러 수정: 'from' 대신 'fromValidatedAddress' 사용
            request.setFromValidatedAddress(fromValidatedAddress);
            request.setToValidatedAddress(toValidatedAddress);

            MapAnalysisResult mapResult = mapFuture.get();
            // 💡 getDistanceKm()가 MapAnalysisResult에 정의되어 있다고 가정합니다.
            request.setDistanceKm(mapResult.getDistanceKm());
            request.setEstimatedTravelTime(mapResult.getEstimatedTravelTime());

            // 3.3. AI 분석 결과 반영 (Gemini DTO 이름은 유지)
            GeminiRequestAnalysisResult analysisResult = analysisFuture.get();
            request.setClassifiedTags(analysisResult.getClassifiedTags());
            request.setSummarizedRequests(analysisResult.getSummarizedRequests());

        } catch (InterruptedException
                | ExecutionException e) {
            // ... (기존 예외 처리 로직 유지)
            throw new RuntimeException("병렬 API 분석 결과 추출 중 오류가 발생했습니다.", e);
        }
    }

    @Transactional
    public EstimateRequestResponse createEstimateRequest(EstimateRequestSaveRequest request, String userId) {
        // 1. DTO에서 필요한 값 추출
        EstimateRequest.RequestMethod method = request.getRequestMethod();
        List<String> designatedVendors = request.getDesignatedVendorIds();

        // 2. 요청 방식에 따른 designatedVendors 처리 및 유효성 검증 (로직 생략)
        List<String> finalVendorIds = processDesignatedVendors(method, designatedVendors);

        // 3. EstimateRequest 도메인 객체 생성 및 초기 상태 설정
        EstimateRequest newRequest = EstimateRequest.builder().userId(userId).layoutId(request.getLayoutId())
                .moveDate(request.getMoveDate()).fromAddress(request.getFromAddress()).toAddress(request.getToAddress())
                .moveType(request.getMoveType()) // 💡 추가: 이사 유형 매핑
                .additionalRequests(request.getAdditionalRequests()).volumeInfo(request.getVolumeInfo())
                .fromBuildingInfo(request.getFromBuildingInfo()).toBuildingInfo(request.getToBuildingInfo())
                .estimatedTrucks(request.getEstimatedTrucks()) // 💡 DTO에서 매핑
                .totalVolume(request.getTotalVolume() != null ? request.getTotalVolume() : 0.0) // 💡 DTO에서 매핑
                .requestMethod(method).designatedVendorIds(finalVendorIds).status(EstimateRequest.Status.REQUESTED)
                .requestedAt(LocalDateTime.now()).build();

        // 4. 초기 저장: ID를 확보하고 DB에 기본 요청 정보를 저장합니다.
        EstimateRequest savedRequest = estimateRequestRepository.save(newRequest);

        // 5. AI/API 오케스트레이션 수행 및 DB 업데이트
        try {
            // 5.1. 오케스트레이션 실행 (병렬 API 호출 및 request 객체에 결과 반영)
            performAnalysis(savedRequest);

            // 5.2. 분석 결과가 반영된 최종 데이터 저장 (업데이트)
            savedRequest = estimateRequestRepository.save(savedRequest);

        } catch (Exception e) {
            // 💡 [수정] AI/API 분석 실패 시에도 견적 요청은 정상적으로 저장되도록 예외를 무시하고 로그만 남깁니다.
            System.err.println("견적 요청 데이터 분석 중 오류가 발생했습니다. (분석 결과 없이 저장됨)");
            e.printStackTrace();
            // throw new RuntimeException("견적 요청 데이터 분석 중 오류가 발생했습니다. (롤백)", e);
        }

        final String requestId = savedRequest.getId();

        // 6. 알림 생성 로직 (기존 로직 유지)
        if (method == EstimateRequest.RequestMethod.DIRECT) {
            String message = "회원님을 지목한 새로운 견적 요청이 도착했습니다.";
            finalVendorIds.forEach(vendorId -> notificationService.createNotification(vendorId,
                    Notification.RecipientRole.VENDOR, Notification.NotificationType.DESIGNATED_REQUEST, message,
                    requestId));
        } else if (method == EstimateRequest.RequestMethod.AUCTION) {
            // [수정] 지역 기반 매칭 로직 추가
            String message = "새로운 공개 견적 요청이 등록되었습니다.";

            // 1. 견적 요청의 출발지/도착지에서 지역 추출
            String fromRegion = extractRegionFromAddress(savedRequest.getFromAddress());
            String toRegion = extractRegionFromAddress(savedRequest.getToAddress());

            log.info("견적 요청 지역 추출: 출발지={}, 도착지={}", fromRegion, toRegion);

            // 2. 해당 지역을 서비스하는 파트너만 조회
            List<Partner> matchedPartners = new java.util.ArrayList<>();

            // 출발지 지역 파트너 추가
            if (!fromRegion.isEmpty()) {
                List<Partner> fromPartners = partnerRepository.findByRegionStartingWithAndIsActiveTrue(fromRegion);
                matchedPartners.addAll(fromPartners);
                log.info("출발지({}) 파트너 {}명 매칭", fromRegion, fromPartners.size());
            }

            // 도착지 지역 파트너 추가
            if (!toRegion.isEmpty() && !toRegion.equals(fromRegion)) {
                List<Partner> toPartners = partnerRepository.findByRegionStartingWithAndIsActiveTrue(toRegion);
                matchedPartners.addAll(toPartners);
                log.info("도착지({}) 파트너 {}명 매칭", toRegion, toPartners.size());
            }

            // 3. 중복 제거 및 알림 전송
            matchedPartners.stream()
                    .distinct() // 중복 파트너 제거
                    .forEach(partner -> {
                        notificationService.createNotification(
                                partner.getId(),
                                Notification.RecipientRole.VENDOR,
                                Notification.NotificationType.NEW_ESTIMATE_REQUEST,
                                message,
                                requestId);
                        log.info("알림 전송: 파트너={}, 지역={}", partner.getName(), partner.getRegion());
                    });

            log.info("총 {}명의 파트너에게 알림 전송 완료", matchedPartners.stream().distinct().count());
        }

        // 6.5. 💡 [NEW] 도면 데이터 자동 저장 (크라우드소싱)
        try {
            saveFloorPlanFromRequest(savedRequest, userId);
        } catch (Exception e) {
            // 도면 저장 실패해도 견적 요청은 정상 처리
            System.err.println("도면 자동 저장 실패 (무시): " + e.getMessage());
            e.printStackTrace();
        }

        // 7. 응답 DTO 반환
        return EstimateRequestResponse.of(savedRequest);
    }

    /**
     * 💡 [NEW] 견적 요청으로부터 도면 데이터를 추출하여 자동 저장
     */
    private void saveFloorPlanFromRequest(EstimateRequest request, String userId) {
        // Layout이 없으면 저장하지 않음
        if (request.getLayoutId() == null || request.getLayoutId().trim().isEmpty()) {
            log.info("Layout ID가 없어 도면 저장을 건너뜁니다.");
            return;
        }

        // 도착지 주소가 없으면 저장하지 않음
        if (request.getToAddress() == null || request.getToAddress().trim().isEmpty()) {
            log.info("도착지 주소가 없어 도면 저장을 건너뜁니다.");
            return;
        }

        // 좌표 정보가 없으면 저장하지 않음
        if (request.getToValidatedAddress() == null) {
            log.info("좌표 정보가 없어 도면 저장을 건너뜁니다.");
            return;
        }

        try {
            // Layout 조회
            Layout layout = layoutRepository.findById(request.getLayoutId()).orElse(null);
            if (layout == null) {
                log.warn("Layout을 찾을 수 없습니다: {}", request.getLayoutId());
                return;
            }

            // 건물명 추출 (도착지 주소에서)
            String buildingName = extractBuildingName(request.getToAddress());

            // FloorPlanSaveRequest 생성
            com.ssok.movequote.ssok.dto.FloorPlanSaveRequest floorPlanRequest = com.ssok.movequote.ssok.dto.FloorPlanSaveRequest
                    .builder()
                    .buildingName(buildingName)
                    .roadAddress(request.getToAddress())
                    .jibunAddress(null) // MapValidatedAddress에 jibunAddress 없음
                    .floorPlanImageUrl(layout.getImageUrl()) // Layout의 이미지 URL
                    .structure(null) // 구조 정보는 나중에 추가 가능
                    .layoutId(request.getLayoutId())
                    .floor(request.getToBuildingInfo() != null ? request.getToBuildingInfo().getFloor() : null)
                    .area(request.getTotalVolume()) // 부피를 면적 대용으로 사용
                    .buildingType(extractBuildingType(request.getToAddress()))
                    .roomType(request.getMoveType()) // 이사 유형을 방 타입 대용으로
                    .latitude(request.getToValidatedAddress().getLatitude())
                    .longitude(request.getToValidatedAddress().getLongitude())
                    .estimateRequestId(request.getId())
                    .build();

            // 도면 저장 (중복 체크 포함)
            floorPlanService.saveFloorPlan(floorPlanRequest, userId);
            log.info("✅ 도면 자동 저장 성공: buildingName={}, address={}", buildingName, request.getToAddress());

        } catch (Exception e) {
            log.error("도면 자동 저장 중 오류: {}", e.getMessage());
            throw e;
        }
    }

    /**
     * 주소에서 건물명 추출 (간단한 로직)
     */
    private String extractBuildingName(String address) {
        if (address == null)
            return "알 수 없는 건물";

        // 아파트, 빌라, 오피스텔 등의 키워드 찾기
        String[] keywords = { "아파트", "빌라", "오피스텔", "주택", "타운", "하우스", "맨션" };
        for (String keyword : keywords) {
            int index = address.indexOf(keyword);
            if (index > 0) {
                // 키워드 앞의 단어 추출 (예: "래미안아파트" -> "래미안")
                String[] parts = address.substring(0, index + keyword.length()).split(" ");
                if (parts.length > 0) {
                    return parts[parts.length - 1];
                }
            }
        }

        // 키워드가 없으면 마지막 단어 사용
        String[] parts = address.split(" ");
        return parts.length > 0 ? parts[parts.length - 1] : "알 수 없는 건물";
    }

    /**
     * 주소에서 건물 타입 추출
     */
    private String extractBuildingType(String address) {
        if (address == null)
            return null;

        if (address.contains("아파트"))
            return "아파트";
        if (address.contains("빌라"))
            return "빌라";
        if (address.contains("오피스텔"))
            return "오피스텔";
        if (address.contains("주택"))
            return "주택";

        return null;
    }

    /**
     * 💡 [추가된 내부 로직] 요청 방식에 따라 designatedVendorsIds를 검증하고 정리합니다.
     */
    private List<String> processDesignatedVendors(EstimateRequest.RequestMethod method,
            List<String> designatedVendorIds) { // designatedVendorsIds -> designatedVendorIds

        if (method == null) {
            throw new IllegalArgumentException("견적 요청 방식(requestMethod)은 필수 항목입니다.");
        }

        if (method == EstimateRequest.RequestMethod.DIRECT) {
            // DIRECT 요청 시: ID가 반드시 존재해야 함
            if (designatedVendorIds == null || designatedVendorIds.isEmpty()) {
                throw new IllegalArgumentException("지정 파트너 요청(DIRECT) 시에는 파트너 ID가 1개 이상 필요합니다.");
            }
            // 빈 문자열 제거 후 반환 (trimming/validation은 DTO에서 처리 권장하나, 여기서는 필터링만)
            return designatedVendorIds.stream().filter(id -> id != null && !id.isBlank()).collect(Collectors.toList());

        } else if (method == EstimateRequest.RequestMethod.AUCTION) {
            // AUCTION 요청 시: designatedVendorsIds는 무시하고 빈 리스트로 저장 (DB에 저장할 때 깔끔하게)
            return Collections.emptyList();

        } else {
            // 이 코드는 Enum 사용으로 도달하기 어렵지만 안전장치로 유지
            throw new IllegalArgumentException("유효하지 않은 견적 요청 방식입니다.");
        }
    }

    // --------------------------------------------------------------------------
    // 💡 [NEW] 견적 금액 적정성 분석
    // --------------------------------------------------------------------------
    /**
     * 파트너가 제시한 견적 금액의 적정성을 Gemini AI를 통해 분석합니다.
     *
     * @param quoteId 분석할 견적 ID
     * @param userId   요청한 사용자 ID (권한 검증용)
     * @return Gemini AI가 생성한 적정성 분석 코멘트 (String)
     */
    @Transactional(readOnly = true)
    public String analyzeQuotePriceAdequacy(String quoteId, String userId) {
        // 1. 견적 조회 및 권한 검증
        Quote quote = quoteRepository.findById(quoteId)
                .orElseThrow(() -> new NoSuchElementException("견적을 찾을 수 없습니다: " + quoteId));

        // 견적 요청의 소유자만 적정성 분석을 요청할 수 있다고 가정
        // 실제로는 파트너가 자신의 견적을 분석할 수도 있으므로 정책에 따라 변경될 수 있음
        EstimateRequest estimateRequest = estimateRequestRepository.findById(quote.getEstimateRequestId())
                .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + quote.getEstimateRequestId()));

        if (!estimateRequest.getUserId().equals(userId)) {
            throw new AccessDeniedException("해당 견적에 대한 적정성 분석 권한이 없습니다.");
        }

        // 2. FastAPI에 전달할 요청 DTO 구성
        PriceAnalysisRequest request = PriceAnalysisRequest.builder()
                .quotePrice(quote.getQuotePrice())
                .totalVolume(estimateRequest.getTotalVolume())
                .distanceKm(estimateRequest.getDistanceKm())
                .classifiedTags(estimateRequest.getClassifiedTags())
                .build();

        // 3. FastApiClient를 통해 FastAPI 서버 호출 및 결과 반환
        return fastApiClient.analyzePriceAdequacy(request);
    }

    // --------------------------------------------------------------------------
    // 2. 견적 요청 조회/액션 (기존 로직 유지)
    // --------------------------------------------------------------------------
    /**
     * 특정 사용자의 모든 견적 요청 목록을 조회합니다 (마이페이지 대시보드 리스트). (기존 로직 유지)
     */
    @Transactional(readOnly = true)
    public List<EstimateRequestResponse> getMyRequests(String userId) {
        List<EstimateRequest> requests = estimateRequestRepository.findAllByUserIdOrderByRequestedAtDesc(userId);

        return requests.stream().map(EstimateRequestResponse::of).collect(Collectors.toList());
    }

    /**
     * 특정 견적 요청 상세 정보를 조회하고 접근 권한을 검증합니다. (기존 로직 유지)
     */
    @Transactional(readOnly = true)
    public EstimateRequestResponse getRequestDetail(String requestId, String userId) {

        EstimateRequest request = estimateRequestRepository.findById(requestId)
                .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

        if (!request.getUserId().equals(userId)) {
            throw new AccessDeniedException("해당 견적 요청에 접근할 권한이 없습니다.");
        }

        EstimateRequestResponse response = EstimateRequestResponse.of(request);

        // 💡 [추가] 선택된 견적 정보 조회 및 추가
        if (request.getSelectedQuoteId() != null) {
            Quote selectedQuote = quoteRepository.findById(request.getSelectedQuoteId()).orElse(null);
            if (selectedQuote != null) {
                Partner partner = partnerRepository.findById(selectedQuote.getVendorId()).orElse(null);
                com.ssok.movequote.ssok.domain.User vendor = userRepository.findById(selectedQuote.getVendorId()).orElse(null);
                response.setSelectedQuote(com.ssok.movequote.ssok.dto.QuoteResponse.of(selectedQuote, partner, vendor));
            }
        }

        return response;
    }

    /**
     * 사용자가 자신의 견적 요청을 취소합니다. (기존 로직 유지)
     */
    @Transactional
    public void cancelRequest(String requestId, String userId) {
        EstimateRequest request = estimateRequestRepository.findById(requestId)
                .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

        if (!request.getUserId().equals(userId)) {
            throw new AccessDeniedException("해당 견적 요청을 취소할 권한이 없습니다.");
        }

        if (request.getStatus() == EstimateRequest.Status.SELECTED
                || request.getStatus() == EstimateRequest.Status.CANCELED) {
            throw new IllegalStateException("이미 낙찰되었거나 취소된 견적 요청은 취소할 수 없습니다.");
        }

        request.setStatus(EstimateRequest.Status.CANCELED);
        estimateRequestRepository.save(request);
    }

    /**
     * 사용자가 특정 견적을 선택하여 프로젝트를 확정(낙찰)합니다. (기존 로직 유지)
     */
    @Transactional
    public void selectQuote(String requestId, String quoteId, String userId) {
        EstimateRequest request = estimateRequestRepository.findById(requestId)
                .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

        if (!request.getUserId().equals(userId)) {
            throw new AccessDeniedException("해당 견적 요청에 대한 선택 권한이 없습니다.");
        }

        if (request.getStatus() == EstimateRequest.Status.SELECTED
                || request.getStatus() == EstimateRequest.Status.CANCELED) {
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
        notificationService.createNotification(selectedQuote.getVendorId(), Notification.RecipientRole.VENDOR,
                Notification.NotificationType.QUOTE_SUCCESS, message, request.getId());
    }

    /**
     * 파트너가 이사 작업을 완료했음을 표시합니다. (웹용 - 사진 없음)
     * EstimateRequest의 상태를 COMPLETED로 변경합니다.
     * 기존 웹 프론트엔드 호환성을 위해 유지합니다.
     */
    @Transactional
    public void completeMove(String requestId, String vendorId) {
        EstimateRequest request = estimateRequestRepository.findById(requestId)
                .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

        // 파트너가 이 견적 요청의 담당 업체인지 확인
        if (request.getFinalVendorId() == null || !request.getFinalVendorId().equals(vendorId)) {
            throw new AccessDeniedException("해당 견적 요청의 담당 업체가 아닙니다.");
        }

        // 이미 완료되었거나 취소된 경우
        if (request.getStatus() == EstimateRequest.Status.COMPLETED) {
            throw new IllegalStateException("이미 완료 처리된 견적 요청입니다.");
        }

        if (request.getStatus() == EstimateRequest.Status.CANCELED) {
            throw new IllegalStateException("취소된 견적 요청은 완료 처리할 수 없습니다.");
        }

        // 상태를 COMPLETED로 변경 (기존 웹 로직 유지)
        request.setStatus(EstimateRequest.Status.COMPLETED);
        estimateRequestRepository.save(request);

        // 💡 [알림 생성] 고객에게 이사 완료 알림 전송
        String notificationMessage = "이사가 완료되었습니다! 이제 리뷰를 작성하실 수 있습니다.";
        notificationService.createNotification(request.getUserId(), Notification.RecipientRole.USER,
                Notification.NotificationType.REVIEW_REQUEST, notificationMessage, request.getId());
    }

    // --------------------------------------------------------------------------
    // 3. 💡 [NEW] 견적 목록 조회 (Quote + Partner + Vendor 정보 조합)
    // --------------------------------------------------------------------------
    /**
     * 특정 견적 요청에 대해 파트너들이 제출한 견적 목록을 조회합니다. Quote, Partner, Vendor(User) 정보를
     * 조합하여 QuoteResponse 리스트로 반환합니다.
     *
     * @param requestId 견적 요청 ID
     * @param userId       요청한 사용자 ID (권한 검증용)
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
        return quotes.stream().map(quote -> {
            // Partner 정보 조회 (vendorId로)
            Partner partner = partnerRepository.findById(quote.getVendorId()).orElse(null);

            // Vendor(User) 정보 조회
            com.ssok.movequote.ssok.domain.User vendor = userRepository.findById(quote.getVendorId()).orElse(null);

            // 💡 디버깅 로그 추가
            System.out.println("Processing Quote ID: " + quote.getId());
            System.out.println("Vendor ID from Quote: " + quote.getVendorId());
            if (vendor != null) {
                System.out.println("Found Vendor (User): " + vendor.getEmail());
                System.out.println(" - Contact: " + vendor.getContact());
                System.out.println(" - BusinessRegNum: " + vendor.getBusinessRegistrationNumber());
            } else {
                System.out.println("!!! Vendor (User) NOT FOUND for ID: " + quote.getVendorId());
            }
            if (partner != null) {
                System.out.println("Found Partner: " + partner.getName());
            } else {
                System.out.println("Partner NOT FOUND for ID: " + quote.getVendorId());
            }

            return com.ssok.movequote.ssok.dto.QuoteResponse.of(quote, partner, vendor);
        }).collect(Collectors.toList());
    }

    // --------------------------------------------------------------------------
    // 4. 💡 [NEW] 마이페이지 견적 현황 조회
    // --------------------------------------------------------------------------
    /**
     * 사용자의 모든 역경매 견적 목록을 조회합니다.
     */
    @Transactional(readOnly = true)
    public List<ReverseAuctionResponse> getReverseAuctionsForUser(String userId) {
        List<EstimateRequest> auctionRequests = estimateRequestRepository.findAllByUserIdAndRequestMethod(userId,
                EstimateRequest.RequestMethod.AUCTION);

        // 💡 [1단계] COMPLETED 상태를 최우선으로 정렬 (COMPLETED 최신순 -> 나머지 최신순)
        auctionRequests.sort((a, b) -> {
            boolean aCompleted = a.getStatus() == EstimateRequest.Status.COMPLETED;
            boolean bCompleted = b.getStatus() == EstimateRequest.Status.COMPLETED;

            if (aCompleted && !bCompleted)
                return -1;
            if (!aCompleted && bCompleted)
                return 1;

            // 같은 상태끼리는 최신순 정렬
            return b.getRequestedAt().compareTo(a.getRequestedAt());
        });

        return auctionRequests.stream().map(request -> {
            List<Quote> quotes = quoteRepository.findAllByEstimateRequestId(request.getId());
            List<ReverseAuctionResponse.QuoteDetail> quoteDetails = quotes.stream().map(quote -> {
                Partner partner = partnerRepository.findById(quote.getVendorId()).orElse(null);
                com.ssok.movequote.ssok.domain.User vendorUser = userRepository.findById(quote.getVendorId())
                        .orElse(null);

                // QuoteDetail의 status 매핑 로직
                ReverseAuctionResponse.QuoteStatus quoteStatus;
                
                // 1. 해당 견적이 '선택된 견적'인지 확인
                boolean isSelectedQuote = request.getSelectedQuoteId() != null 
                        && request.getSelectedQuoteId().equals(quote.getId());

                if (request.getStatus() == EstimateRequest.Status.CANCELED) {
                    quoteStatus = ReverseAuctionResponse.QuoteStatus.REJECTED;
                } else if (!isSelectedQuote) {
                    // 선택되지 않은 견적은 기본적으로 PENDING (또는 이미 선택된 다른 견적이 있다면 REJECTED로 볼 수도 있음)
                    quoteStatus = ReverseAuctionResponse.QuoteStatus.PENDING;
                } else {
                    // 선택된 견적이라면 Request 상태를 따라감
                    switch (request.getStatus()) {
                        case COMPLETED:
                            quoteStatus = ReverseAuctionResponse.QuoteStatus.COMPLETED;
                            break;
                        case BALANCE_PAID:
                            quoteStatus = ReverseAuctionResponse.QuoteStatus.BALANCE_PAID;
                            break;
                        case MOVE_COMPLETED:
                            quoteStatus = ReverseAuctionResponse.QuoteStatus.MOVE_COMPLETED;
                            break;
                        case DEPOSIT_PAID:
                            quoteStatus = ReverseAuctionResponse.QuoteStatus.DEPOSIT_PAID;
                            break;
                        case SELECTED:
                            quoteStatus = ReverseAuctionResponse.QuoteStatus.ACCEPTED;
                            break;
                        default:
                            quoteStatus = ReverseAuctionResponse.QuoteStatus.ACCEPTED; // Fallback
                            break;
                    }
                }

                // 💡 Fallback Logic (User 우선 -> Partner)
                String contact = (vendorUser != null && vendorUser.getContact() != null
                        && !vendorUser.getContact().isEmpty())
                                ? vendorUser.getContact()
                                : (partner != null ? partner.getContact() : null);

                String address = (vendorUser != null && vendorUser.getAddress() != null
                        && !vendorUser.getAddress().isEmpty())
                                ? vendorUser.getAddress()
                                : (partner != null ? partner.getRegion() : null);

                String businessNumber = (vendorUser != null && vendorUser.getBusinessRegistrationNumber() != null
                        && !vendorUser.getBusinessRegistrationNumber().isEmpty())
                                ? vendorUser.getBusinessRegistrationNumber()
                                : (partner != null ? partner.getBusinessNumber() : null);

                return ReverseAuctionResponse.QuoteDetail.builder().id(quote.getId())
                        .vendorId(quote.getVendorId())
                        .companyName(partner != null ? partner.getName() : "알 수 없는 업체").amount(quote.getQuotePrice())
                        .createdAt(quote.getQuotedAt().toString()).moveDate(request.getMoveDate().toString())
                        .status(quoteStatus).rating(partner != null ? partner.getRating() : 0)
                        .reviewCount(partner != null ? partner.getReviewCount() : 0)
                        .estimatedDuration(quote.getEstimatedDuration())
                        .availableTime(quote.getAvailableTime()).includedServices(Collections.emptyList())
                        .additionalServices(Collections.emptyList())
                        .comment(quote.getVendorMessage()).certifications(Collections.emptyList())
                        .companyInfo(
                                ReverseAuctionResponse.CompanyInfo.builder()
                                        .phone(contact)
                                        .address(address)
                                        .businessNumber(businessNumber).build())
                        .build();
            }).collect(Collectors.toList());

            return ReverseAuctionResponse.builder().id(request.getId())
                    .designName(layoutRepository.findById(request.getLayoutId())
                            .map(com.ssok.movequote.ssok.domain.Layout::getName).orElse("알 수 없는 도면"))
                    .createdAt(request.getRequestedAt().toString()).quotesReceived(quotes.size())
                    .status(request.getStatus())
                    .fromAddress(request.getFromAddress())
                    .toAddress(request.getToAddress())
                    .hasReview(reviewRepository.existsByEstimateRequestId(request.getId())) // 💡 리뷰 존재 여부 설정
                    .quotes(quoteDetails).build();
        }).collect(Collectors.toList());
    }

    /**
     * 사용자의 모든 직접 선택 견적 목록을 조회합니다.
     */
    @Transactional(readOnly = true)
    public List<DirectQuoteResponse> getDirectQuotesForUser(String userId) {
        List<EstimateRequest> directRequests = estimateRequestRepository.findAllByUserIdAndRequestMethod(userId,
                EstimateRequest.RequestMethod.DIRECT);

        // 💡 [1단계] COMPLETED 상태를 최우선으로 정렬 (COMPLETED 최신순 -> 나머지 최신순)
        directRequests.sort((a, b) -> {
            boolean aCompleted = a.getStatus() == EstimateRequest.Status.COMPLETED;
            boolean bCompleted = b.getStatus() == EstimateRequest.Status.COMPLETED;

            if (aCompleted && !bCompleted)
                return -1;
            if (!aCompleted && bCompleted)
                return 1;

            // 같은 상태끼리는 최신순 정렬
            return b.getRequestedAt().compareTo(a.getRequestedAt());
        });

        // 직접 선택은 요청 하나당 견적도 하나(또는 0개)인 경우가 많음
        return directRequests.stream().flatMap(request -> {
            List<Quote> quotes = quoteRepository.findAllByEstimateRequestId(request.getId());
            if (quotes.isEmpty()) {
                // 아직 견적이 없는 경우: 지정된 파트너 정보를 기반으로 응답을 구성
                String designatedVendorId = request.getDesignatedVendorIds() != null
                        && !request.getDesignatedVendorIds().isEmpty() ? request.getDesignatedVendorIds().get(0) : null;

                Partner designatedPartner = null;
                com.ssok.movequote.ssok.domain.User designatedVendorUser = null;
                if (designatedVendorId != null) {
                    designatedPartner = partnerRepository.findById(designatedVendorId).orElse(null);
                    designatedVendorUser = userRepository.findById(designatedVendorId).orElse(null);
                }

                // 💡 Fallback Logic (User 우선 -> Partner)
                String contact = (designatedVendorUser != null && designatedVendorUser.getContact() != null
                        && !designatedVendorUser.getContact().isEmpty())
                                ? designatedVendorUser.getContact()
                                : (designatedPartner != null ? designatedPartner.getContact() : null);

                String address = (designatedVendorUser != null && designatedVendorUser.getAddress() != null
                        && !designatedVendorUser.getAddress().isEmpty())
                                ? designatedVendorUser.getAddress()
                                : (designatedPartner != null ? designatedPartner.getRegion() : null);

                String businessNumber = (designatedVendorUser != null
                        && designatedVendorUser.getBusinessRegistrationNumber() != null
                        && !designatedVendorUser.getBusinessRegistrationNumber().isEmpty())
                                ? designatedVendorUser.getBusinessRegistrationNumber()
                                : (designatedPartner != null ? designatedPartner.getBusinessNumber() : null);

                return Stream.of(DirectQuoteResponse.builder().id(request.getId()) // 요청 ID를 사용
                        .vendorId(designatedVendorId)
                        .estimateRequestId(request.getId())
                        .designName(layoutRepository.findById(request.getLayoutId())
                                .map(com.ssok.movequote.ssok.domain.Layout::getName).orElse("알 수 없는 도면"))
                        .companyName(designatedPartner != null ? designatedPartner.getName() : "응답 대기중")
                        .createdAt(request.getRequestedAt().toString()).status(request.getStatus())
                        .rating(designatedPartner != null ? designatedPartner.getRating() : 0)
                        .reviewCount(designatedPartner != null ? designatedPartner.getReviewCount() : 0)
                        .moveDate(request.getMoveDate().toString())
                        .companyInfo(DirectQuoteResponse.CompanyInfo.builder()
                                .phone(contact)
                                .address(address)
                                .businessNumber(businessNumber)
                                .build())
                        // 나머지 필드들은 견적이 없으므로 null 또는 기본값
                        .build());
            }
            return quotes.stream().map(quote -> {
                Partner partner = partnerRepository.findById(quote.getVendorId()).orElse(null);
                com.ssok.movequote.ssok.domain.User vendorUser = userRepository.findById(quote.getVendorId())
                        .orElse(null);

                // 💡 Fallback Logic (User 우선 -> Partner)
                String contact = (vendorUser != null && vendorUser.getContact() != null
                        && !vendorUser.getContact().isEmpty())
                                ? vendorUser.getContact()
                                : (partner != null ? partner.getContact() : null);

                String address = (vendorUser != null && vendorUser.getAddress() != null
                        && !vendorUser.getAddress().isEmpty())
                                ? vendorUser.getAddress()
                                : (partner != null ? partner.getRegion() : null);

                String businessNumber = (vendorUser != null && vendorUser.getBusinessRegistrationNumber() != null
                        && !vendorUser.getBusinessRegistrationNumber().isEmpty())
                                ? vendorUser.getBusinessRegistrationNumber()
                                : (partner != null ? partner.getBusinessNumber() : null);

                return DirectQuoteResponse.builder().id(quote.getId())
                        .vendorId(quote.getVendorId())
                        .estimateRequestId(request.getId())
                        .designName(layoutRepository.findById(request.getLayoutId())
                                .map(com.ssok.movequote.ssok.domain.Layout::getName).orElse("알 수 없는 도면"))
                        .companyName(partner != null ? partner.getName() : "알 수 없는 업체")
                        .createdAt(quote.getQuotedAt().toString())
                        .amount(quote.getQuotePrice()).status(request.getStatus())
                        .rating(partner != null ? partner.getRating() : 0)
                        .reviewCount(partner != null ? partner.getReviewCount() : 0)
                        .estimatedDuration(quote.getEstimatedDuration())
                        .availableTime(quote.getAvailableTime()).moveDate(request.getMoveDate().toString())
                        .includedServices(Collections.emptyList())
                        .additionalServices(Collections.emptyList())
                        .comment(quote.getVendorMessage()).certifications(Collections.emptyList())
                        .companyInfo(
                                DirectQuoteResponse.CompanyInfo.builder()
                                        .phone(contact)
                                        .address(address)
                                        .businessNumber(businessNumber).build())
                        .build();
            });
        }).collect(Collectors.toList());

    }

    public LayoutAnalysisResult analyzeLogistics(LogisticsAnalysisRequest request) {
        return fastApiClient.analyzeLayout(request);
    }

    /**
     * [NEW] 주소에서 지역 정보를 추출합니다.
     * 
     * @param address 전체 주소 (예: "서울특별시 강남구 역삼동")
     * @return 지역명 (예: "서울", "경기", "인천" 등)
     */
    private String extractRegionFromAddress(String address) {
        if (address == null || address.trim().isEmpty()) {
            return ""; // 빈 문자열 반환 (모든 파트너 매칭)
        }
        // 주소를 공백으로 분리
        String[] parts = address.trim().split(" ");
        if (parts.length == 0) {
            return "";
        }
        String firstPart = parts[0];
        // 서울특별시 → 서울
        if (firstPart.contains("서울")) {
            return "서울";
        }
        // 경기도 → 경기
        if (firstPart.contains("경기")) {
            return "경기";
        }
        // 인천광역시 → 인천
        if (firstPart.contains("인천")) {
            return "인천";
        }
        // 부산광역시 → 부산
        if (firstPart.contains("부산")) {
            return "부산";
        }
        // 대구광역시 → 대구
        if (firstPart.contains("대구")) {
            return "대구";
        }
        // 대전광역시 → 대전
        if (firstPart.contains("대전")) {
            return "대전";
        }
        // 광주광역시 → 광주
        if (firstPart.contains("광주")) {
            return "광주";
        }
        // 울산광역시 → 울산
        if (firstPart.contains("울산")) {
            return "울산";
        }
        // 세종특별자치시 → 세종
        if (firstPart.contains("세종")) {
            return "세종";
        }
        // 강원도 → 강원
        if (firstPart.contains("강원")) {
            return "강원";
        }
        // 충청북도 → 충북
        if (firstPart.contains("충청북도") || firstPart.contains("충북")) {
            return "충북";
        }
        // 충청남도 → 충남
        if (firstPart.contains("충청남도") || firstPart.contains("충남")) {
            return "충남";
        }
        // 전라북도 → 전북
        if (firstPart.contains("전라북도") || firstPart.contains("전북")) {
            return "전북";
        }
        // 전라남도 → 전남
        if (firstPart.contains("전라남도") || firstPart.contains("전남")) {
            return "전남";
        }
        // 경상북도 → 경북
        if (firstPart.contains("경상북도") || firstPart.contains("경북")) {
            return "경북";
        }
        // 경상남도 → 경남
        if (firstPart.contains("경상남도") || firstPart.contains("경남")) {
            return "경남";
        }
        // 제주특별자치도 → 제주
        if (firstPart.contains("제주")) {
            return "제주";
        }
        // 매칭되지 않으면 첫 단어 그대로 반환
        return firstPart;
    }

    /**
     * 💡 [NEW] 견적 요청 난이도 분석
     * FastAPI의 /analyze-request-complexity 엔드포인트를 호출합니다.
     */
    public GeminiRequestAnalysisResult analyzeRequestComplexity(ComplexityAnalysisRequest request) {
        return fastApiClient.analyzeRequestComplexity(request);
    }

    // --------------------------------------------------------------------------
    // 💡 [NEW] 2단계 결제 시스템 Service 메서드
    // --------------------------------------------------------------------------
    /**
     * 선입금 완료 처리 (Mock)
     * 상태를 DEPOSIT_PAID로 변경합니다.
     */
    @Transactional
    public EstimateRequestResponse processDeposit(String requestId, String userId) {
        EstimateRequest request = estimateRequestRepository.findById(requestId)
                .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

        // 권한 검증: 요청한 사용자만 선입금 처리 가능
        if (!request.getUserId().equals(userId)) {
            throw new AccessDeniedException("해당 견적 요청에 대한 권한이 없습니다.");
        }

        // 상태 검증: SELECTED 상태에서만 선입금 가능
        if (request.getStatus() != EstimateRequest.Status.SELECTED) {
            throw new IllegalStateException("낙찰된 견적만 선입금 처리할 수 있습니다.");
        }

        // 상태를 DEPOSIT_PAID로 변경
        request.setStatus(EstimateRequest.Status.DEPOSIT_PAID);
        EstimateRequest savedRequest = estimateRequestRepository.save(request);

        return EstimateRequestResponse.of(savedRequest);
    }

    /**
     * 이사 완료 처리 (사진 업로드 포함)
     * 파트너가 이사 완료 사진과 메시지를 업로드하고 상태를 MOVE_COMPLETED로 변경합니다.
     */
    @Transactional
    public EstimateRequestResponse completeMoveWithPhotos(
            String requestId, 
            String vendorId, 
            List<String> completionPhotos, 
            String completionMessage) {
        
        EstimateRequest request = estimateRequestRepository.findById(requestId)
                .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

        // 권한 검증: 담당 파트너만 완료 처리 가능
        if (request.getFinalVendorId() == null || !request.getFinalVendorId().equals(vendorId)) {
            throw new AccessDeniedException("해당 견적 요청의 담당 업체가 아닙니다.");
        }

        // 상태 검증: DEPOSIT_PAID 상태에서만 완료 처리 가능
        if (request.getStatus() != EstimateRequest.Status.DEPOSIT_PAID) {
            throw new IllegalStateException("선입금 완료 후에만 이사 완료 처리할 수 있습니다.");
        }

        // 선택된 견적 조회 및 사진/메시지 저장
        Quote selectedQuote = quoteRepository.findById(request.getSelectedQuoteId())
                .orElseThrow(() -> new NoSuchElementException("선택된 견적을 찾을 수 없습니다: " + request.getSelectedQuoteId()));

        selectedQuote.setCompletionPhotos(completionPhotos);
        selectedQuote.setMoveCompletedAt(LocalDateTime.now());
        selectedQuote.setCompletionMessage(completionMessage);
        quoteRepository.save(selectedQuote);

        // 상태를 MOVE_COMPLETED로 변경
        request.setStatus(EstimateRequest.Status.MOVE_COMPLETED);
        EstimateRequest savedRequest = estimateRequestRepository.save(request);

        return EstimateRequestResponse.of(savedRequest);
    }

    /**
     * 잔금 완료 처리 (Mock)
     * 상태를 BALANCE_PAID로 변경합니다.
     */
    @Transactional
    public EstimateRequestResponse processBalance(String requestId, String userId) {
        EstimateRequest request = estimateRequestRepository.findById(requestId)
                .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

        // 권한 검증: 요청한 사용자만 잔금 처리 가능
        if (!request.getUserId().equals(userId)) {
            throw new AccessDeniedException("해당 견적 요청에 대한 권한이 없습니다.");
        }

        // 상태 검증: MOVE_COMPLETED 또는 COMPLETED 상태에서만 잔금 가능
        if (request.getStatus() != EstimateRequest.Status.MOVE_COMPLETED && request.getStatus() != EstimateRequest.Status.COMPLETED) {
            throw new IllegalStateException("이사 완료 후에만 잔금 처리할 수 있습니다.");
        }

        // 상태를 BALANCE_PAID로 변경
        request.setStatus(EstimateRequest.Status.BALANCE_PAID);
        EstimateRequest savedRequest = estimateRequestRepository.save(request);

        // 💡 [알림 생성] 파트너에게 잔금 결제 완료 알림 전송
        if (request.getFinalVendorId() != null) {
            String message = "고객님이 잔금 결제를 완료했습니다! 정산 내역을 확인하세요.";
            notificationService.createNotification(request.getFinalVendorId(), Notification.RecipientRole.VENDOR,
                    Notification.NotificationType.QUOTE_SUCCESS, message, request.getId());
        }

        return EstimateRequestResponse.of(savedRequest);
    }

    /**
     * 이사 완료 사진 조회
     * 선택된 견적의 이사 완료 사진 URL 리스트를 반환합니다.
     */
    @Transactional(readOnly = true)
    public List<String> getCompletionPhotos(String requestId, String userId) {
        EstimateRequest request = estimateRequestRepository.findById(requestId)
                .orElseThrow(() -> new NoSuchElementException("견적 요청을 찾을 수 없습니다: " + requestId));

        // 권한 검증: 요청한 사용자만 조회 가능
        if (!request.getUserId().equals(userId)) {
            throw new AccessDeniedException("해당 견적 요청에 대한 권한이 없습니다.");
        }

        // 선택된 견적이 없으면 빈 리스트 반환
        if (request.getSelectedQuoteId() == null) {
            return Collections.emptyList();
        }

        // 선택된 견적 조회
        Quote selectedQuote = quoteRepository.findById(request.getSelectedQuoteId())
                .orElseThrow(() -> new NoSuchElementException("선택된 견적을 찾을 수 없습니다: " + request.getSelectedQuoteId()));

        // 완료 사진 반환 (null이면 빈 리스트)
        return selectedQuote.getCompletionPhotos() != null 
            ? selectedQuote.getCompletionPhotos() 
            : Collections.emptyList();
    }
}
