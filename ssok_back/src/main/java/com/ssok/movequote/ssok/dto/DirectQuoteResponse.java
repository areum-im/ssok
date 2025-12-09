package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.EstimateRequest;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DirectQuoteResponse {

    private String id; // 견적 ID
    private String vendorId; // 업체 ID (파트너 ID)
    private String estimateRequestId; // 견적 요청 ID
    private String designName; // 도면 이름
    private String companyName; // 업체명
    private String createdAt; // 요청일 (ISO Date String)
    private Long amount; // 견적 금액 (아직 받지 않았으면 null)
    private EstimateRequest.Status status; // 견적 상태
    private double rating; // 업체 평점
    private long reviewCount; // 업체 리뷰 수
    private String estimatedDuration; // 예상 소요 시간
    private String availableTime; // 가능 시간
    private String moveDate; // 이사 날짜 (ISO Date String)
    private List<String> includedServices; // 포함된 서비스
    private List<String> additionalServices; // 추가 서비스
    private String comment; // 업체 메시지
    private List<String> certifications; // 인증 목록
    private CompanyInfo companyInfo; // 업체 정보

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CompanyInfo {
        private String phone;
        private String address;
        private String businessNumber;
    }
}
