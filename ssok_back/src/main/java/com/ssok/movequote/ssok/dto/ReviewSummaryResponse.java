package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.Review;
import lombok.Builder;
import lombok.Getter;

import java.time.format.DateTimeFormatter;

@Getter
@Builder
public class ReviewSummaryResponse {
// 파트너 디테일용
  private String reviewId;
  private int rating;         // rating
  private String content;     // content
  private String reviewerName; // 💡 (User ID로 User DB에서 조회 필요)
  private String createdAt;

  private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy.MM.dd");

  public static ReviewSummaryResponse of(Review review) {
    return ReviewSummaryResponse.builder()
        .reviewId(review.getId())
        .rating(review.getRating())
        .content(review.getContent())
        .reviewerName(review.getUserId() != null ? "고객 ID " + review.getUserId().substring(0, 4) + "****" : "익명") // 💡 실제로는 User DB에서 조회
        .createdAt(review.getCreatedAt().format(FORMATTER))
        .build();
  }
}