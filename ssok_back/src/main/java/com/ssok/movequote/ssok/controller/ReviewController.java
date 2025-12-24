package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.domain.Review;
import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.ReviewResponse;
import com.ssok.movequote.ssok.dto.ReviewReplyRequest;
import com.ssok.movequote.ssok.dto.ReviewSaveRequest;
import com.ssok.movequote.ssok.dto.HelpfulToggleResponse;
import com.ssok.movequote.ssok.dto.KeywordStatResponse;
import com.ssok.movequote.ssok.service.ReviewService;
import com.ssok.movequote.ssok.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    private final UserService userService; // 💡 [4단계] 닉네임 조회를 위해 추가

    /**
     * 💡 [4단계] Review 엔티티를 ReviewResponse로 변환하는 헬퍼 메서드
     * DB에 저장된 reviewerName 대신 실시간으로 닉네임을 조회합니다.
     */
    private ReviewResponse toReviewResponse(Review review) {
        // userId로 실시간 닉네임 조회
        String nickname = review.getUserId() != null
            ? userService.getUserNameById(review.getUserId())
            : review.getReviewerName(); // userId가 없으면 기존 값 사용

        return ReviewResponse.builder()
            .reviewId(review.getId())
            .reviewerName(nickname) // 💡 닉네임 사용
            .createdAt(review.getCreatedAt())
            .projectName(review.getProjectName())
            .content(review.getContent())
            .rating(review.getRating())
            .imageUrls(review.getImageUrls())
            .estimateRequestId(review.getEstimateRequestId()) // 💡 견적 요청 ID 추가
            .partnerName(review.getPartnerName())
            .vendorId(review.getVendorId())
            .region(review.getRegion())
            .serviceType(review.getServiceType())
            .keywords(review.getKeywords())
            .helpfulCount(review.getHelpfulCount())
            .vendorReply(review.getVendorReply())
            .repliedAt(review.getRepliedAt())
            .build();
    }

    /**
     * POST /api/v1/reviews : 새로운 리뷰 생성
     */
    @PostMapping
    public ResponseEntity<ReviewResponse> createReview(
        @Valid @RequestBody ReviewSaveRequest request,
        @AuthenticationPrincipal User user) {

        // 인증 확인
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Review createdReview = reviewService.createReview(request, user.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(toReviewResponse(createdReview));
    }

    /**
     * GET /api/v1/reviews/vendor/{vendorId} : 특정 업체의 리뷰 목록 조회
     */
    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<List<ReviewResponse>> getVendorReviews(
        @PathVariable String vendorId) {

        List<Review> reviews = reviewService.getReviewsByVendor(vendorId);
        List<ReviewResponse> reviewResponses = reviews.stream()
            .map(this::toReviewResponse)
            .toList();
        return ResponseEntity.ok(reviewResponses);
    }

    // --------------------------------------------------------------------------
    // ✅ [추가] 모든 리뷰 목록 조회
    // --------------------------------------------------------------------------

    /**
     * GET /api/v1/reviews/all : 모든 리뷰 목록 조회 (최신순 정렬)
     */
    @GetMapping("/all")
    public ResponseEntity<List<ReviewResponse>> getAllReviews() {

        List<Review> reviews = reviewService.getAllReviews();
        List<ReviewResponse> reviewResponses = reviews.stream()
            .map(this::toReviewResponse)
            .toList();
        return ResponseEntity.ok(reviewResponses);
    }

    // --------------------------------------------------------------------------
    // ✅ [추가] 사용자별 리뷰 목록 조회
    // --------------------------------------------------------------------------

    /**
     * GET /api/v1/reviews/my : 현재 로그인한 사용자가 작성한 리뷰 목록 조회 (최신순 정렬)
     */
    @GetMapping("/my")
    public ResponseEntity<List<ReviewResponse>> getMyReviews(
        @AuthenticationPrincipal User user) {

        // 인증 확인
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<Review> reviews = reviewService.getReviewsByUser(user.getId());
        List<ReviewResponse> reviewResponses = reviews.stream()
            .map(this::toReviewResponse)
            .toList();
        return ResponseEntity.ok(reviewResponses);
    }

    /**
     * POST /api/v1/reviews/upload-image : 리뷰 이미지 업로드
     */
    @PostMapping("/upload-image")
    public ResponseEntity<Map<String, String>> uploadImage(
        @RequestParam("image") MultipartFile file) {

        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "파일이 비어있습니다."));
            }

            if (file.getSize() > 5 * 1024 * 1024) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "파일 크기는 5MB 이하여야 합니다."));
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

            Path uploadPath = Paths.get("uploads");
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            Path filePath = uploadPath.resolve(filename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            String imageUrl = "http://10.100.203.41:8080/uploads/" + filename;

            return ResponseEntity.ok(Map.of("imageUrl", imageUrl));

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "파일 업로드 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }

    /**
     * DELETE /api/v1/reviews/{reviewId} : 리뷰 삭제 (본인만 가능)
     */
    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> deleteReview(
        @PathVariable String reviewId,
        @AuthenticationPrincipal User user) {

        // 인증 확인
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        reviewService.deleteReview(reviewId, user.getId());
        return ResponseEntity.noContent().build();
    }

    /**
     * PUT /api/v1/reviews/{reviewId} : 리뷰 수정 (본인만 가능)
     */
    @PutMapping("/{reviewId}")
    public ResponseEntity<ReviewResponse> updateReview(
        @PathVariable String reviewId,
        @Valid @RequestBody ReviewSaveRequest request,
        @AuthenticationPrincipal User user) {

        // 인증 확인
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        Review updatedReview = reviewService.updateReview(reviewId, request, user.getId());
        return ResponseEntity.ok(toReviewResponse(updatedReview));
    }

    /**
     * POST /api/v1/reviews/{reviewId}/toggle-helpful : 리뷰 '도움돼요' 상태 토글
     */
    @PostMapping("/{reviewId}/toggle-helpful")
    public ResponseEntity<HelpfulToggleResponse> toggleHelpful(
        @PathVariable String reviewId,
        @AuthenticationPrincipal User user) {

        // 인증 확인
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        HelpfulToggleResponse response = reviewService.toggleHelpful(reviewId, user.getId());
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/v1/reviews/keywords/top : 인기 키워드 TOP N 조회
     */
    @GetMapping("/keywords/top")
    public ResponseEntity<List<KeywordStatResponse>> getTopKeywords(
        @RequestParam(defaultValue = "6") int limit) {

        List<KeywordStatResponse> keywords = reviewService.getTopKeywords(limit);
        return ResponseEntity.ok(keywords);
    }

    // --------------------------------------------------------------------------
    // ✅ [추가] 파트너가 리뷰에 답글 작성
    // --------------------------------------------------------------------------

    /**
     * POST /api/v1/reviews/{reviewId}/reply : 파트너가 리뷰에 답글 작성
     */
    @PostMapping("/{reviewId}/reply")
    public ResponseEntity<ReviewResponse> replyToReview(
        @PathVariable String reviewId,
        @Valid @RequestBody ReviewReplyRequest request,
        @AuthenticationPrincipal User vendor) {

        // 💡 디버깅: 인증 정보 확인
        System.out.println("🔐 [replyToReview] reviewId: " + reviewId);
        System.out.println("🔐 [replyToReview] vendor: " + vendor);
        if (vendor != null) {
            System.out.println("🔐 [replyToReview] vendor.getId(): " + vendor.getId());
            System.out.println("🔐 [replyToReview] vendor.getRole(): " + vendor.getRole());
            System.out.println("🔐 [replyToReview] vendor.getEmail(): " + vendor.getEmail());
        }

        // 인증 확인 (파트너만 가능) - enum 타입으로 비교
        if (vendor == null || vendor.getRole() != User.Role.VENDOR) {
            System.out.println("❌ [replyToReview] 403 Forbidden - vendor is null or role is not VENDOR");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Review updatedReview = reviewService.replyToReview(
            reviewId,
            request.getVendorReply(),
            vendor.getId()
        );
        return ResponseEntity.ok(toReviewResponse(updatedReview));
    }

    /**
     * DELETE /api/v1/reviews/{reviewId}/reply : 파트너가 리뷰 답글 삭제
     */
    @DeleteMapping("/{reviewId}/reply")
    public ResponseEntity<ReviewResponse> deleteReply(
        @PathVariable String reviewId,
        @AuthenticationPrincipal User vendor) {

        // 💡 디버깅: 인증 정보 확인
        System.out.println("🗑️ [deleteReply] reviewId: " + reviewId);
        System.out.println("🗑️ [deleteReply] vendor: " + vendor);

        // 인증 확인 (파트너만 가능) - enum 타입으로 비교
        if (vendor == null || vendor.getRole() != User.Role.VENDOR) {
            System.out.println("❌ [deleteReply] 403 Forbidden - vendor is null or role is not VENDOR");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Review updatedReview = reviewService.deleteReply(reviewId, vendor.getId());
        return ResponseEntity.ok(toReviewResponse(updatedReview));
    }
}