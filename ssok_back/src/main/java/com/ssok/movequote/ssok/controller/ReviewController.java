package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.domain.Review;
import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.ReviewResponse;
import com.ssok.movequote.ssok.dto.ReviewSaveRequest;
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
     * @AuthenticationPrincipal을 통해 리뷰를 작성하는 사용자 ID를 얻습니다.
     */
    @PostMapping
    public ResponseEntity<Review> createReview(
        @Valid @RequestBody ReviewSaveRequest request,
        @AuthenticationPrincipal User user) {

        Review createdReview = reviewService.createReview(request, user.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(createdReview);
    }

    /**
     * GET /api/v1/reviews/vendor/{vendorId} : 특정 업체의 리뷰 목록 조회 (인증 불필요)
     */
    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<List<ReviewResponse>> getVendorReviews(
        @PathVariable String vendorId) {

        List<Review> reviews = reviewService.getReviewsByVendor(vendorId);

        // Review → ReviewResponse 변환
        List<ReviewResponse> reviewResponses = reviews.stream()
            .map(review -> ReviewResponse.builder()
                .reviewId(review.getId())
                .reviewerName(review.getUserId())
                .createdAt(review.getCreatedAt())
                .projectName(review.getProjectName())
                .content(review.getContent())
                .rating(review.getRating())
                .build())
            .toList();

        return ResponseEntity.ok(reviewResponses);
    }

    /**
     * POST /api/v1/reviews/upload-image : 리뷰 이미지 업로드
     * 이미지 파일을 업로드하고 저장된 URL을 반환합니다.
     */
    @PostMapping("/upload-image")
    public ResponseEntity<Map<String, String>> uploadImage(
        @RequestParam("image") MultipartFile file) {

        try {
            // 파일 검증
            if (file.isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "파일이 비어있습니다."));
            }

            // 파일 크기 체크 (5MB 제한)
            if (file.getSize() > 5 * 1024 * 1024) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "파일 크기는 5MB 이하여야 합니다."));
            }

            // 이미지 파일 형식 체크
            String contentType = file.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "이미지 파일만 업로드 가능합니다."));
            }

            // 파일명 생성 (중복 방지)
            String originalFilename = file.getOriginalFilename();
            String extension = originalFilename != null && originalFilename.contains(".")
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : "";
            String filename = UUID.randomUUID().toString() + extension;

            // 저장 경로 생성 (프로젝트 루트/uploads 폴더)
            Path uploadPath = Paths.get("uploads");
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // 파일 저장
            Path filePath = uploadPath.resolve(filename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // 이미지 URL 생성
            String imageUrl = "http://localhost:8080/uploads/" + filename;

            return ResponseEntity.ok(Map.of("imageUrl", imageUrl));

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "파일 업로드 중 오류가 발생했습니다: " + e.getMessage()));
        }
    }
}