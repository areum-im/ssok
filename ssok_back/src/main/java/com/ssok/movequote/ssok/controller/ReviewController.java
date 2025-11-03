package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.domain.Review;
import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.ReviewSaveRequest;
import com.ssok.movequote.ssok.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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
}
