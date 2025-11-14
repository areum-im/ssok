package com.ssok.movequote.ssok.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ReviewResponse {

  private String reviewId;
  private String reviewerName;          // 작성자 이름
  private LocalDateTime createdAt;      // 작성일
  private String projectName;           // 프로젝트 이름
  private String content;               // 댓글 내용
  private int rating;                   // 별의 개수
  private List<String> imageUrls;
}