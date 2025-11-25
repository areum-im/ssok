package com.ssok.movequote.ssok.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserSignUpRequest {

  @Email(message = "유효한 이메일 형식이 아닙니다.")
  @NotBlank(message = "이메일은 필수 입력 항목입니다.")
  private String email;

  @NotBlank(message = "비밀번호는 필수 입력 항목입니다.")
  @Size(min = 8, message = "비밀번호는 8자 이상이어야 합니다.")
  private String password;

  @NotBlank(message = "이름은 필수 입력 항목입니다.")
  private String name;

  @NotBlank(message = "닉네임은 필수 입력 항목입니다.")
  private String nickname;

  private String contact;

  @NotBlank(message = "역할(Role)은 필수입니다.")
  private String role; // "USER" 또는 "VENDOR"

  // 파트너(VENDOR) 전용 정보
  private String companyName;
  private String businessRegistrationNumber;
  private String businessLicenseUrl;
  private String serviceAreas; // 서비스 지역은 문자열로 받아 서비스에서 List<String>으로 처리 (간소화)

}
