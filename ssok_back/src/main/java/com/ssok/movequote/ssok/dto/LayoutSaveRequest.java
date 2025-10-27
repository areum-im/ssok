package com.ssok.movequote.ssok.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class LayoutSaveRequest {

  // 사용자가 지정한 레이아웃 이름 (필수)
  @NotBlank(message = "레이아웃 이름은 필수 입력 항목입니다.")
  private String name;

  // 3D 씬의 전체 JSON 데이터 (String 형태로 저장)
  @NotBlank(message = "배치도 데이터는 필수입니다.")
  private String layoutData;

  // 사용자의 메모/설명 (선택 사항)
  private String description;


  // 추가된 필드 : 평면도 및 3D 뷰 이미지 URL
  private String floorPlanImageURL;
  private String threeDViewImageURL;
}