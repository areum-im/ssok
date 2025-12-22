package com.ssok.movequote.ssok.dto;

import lombok.Getter;
import lombok.Setter;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;

/**
 * 이사 완료 처리 요청 DTO
 * 파트너가 이사 완료 시 사진과 메시지를 전송
 */
@Getter
@Setter
public class CompleteMoveRequest {

    @NotEmpty(message = "최소 1장의 사진이 필요합니다")
    private List<String> completionPhotos; // 이사 완료 사진 URL 리스트

    private String completionMessage; // 파트너 완료 메시지 (선택)
}
