// src/main/java/com/ssok/movequote/ssok/domain/Favorite.java

package com.ssok.movequote.ssok.domain;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

// MongoDB의 'favorites' 컬렉션에 매핑됩니다.
// 고객(userId)이 같은 파트너(vendorId)를 두 번 찜할 수 없도록 복합 인덱스를 설정합니다.
@Document(collection = "favorites")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@CompoundIndex(def = "{'userId': 1, 'vendorId': 1}", unique = true)
public class Favorite {

  @Id
  private String id; // MongoDB의 ObjectId

  private String userId; // 찜을 한 사용자 ID (고객)

  private String vendorId; // 찜 대상 파트너 ID

  @CreatedDate
  private LocalDateTime favoritedAt; // 찜을 한 시간
}