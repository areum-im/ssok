package com.ssok.movequote.ssok.domain;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

// MongoDB의 'portfolios' 컬렉션에 매핑됩니다.
@Document(collection = "portfolios")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Portfolio {

  @Id
  private String id; // MongoDB의 ObjectId

  private String vendorId; // 이 포트폴리오를 등록한 파트너 ID

  private String title; // 포트폴리오 제목

  private String description; // 상세 설명

  // 💡 [수정] 빌더 패턴 사용 시 빈 리스트로 초기화 (Null 방지)
  @Builder.Default
  private List<String> imageUrls = new ArrayList<>();

  // 통계 정보
  @Builder.Default
  private Long views = 0L; // 조회수

  @Builder.Default
  private Long likes = 0L; // 좋아요 수

  @CreatedDate
  private LocalDateTime createdAt; // 등록 시간

  // 조회수 증가 메서드
  public void incrementViews() {
    this.views++;
  }

  // 좋아요 증가 메서드
  public void incrementLikes() {
    this.likes++;
  }

  // 좋아요 감소 메서드
  public void decrementLikes() {
    if (this.likes > 0) {
      this.likes--;
    }
  }
}