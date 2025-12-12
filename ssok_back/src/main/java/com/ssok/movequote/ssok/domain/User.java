package com.ssok.movequote.ssok.domain;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.GrantedAuthority;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

// MongoDB의 'users' 컬렉션에 매핑됩니다. 확인하세요
@Document (collection = "users")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor

public class User implements UserDetails {

  public static class VendorBookmark {
    private String vendorId;      // 찜한 파트너(Vendor)의 User ID
    private LocalDateTime bookmarkedAt; // 찜한 시간 (저장 시간)
  }



  @Id
  private String id; // MongoDB의 ObjectId

  @Indexed(unique = true) // 이메일 중복 허용 X
  private String email;

  private String password; // 비밀번호
  private String name;  //이름
  private String nickname; //닉네임
  private String contact; //연락
  private String address; //주소
  private String profileImageUrl; // 프로필 이미지 주소
  
  // ============== OAuth2 소셜 로그인 정보 =====================
  private String provider;      // OAuth2 Provider: "google", "kakao", "naver", "local" (일반 회원가입)
  private String providerId;    // OAuth2 Provider의 고유 ID (소셜 로그인 사용자 식별용)
  
  private List<VendorBookmark> vendorBookmarks;
  private Role role; // enum으로 사용자 역할 구분 (User 또는 Vendor(공급업체 입니다))

  // ============== 파트너 전용 회원 정보=====================
  private String companyName; // 상호명
  private String businessRegistrationNumber; // 사업자 등록 번호
  private String businessLicenseUrl; // 사업자 등록증 사본 URL
  private String vendorImageUrl;
  private List<String> serviceAreas; // 주요 서비스 지역
  private String longDescription; // 업체 소개
  private String workingHours; // 영업 시간
  private String serviceArea; // 서비스 지역
  private String experience; // 경력
  private String teamSize; // 팀 규모
  private String insurance; // 보험

  @org.springframework.data.annotation.CreatedDate
  private LocalDateTime createdAt; // 가입일 (자동 생성)

  // =======================================================
// UserDetails 구현부 (Spring Security를 위한 필수 메서드)
// =======================================================

  // 사용자의 권한 목록 반환(Role)
  @Override
  public Collection<? extends GrantedAuthority> getAuthorities() {
    return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
  }

  // 사용자의 유일 식별자로 ID 가져옴 여기서는 이메일 쓸게요
  @Override
  public String getUsername() {
    return email;
  }

  // 계정 만료, 잠금, 비밀번호 만료, 계정 활성화 여부는 MVP에서 모두 true로 설정합니다.
  @Override
  public boolean isAccountNonExpired() {
    return true;
  }

  @Override
  public boolean isAccountNonLocked() {
    return true;
  }

  @Override
  public boolean isCredentialsNonExpired() {
    return true;
  }

  @Override
  public boolean isEnabled() {
    return true; // 이메일 인증이 완료되었다고 가정 (MVP 단순화)
  }

  // =======================================================
  // Role Enum 정의 (User.java 파일 내부에 정의)
  // =======================================================
  @Getter
  @RequiredArgsConstructor
  public enum Role {
    // Spring Security 표준을 위해 'ROLE_' 접두사 없이 정의합니다.
    USER("ROLE_USER"),
    VENDOR("ROLE_VENDOR");

    private final String key;
  }
}

