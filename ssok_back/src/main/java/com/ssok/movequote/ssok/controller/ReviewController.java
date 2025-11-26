package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.domain.Review;
import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.ReviewResponse;
import com.ssok.movequote.ssok.dto.ReviewReplyRequest;
import com.ssok.movequote.ssok.dto.ReviewSaveRequest;
import com.ssok.movequote.ssok.dto.HelpfulToggleResponse;
import com.ssok.movequote.ssok.dto.KeywordStatResponse;
import com.ssok.movequote.ssok.service.ReviewService;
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

        ReviewResponse response = ReviewResponse.builder()
            .reviewId(createdReview.getId())
            .reviewerName(createdReview.getReviewerName())
            .createdAt(createdReview.getCreatedAt())
            .projectName(createdReview.getProjectName())
            .content(createdReview.getContent())
            .rating(createdReview.getRating())
            .imageUrls(createdReview.getImageUrls())
            .partnerName(createdReview.getPartnerName())
            .vendorId(createdReview.getVendorId())
            .region(createdReview.getRegion())
            .serviceType(createdReview.getServiceType())
            .keywords(createdReview.getKeywords())
            .helpfulCount(createdReview.getHelpfulCount())
            .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * GET /api/v1/reviews/vendor/{vendorId} : 특정 업체의 리뷰 목록 조회
     */
    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<List<ReviewResponse>> getVendorReviews(
        @PathVariable String vendorId) {

        List<Review> reviews = reviewService.getReviewsByVendor(vendorId);

        List<ReviewResponse> reviewResponses = reviews.stream()
            .map(review -> ReviewResponse.builder()
                .reviewId(review.getId())
                .reviewerName(review.getReviewerName())
                .createdAt(review.getCreatedAt())
                .projectName(review.getProjectName())
                .content(review.getContent())
                .rating(review.getRating())
                .imageUrls(review.getImageUrls())
                .partnerName(review.getPartnerName())
                .vendorId(review.getVendorId())
                .region(review.getRegion())
                .serviceType(review.getServiceType())
                .keywords(review.getKeywords())
                .helpfulCount(review.getHelpfulCount())
                .build())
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
            .map(review -> ReviewResponse.builder()
                .reviewId(review.getId())
                .reviewerName(review.getReviewerName())
                .createdAt(review.getCreatedAt())
                .projectName(review.getProjectName())
                .content(review.getContent())
                .rating(review.getRating())
                .imageUrls(review.getImageUrls())
                .partnerName(review.getPartnerName())
                .vendorId(review.getVendorId())
                .region(review.getRegion())
                .serviceType(review.getServiceType())
                .keywords(review.getKeywords())
                .helpfulCount(review.getHelpfulCount())
                .build())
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
            .map(review -> ReviewResponse.builder()
                .reviewId(review.getId())
                .reviewerName(review.getReviewerName())
                .createdAt(review.getCreatedAt())
                .projectName(review.getProjectName())
                .content(review.getContent())
                .rating(review.getRating())
                .imageUrls(review.getImageUrls())
                .partnerName(review.getPartnerName())
                .vendorId(review.getVendorId())
                .region(review.getRegion())
                .serviceType(review.getServiceType())
                .keywords(review.getKeywords())
                .helpfulCount(review.getHelpfulCount())
                .build())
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

            String imageUrl = "http://localhost:8080/uploads/" + filename;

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

        ReviewResponse response = ReviewResponse.builder()
            .reviewId(updatedReview.getId())
            .reviewerName(updatedReview.getReviewerName())
            .createdAt(updatedReview.getCreatedAt())
            .projectName(updatedReview.getProjectName())
            .content(updatedReview.getContent())
            .rating(updatedReview.getRating())
            .imageUrls(updatedReview.getImageUrls())
            .partnerName(updatedReview.getPartnerName())
            .vendorId(updatedReview.getVendorId())
            .region(updatedReview.getRegion())
            .serviceType(updatedReview.getServiceType())
            .keywords(updatedReview.getKeywords())
            .helpfulCount(updatedReview.getHelpfulCount())
            .build();

        return ResponseEntity.ok(response);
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

        // 인증 확인 (파트너만 가능)
        if (vendor == null || !"VENDOR".equals(vendor.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Review updatedReview = reviewService.replyToReview(
            reviewId,
            request.getVendorReply(),
            vendor.getId()
        );

        ReviewResponse response = ReviewResponse.builder()
            .reviewId(updatedReview.getId())
            .reviewerName(updatedReview.getReviewerName())
            .createdAt(updatedReview.getCreatedAt())
            .projectName(updatedReview.getProjectName())
            .content(updatedReview.getContent())
            .rating(updatedReview.getRating())
            .imageUrls(updatedReview.getImageUrls())
            .partnerName(updatedReview.getPartnerName())
            .vendorId(updatedReview.getVendorId())
            .region(updatedReview.getRegion())
            .serviceType(updatedReview.getServiceType())
            .keywords(updatedReview.getKeywords())
            .helpfulCount(updatedReview.getHelpfulCount())
            .vendorReply(updatedReview.getVendorReply())
            .repliedAt(updatedReview.getRepliedAt())
            .build();

        return ResponseEntity.ok(response);
    }
}