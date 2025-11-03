package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.Partner;
import lombok.Builder;
import lombok.Data;

import java.util.List;

/**
 * 즐겨찾기 목록 조회 시 응답 DTO
 */
@Data
@Builder
public class FavoriteResponse {

    private String partnerId; // 파트너 ID
    private String name; // 업체명
    private String profileImageUrl; // 프로필 이미지
    private double rating; // 평균 별점
    private long reviewCount; // 리뷰 개수
    private String description; // 업체 소개
    private List<String> services; // 제공 서비스 목록

    public static FavoriteResponse of(Partner partner) {
        return FavoriteResponse.builder()
                .partnerId(partner.getId())
                .name(partner.getName())
                .profileImageUrl(partner.getProfileImageUrl())
                .rating(partner.getRating())
                .reviewCount(partner.getReviewCount())
                .description(partner.getDescription())
                .services(partner.getServices())
                .build();
    }
}
