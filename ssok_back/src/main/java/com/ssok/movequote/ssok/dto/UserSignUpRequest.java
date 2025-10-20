package com.ssok.movequote.ssok.dto;

import lombok.Data;

@Data
public class UserSignUpRequest {

  private String email;
  private String password;
  private String name;
  private String contact;
  private String role; // "USER" 또는 "VENDOR"

  // 파트너(VENDOR) 전용 정보
  private String companyName;
  private String businessRegistrationNumber;
  private String businessLicenseUrl;
  private String serviceAreas; // 서비스 지역은 문자열로 받아 서비스에서 List<String>으로 처리 (간소화)

}
