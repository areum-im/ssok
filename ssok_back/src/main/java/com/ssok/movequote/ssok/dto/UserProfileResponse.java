// src/main/java/.../dto/UserProfileResponse.java (신규 생성)

package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.User;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserProfileResponse {

  private String id;
  private String name;
  private String email;
  private String contact;
  private String address;
  private String profileImageUrl;

  // User 도메인 객체를 Response DTO로 변환
  public static UserProfileResponse of(User user) {
    return UserProfileResponse.builder()
        .id(user.getId())
        .name(user.getName())
        .email(user.getEmail())
        .contact(user.getContact())
        .address(user.getAddress())
        .profileImageUrl(user.getProfileImageUrl())
        .build();
  }
}