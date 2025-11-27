package com.ssok.movequote.ssok.dto;

import lombok.Builder;
import lombok.Data;

// 로그인 성공 시 클라이언트에게 JWT 토큰과 함께 반환하는 객체
@Data
@Builder
public class UserLoginResponse {

  private String token; // JWT 토큰
  private String email;
  private String role; // 사용자 역할 (USER 또는 VENDOR)
  private String createdAt; // 가입일 (ISO Date String)
  private String companyName; // 업체명 (VENDOR인 경우)
}