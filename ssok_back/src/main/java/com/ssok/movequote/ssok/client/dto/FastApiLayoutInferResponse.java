package com.ssok.movequote.ssok.client.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// FastAPI의 /infer-single 엔드포인트의 응답 DTO
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FastApiLayoutInferResponse {
    private String id; // MongoDB에 저장된 Layout의 ID
    private String layoutData; // 3D 레이아웃 JSON 데이터 (String 형태)
    private String thumbnailImage; // Base64 인코딩된 썸네일 이미지
}
