// src/main/java/com/ssok.movequote.ssok.dto/FavoriteResponse.java

package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.Favorite;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class FavoriteResponse {

  private String favoriteId;
  private String vendorId; // 찜한 파트너의 ID

  // 💡 실제 구현 시 여기에 파트너의 추가 정보가 매핑되어야 합니다. (예: vendorName, companyName 등)
  private String companyName; // 파트너의 상호명 (예시)

  private LocalDateTime favoritedAt;

  // Favorite 도메인 객체를 Response DTO로 변환
  public static FavoriteResponse of(Favorite favorite) {
    return FavoriteResponse.builder()
        .favoriteId(favorite.getId())
        .vendorId(favorite.getVendorId())
        .favoritedAt(favorite.getFavoritedAt())
        // 🚨 실제 서비스에서는 User/Vendor Repository를 통해 vendorId로 상세 정보를 조회해야 합니다.
        .companyName("")
        .build();
  }
}