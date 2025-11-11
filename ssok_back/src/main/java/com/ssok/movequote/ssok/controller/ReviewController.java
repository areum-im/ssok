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

import java.util.List;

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
        @AuthenticationPrincipal User user) { // ROLE_USER만 접근 가능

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
                .reviewerName(review.getUserId()) // TODO: 실제로는 User 정보에서 이름을 가져와야 함
                .createdAt(review.getCreatedAt())
                .projectName(review.getProjectName())
                .content(review.getContent())
                .rating(review.getRating())
                .build())
            .toList();

        return ResponseEntity.ok(reviewResponses);
    }
}