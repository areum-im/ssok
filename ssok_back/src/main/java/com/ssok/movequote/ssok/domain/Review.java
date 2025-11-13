// com.ssok.movequote.ssok.domain.Review.java
package com.ssok.movequote.ssok.domain;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "reviews")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Review {

  @Id
  private String id;

  private String estimateRequestId; // 어떤 프로젝트(요청)에 대한 후기인지
  private String vendorId;          // 후기를 받은 파트너 ID
  private String userId;            // 후기를 작성한 사용자 ID

  private String projectName;       // 프로젝트 이름 (요청 제목 등)
  private String content;           // 리뷰 내용
  private int rating;               // 별점 (1~5)

  private List<String> imageUrls;  // 리뷰 이미지 URL 목록

  @CreatedDate
  private LocalDateTime createdAt;

  @LastModifiedDate
  private LocalDateTime updatedAt;  // ✅ 추가
}