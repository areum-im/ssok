// UserSignupResponse.java
package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.domain.User.Role;
import lombok.Builder;
import lombok.Data;

import java.util.List;

/**
 * 회원가입 성공 시 클라이언트에게 반환되는 DTO.
 * 보안을 위해 User 도메인 객체의 민감 정보(비밀번호 해시, 사업자 등록번호 등)를 제외합니다.
 */
@Data
@Builder
public class UserSignupResponse {

  private String id;       // MongoDB ObjectId (사용자 고유 ID)
  private String email;
  private String name;
  private String contact;
  private Role role;       // 사용자 역할 (USER 또는 VENDOR)

  // 파트너(VENDOR) 전용 정보 (공개 가능한 정보만 포함)
  private String companyName;
  private List<String> serviceAreas;

  /**
   * User 도메인 객체를 Response DTO로 변환하는 정적 팩토리 메서드입니다.
   */
  public static UserSignupResponse of(User user) {
    return UserSignupResponse.builder()
        .id(user.getId())
        .email(user.getEmail())
        .name(user.getName())
        .contact(user.getContact())
        .role(user.getRole())
        .companyName(user.getCompanyName())
        .serviceAreas(user.getServiceAreas())
        .build();
  }
}