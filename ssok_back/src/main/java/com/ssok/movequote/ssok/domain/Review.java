// com.ssok.movequote.ssok.domain.Review.java
package com.ssok.movequote.ssok.domain;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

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

  // ✅ UI에서 필요한 추가 필드들
  private String reviewerName;      // 리뷰 작성자 이름
  private String partnerName;       // 파트너(업체) 이름
  private String region;            // 지역 (예: "서울 강남구")
  private String serviceType;       // 이사 종류 (예: "포장이사", "일반이사", "원룸이사" 등)
  private List<String> keywords;    // 키워드 리스트 (예: ["친절함", "꼼꼼함", "빠른처리"])
  private int helpfulCount;         // "도움돼요" 카운트
  private Set<String> helpfulUserIds; // "도움돼요"를 누른 사용자 ID 목록

  // 💡 [추가] 파트너의 리뷰 답글
  private String vendorReply;       // 파트너가 작성한 답글 내용
  private LocalDateTime repliedAt;  // 답글 작성 시간

  @CreatedDate
  private LocalDateTime createdAt;

  @LastModifiedDate
  private LocalDateTime updatedAt;  // ✅ 추가
}