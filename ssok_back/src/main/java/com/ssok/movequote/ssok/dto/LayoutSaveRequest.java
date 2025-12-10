package com.ssok.movequote.ssok.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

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

    // HW가 추가 - 썸네일 이미지 (Base64 PNG, 선택 사항)
    private String thumbnailImage;

    // HW가 추가 - 작업공간(room) ID (선택 사항)
    private String roomLayoutId;
}
