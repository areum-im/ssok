package com.ssok.movequote.ssok.dto;

import jakarta.validation.constraints.*;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class ReviewSaveRequest {

    @NotBlank(message = "리뷰를 작성할 파트너 ID는 필수입니다.")
    private String partnerId;

    @NotNull(message = "평점은 필수입니다.")
    @Min(value = 1, message = "평점은 1 이상이어야 합니다.")
    @Max(value = 5, message = "평점은 5 이하이어야 합니다.")
    private Integer rating;

    @NotBlank(message = "리뷰 내용은 필수입니다.")
    private String comment;

    @Size(max = 5, message = "리뷰 이미지는 최대 5개까지 첨부할 수 있습니다.")
    private List<String> imageUrls; // 리뷰 이미지 URL 목록

    // 어떤 견적 요청에 대한 리뷰인지 연결 (선택적)

    // 어떤 견적 요청에 대한 리뷰인지 연결 (선택적)
    private String estimateRequestId;

    // ✅ 추가된 필드들
    private String region;
    private String serviceType;
    private List<String> keywords;
}
