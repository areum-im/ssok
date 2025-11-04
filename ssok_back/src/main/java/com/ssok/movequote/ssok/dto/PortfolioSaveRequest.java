package com.ssok.movequote.ssok.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

/**
 * 파트너가 새로운 포트폴리오를 저장할 때 사용하는 요청 DTO.
 */
@Data
public class PortfolioSaveRequest {

  @NotBlank(message = "제목은 필수 입력 항목입니다.")
  @Size(max = 100, message = "제목은 100자를 초과할 수 없습니다.")
  private String title;

  @NotBlank(message = "설명은 필수 입력 항목입니다.")
  @Size(max = 500, message = "설명은 500자를 초과할 수 없습니다.")
  private String description;

  // 포트폴리오 이미지 URL 목록 (최소 1개 이상)
  @Size(min = 1, message = "포트폴리오 이미지는 최소 1개 이상 등록해야 합니다.")
  private List<String> imageUrls;
}