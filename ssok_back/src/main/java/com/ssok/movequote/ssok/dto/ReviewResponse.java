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
  private String estimateRequestId; // ✅ 견적 요청 ID (연결용)

  // ✅ UI에서 필요한 추가 필드들
  private String partnerName;           // 파트너(업체) 이름
  private String vendorId;              // 업체 ID
  private String region;                // 지역
  private String serviceType;           // 서비스 타입
  private List<String> keywords;        // 키워드
  private Integer helpfulCount;         // 도움돼요 카운트

  // ✅ 파트너 답글 필드
  private String vendorReply;           // 파트너가 작성한 답글 내용
  private LocalDateTime repliedAt;      // 답글 작성 시간
}