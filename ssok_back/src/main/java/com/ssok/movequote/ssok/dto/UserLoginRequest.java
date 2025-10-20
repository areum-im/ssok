package com.ssok.movequote.ssok.dto;

import lombok.Data;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

// 로그인 요청 시 클라이언트로부터 받는 데이터를 담는 객체
@Data
public class UserLoginRequest {

  @Email //이메일 형식 유효성 검사
  @NotBlank // null, empty, whitespace만 있는 문자열 금지
  private String email;

  @NotBlank
  private String password;
}