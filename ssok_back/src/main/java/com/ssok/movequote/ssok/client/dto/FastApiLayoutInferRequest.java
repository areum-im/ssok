package com.ssok.movequote.ssok.client.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// FastAPI의 /infer-single 엔드포인트에 필요한 폼 데이터 (파일 제외)
// 이 DTO는 Spring Boot 내부에서 FastApiClient로 전달될 때 사용
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FastApiLayoutInferRequest {
    private String userId;
    private String name;
    private String description;
    private String roomLayoutId;
}
