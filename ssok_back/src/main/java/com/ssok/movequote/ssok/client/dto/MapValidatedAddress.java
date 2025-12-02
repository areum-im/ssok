package com.ssok.movequote.ssok.client.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * 외부 지도 API로부터 지오코딩된 주소 정보를 담는 DTO.
 * 실제 지도 API 응답 형식에 따라 필드를 조정해야 합니다.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MapValidatedAddress {
    private String fullAddress; // 표준화된 전체 주소 (예: "서울특별시 강남구 테헤란로 123")
    private double latitude;    // 위도
    private double longitude;   // 경도
    private String postalCode;  // 우편번호 (선택 사항)
    private String city;        // 시/도
    private String district;    // 구/군 (선택 사항)
    private String detailAddress; // 상세 주소 (선택 사항)
    private boolean isValid;    // 주소의 유효성 여부
}
