package com.ssok.movequote.ssok.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 파트너가 리뷰에 답글을 작성할 때 사용하는 요청 DTO
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ReviewReplyRequest {

  @NotBlank(message = "답글 내용은 필수입니다.")
  private String vendorReply; // 파트너가 작성한 답글 내용
}
