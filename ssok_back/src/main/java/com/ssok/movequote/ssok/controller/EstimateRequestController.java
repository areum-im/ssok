package com.ssok.movequote.ssok.controller;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController; // Map import 추가
import org.springframework.web.multipart.MultipartFile;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.EstimateRequestResponse;
import com.ssok.movequote.ssok.dto.EstimateRequestSaveRequest;
import com.ssok.movequote.ssok.service.EstimateRequestService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/**
 * 견적 요청(EstimateRequest) 관련 API를 처리합니다. 주로 일반 사용자(ROLE_USER)가 견적 요청을 생성하고 관리하는
 * 데 사용됩니다.
 */
@RestController
@RequestMapping("/api/v1/estimates")
@RequiredArgsConstructor
public class EstimateRequestController {

    private final EstimateRequestService estimateRequestService;

    // --------------------------------------------------------------------------
    // 1. 견적 요청 생성 및 조회
    // --------------------------------------------------------------------------
    /**
     * POST /api/v1/estimates : 새로운 견적 요청을 생성합니다.
     */
    @PostMapping
    public ResponseEntity<EstimateRequestResponse> createRequest(
            @Valid @RequestBody EstimateRequestSaveRequest request,
            @AuthenticationPrincipal User user) {

        EstimateRequestResponse response = estimateRequestService.createEstimateRequest(request, user.getId());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * GET /api/v1/estimates/my : 현재 사용자의 모든 견적 요청 목록을 조회합니다. (UserController의
     * /my/estimates 엔드포인트와 기능적으로 동일하며, 여기서도 제공합니다.)
     */
    @GetMapping("/my")
    public ResponseEntity<List<EstimateRequestResponse>> getMyRequests(@AuthenticationPrincipal User user) {

        List<EstimateRequestResponse> responses = estimateRequestService.getMyRequests(user.getId());

        return ResponseEntity.ok(responses);
    }

    /**
     * GET /api/v1/estimates/my/reverse-auctions : 현재 사용자의 모든 역경매 견적 목록을 조회합니다.
     */
    @GetMapping("/my/reverse-auctions")
    public ResponseEntity<List<com.ssok.movequote.ssok.dto.ReverseAuctionResponse>> getMyReverseAuctions(
            @AuthenticationPrincipal User user) {
        List<com.ssok.movequote.ssok.dto.ReverseAuctionResponse> responses = estimateRequestService
                .getReverseAuctionsForUser(user.getId());
        return ResponseEntity.ok(responses);
    }

    /**
     * GET /api/v1/estimates/my/direct-quotes : 현재 사용자의 모든 직접 선택 견적 목록을 조회합니다.
     */
    @GetMapping("/my/direct-quotes")
    public ResponseEntity<List<com.ssok.movequote.ssok.dto.DirectQuoteResponse>> getMyDirectQuotes(
            @AuthenticationPrincipal User user) {
        List<com.ssok.movequote.ssok.dto.DirectQuoteResponse> responses = estimateRequestService
                .getDirectQuotesForUser(user.getId());
        return ResponseEntity.ok(responses);
    }

    /**
     * GET /api/v1/estimates/{id} : 특정 견적 요청의 상세 정보를 조회합니다. 접근 권한(소유자 여부)을
     * 검증합니다.
     */
    @GetMapping("/{id}")
    public ResponseEntity<EstimateRequestResponse> getRequestDetail(
            @PathVariable String id,
            @AuthenticationPrincipal User user) {

        // Service에서 요청 ID의 존재 여부 및 사용자 ID의 소유 권한을 모두 검증합니다.
        EstimateRequestResponse response = estimateRequestService.getRequestDetail(id, user.getId());

        return ResponseEntity.ok(response);
    }

    // --------------------------------------------------------------------------
    // 2. 견적 요청 액션 (취소 및 선택)
    // --------------------------------------------------------------------------
    /**
     * POST /api/v1/estimates/{id}/cancel : 견적 요청을 취소합니다. Status가 SELECTED나
     * CANCELED가 아닌 경우에만 취소가 가능합니다.
     */
    /**
     * PATCH /api/v1/estimates/{id}/cancel : 견적 요청을 취소합니다. (HTTP Method 변경: POST
     * -> PATCH)
     */
    @PatchMapping("/{id}/cancel") // 💡 PATCH로 변경
    public ResponseEntity<Void> cancelRequest(
            @PathVariable String id, // 💡 PathVariable 이름 통일을 위해 id 사용
            @AuthenticationPrincipal User user) {

        estimateRequestService.cancelRequest(id, user.getId());

        // 성공적인 처리를 알리며 응답 본문이 없음을 나타냅니다.
        return ResponseEntity.noContent().build(); // 204 No Content
    }

    /**
     * PATCH /api/v1/estimates/{id}/select/{quoteId} : 특정 견적을 선택(낙찰)합니다. (HTTP
     * Method 변경: POST -> PATCH)
     */
    @PatchMapping("/{id}/select/{quoteId}") // 💡 PATCH로 변경 및 PathVariable 이름 통일
    public ResponseEntity<Void> selectQuote(
            @PathVariable String id, // 💡 PathVariable 이름 통일을 위해 id 사용
            @PathVariable String quoteId,
            @AuthenticationPrincipal User user) {

        // Service 메서드에는 'requestId'가 아닌 'id'를 전달하도록 수정
        estimateRequestService.selectQuote(id, quoteId, user.getId());

        return ResponseEntity.noContent().build(); // 💡 204 No Content로 변경
    }

    // --------------------------------------------------------------------------
    // 3. 💡 [NEW] 견적 목록 조회
    // --------------------------------------------------------------------------
    /**
     * GET /api/v1/estimates/{id}/quotes : 특정 견적 요청에 대한 모든 견적 목록을 조회합니다. 접근
     * 권한(소유자 여부)을 검증합니다.
     */
    @GetMapping("/{id}/quotes")
    public ResponseEntity<List<com.ssok.movequote.ssok.dto.QuoteResponse>> getQuotesForRequest(
            @PathVariable String id,
            @AuthenticationPrincipal User user) {

        List<com.ssok.movequote.ssok.dto.QuoteResponse> quotes = estimateRequestService.getQuotesForRequest(id,
                user.getId());

        return ResponseEntity.ok(quotes);
    }

    /**
     * GET /api/v1/estimates/{requestId}/quotes/{quoteId}/analyze-price : 특정 견적의
     * 금액 적정성을 분석합니다. 접근 권한(견적 요청 소유자)을 검증합니다.
     */
    @GetMapping("/{requestId}/quotes/{quoteId}/analyze-price")
    public ResponseEntity<Map<String, String>> analyzeQuotePriceAdequacy(
            @PathVariable String requestId, // requestId는 경로 일치를 위해 받지만 서비스에는 quoteId만 전달
            @PathVariable String quoteId,
            @AuthenticationPrincipal User user) {

        String analysisResult = estimateRequestService.analyzeQuotePriceAdequacy(quoteId, user.getId());

        // 분석 결과를 JSON 형태로 반환 (e.g., {"result": "가격이 합리적입니다."})
        return ResponseEntity.ok(Map.of("result", analysisResult));
    }

    // --------------------------------------------------------------------------
    // 6. 💡 [NEW] 2단계 결제 시스템 API
    // --------------------------------------------------------------------------
    /**
     * POST /api/v1/estimates/analyze-logistics : 3D 레이아웃 데이터를 분석하여 총 부피와 예상 트럭
     * 정보를 반환합니다. FastAPI의 /optimize-logistics 엔드포인트를 호출합니다.
     */
    @PostMapping("/analyze-logistics")
    public ResponseEntity<com.ssok.movequote.ssok.client.dto.LayoutAnalysisResult> analyzeLogistics(
            @RequestBody com.ssok.movequote.ssok.client.dto.LogisticsAnalysisRequest request) {

        com.ssok.movequote.ssok.client.dto.LayoutAnalysisResult result = estimateRequestService
                .analyzeLogistics(request);

        return ResponseEntity.ok(result);
    }

    // --------------------------------------------------------------------------
    // 5. 💡 [NEW] 견적 요청 난이도 분석 (FastAPI 연동)
    // --------------------------------------------------------------------------
    /**
     * POST /api/v1/estimates/analyze-complexity : 견적 요청 난이도를 분석합니다.
     * FastAPI의 /analyze-request-complexity 엔드포인트를 호출합니다.
     */
    @PostMapping("/analyze-complexity")
    public ResponseEntity<com.ssok.movequote.ssok.client.dto.GeminiRequestAnalysisResult> analyzeRequestComplexity(
            @RequestBody com.ssok.movequote.ssok.client.dto.ComplexityAnalysisRequest request) {

        com.ssok.movequote.ssok.client.dto.GeminiRequestAnalysisResult result = estimateRequestService.analyzeRequestComplexity(request);

        return ResponseEntity.ok(result);
    }

    // --------------------------------------------------------------------------
    // 6. 💡 [NEW] 2단계 결제 시스템 API
    // --------------------------------------------------------------------------
    /**
     * PATCH /api/v1/estimates/{id}/deposit : 선입금 완료 처리 (Mock)
     * 상태를 DEPOSIT_PAID로 변경합니다.
     */
    @PatchMapping("/{id}/deposit")
    public ResponseEntity<EstimateRequestResponse> processDeposit(
            @PathVariable String id,
            @AuthenticationPrincipal User user) {

        EstimateRequestResponse response = estimateRequestService.processDeposit(id, user.getId());

        return ResponseEntity.ok(response);
    }

    /**
     * PATCH /api/v1/estimates/{id}/complete : 이사 완료 처리 (웹용 - 사진 없음)
     * 기존 웹 프론트엔드 호환성을 위해 유지합니다.
     * 상태를 COMPLETED로 변경합니다.
     */
    @PatchMapping("/{id}/complete")
    public ResponseEntity<Void> completeMove(
            @PathVariable String id,
            @AuthenticationPrincipal User vendor) {

        estimateRequestService.completeMove(id, vendor.getId());

        return ResponseEntity.noContent().build(); // 204 No Content
    }

    /**
     * POST /api/v1/estimates/{id}/complete : 이사 완료 처리 (Flutter용 - 사진 업로드 포함)
     * 파트너가 이사 완료 사진과 메시지를 업로드하고 상태를 MOVE_COMPLETED로 변경합니다.
     */
    @PostMapping("/{id}/complete")
    public ResponseEntity<EstimateRequestResponse> completeMoveWithPhotos(
            @PathVariable String id,
            @Valid @RequestBody com.ssok.movequote.ssok.dto.CompleteMoveRequest request,
            @AuthenticationPrincipal User vendor) {

        EstimateRequestResponse response = estimateRequestService.completeMoveWithPhotos(
            id, 
            vendor.getId(), 
            request.getCompletionPhotos(), 
            request.getCompletionMessage()
        );

        return ResponseEntity.ok(response);
    }

    /**
     * PATCH /api/v1/estimates/{id}/balance : 잔금 완료 처리 (Mock)
     * 상태를 BALANCE_PAID로 변경합니다.
     */
    @PatchMapping("/{id}/balance")
    public ResponseEntity<EstimateRequestResponse> processBalance(
            @PathVariable String id,
            @AuthenticationPrincipal User user) {

        EstimateRequestResponse response = estimateRequestService.processBalance(id, user.getId());

        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/v1/estimates/{id}/completion-photos : 이사 완료 사진 조회
     * 선택된 견적의 이사 완료 사진 URL 리스트를 반환합니다.
     */
    @GetMapping("/{id}/completion-photos")
    public ResponseEntity<List<String>> getCompletionPhotos(
            @PathVariable String id,
            @AuthenticationPrincipal User user) {

        List<String> photos = estimateRequestService.getCompletionPhotos(id, user.getId());

        return ResponseEntity.ok(photos);
    }

    /**
     * POST /api/v1/estimates/upload-completion-photo : 이사 완료 사진 업로드
     * 파트너가 이사 완료 사진을 업로드합니다.
     */
    @PostMapping("/upload-completion-photo")
    public ResponseEntity<Map<String, String>> uploadCompletionPhoto(
            @RequestParam("image") MultipartFile file) {

        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "파일이 비어있습니다."));
            }

            if (file.getSize() > 10 * 1024 * 1024) { // 10MB 제한
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "파일 크기는 10MB 이하여야 합니다."));
            }

            String contentType = file.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "이미지 파일만 업로드 가능합니다."));
            }

            String originalFilename = file.getOriginalFilename();
            String extension = originalFilename != null && originalFilename.contains(".")
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : "";
            String filename = UUID.randomUUID().toString() + extension;

            Path uploadPath = Paths.get("uploads/completion");
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            Path filePath = uploadPath.resolve(filename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            String imageUrl = "http://10.100.203.41:8080/uploads/completion/" + filename;

            return ResponseEntity.ok(Map.of("imageUrl", imageUrl));

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "파일 업로드 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }
}
