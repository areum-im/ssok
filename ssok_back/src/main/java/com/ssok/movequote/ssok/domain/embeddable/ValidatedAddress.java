package com.ssok.movequote.ssok.domain.embeddable;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.mongodb.core.mapping.Field;

/**
 * 지오코딩을 통해 검증된 주소 정보를 나타내는 Embeddable 클래스.
 * EstimateRequest 도메인에 임베드되어 사용됩니다.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ValidatedAddress {
    @Field("fullAddress")
    private String fullAddress; // 표준화된 전체 주소 (예: "서울특별시 강남구 테헤란로 123")
    @Field("latitude")
    private double latitude;    // 위도
    @Field("longitude")
    private double longitude;   // 경도
    @Field("postalCode")
    private String postalCode;  // 우편번호
    @Field("city")
    private String city;        // 시/도
    @Field("district")
    private String district;    // 구/군
    @Field("detailAddress")
    private String detailAddress; // 상세 주소
    @Field("isValid")
    private boolean isValid;    // 주소의 유효성 여부 (Map API에서 유효하지 않다고 판단할 경우 false)
}
