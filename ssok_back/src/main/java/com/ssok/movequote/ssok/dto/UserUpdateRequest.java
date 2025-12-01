// src/main/java/com/ssok/movequote/ssok/dto/UserUpdateRequest.java

package com.ssok.movequote.ssok.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

/**
 * 사용자 정보 수정 요청 DTO
 * 이름, 연락처, 비밀번호 변경 시 사용됩니다.
 * 파트너(VENDOR) 전용 정보 수정 필드도 포함합니다.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserUpdateRequest {

  // 일반 사용자/파트너 공통 수정 필드
  private String name;
  private String contact;
  private String nickname;
  private String profileImageUrl; // 프로필 이미지 URL 필드 추가

  // 비밀번호 변경 시 사용
  // 기존 비밀번호 검증 로직은 서비스나 시큐리티 계층에서 추가할 수 있습니다.
  private String newPassword;

  // 파트너(VENDOR) 전용 정보 (User.java 도메인에 있는 필드 기반)
  private String companyName;
  private String businessRegistrationNumber;
  private String businessLicenseUrl;
  private String serviceAreas; // 서비스 지역은 문자열로 받아 서비스에서 List<String>으로 처리 (간소화)
  private String longDescription; // 업체 소개
  private String workingHours; // 영업 시간
  private String serviceArea; // 서비스 지역
  private String experience; // 경력
  private String teamSize; // 팀 규모
  private String insurance; // 보험
}