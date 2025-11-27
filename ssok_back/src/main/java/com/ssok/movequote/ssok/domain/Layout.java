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

  // HW가 추가 - 썸네일 이미지 저장용 (Base64 PNG)
  private String thumbnailImage;

  // HW가 추가 - 작업공간(room) ID 저장용
  private String roomLayoutId;

  // 도면 PDF URL (S3 등에 업로드된 경우)
  private String pdfUrl;

  // 도면 이미지 URL (S3 등에 업로드된 경우)
  private String imageUrl;

  @CreatedDate
  private LocalDateTime createdAt;

  @LastModifiedDate
  private LocalDateTime updatedAt;

}