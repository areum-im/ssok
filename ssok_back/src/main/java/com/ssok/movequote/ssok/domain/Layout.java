package com.ssok.movequote.ssok.domain;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

// MongoDB의 'layouts' 컬렉션에 매핑됩니다.
@Document(collection = "layouts")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Layout {

  @Id
  private String id; // MongoDB의 ObjectId

  private String userId; // 이 레이아웃을 저장한 사용자 ID (인증 시 사용)

  private String name;

  // 3D 씬 전체의 JSON 데이터를 문자열로 저장합니다.
  private String layoutData;

  private String description;

  // 2D 평면도 캡처 이미지 URL
  private String floorPlanImageURL;

  // 3D 뷰 캡처 이미지의 URL
  private String ThreeDViewImageUrl;


  @CreatedDate
  private LocalDateTime createdAt;

  @LastModifiedDate
  private LocalDateTime updatedAt;

}