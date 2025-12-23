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
public class ReverseAuctionResponse {

    private String id; // 역경매 ID (EstimateRequest ID)
    private String designName; // 요청한 도면 이름
    private String createdAt; // 견적 요청 생성일 (ISO Date String)
    private int quotesReceived; // 받은 견적 수
    private EstimateRequest.Status status; // 역경매 상태
    private String fromAddress; // 출발지 주소 추가
    private String toAddress;   // 도착지 주소 추가
    private boolean hasReview;  // 💡 리뷰 작성 여부 추가

    private List<QuoteDetail> quotes; // 상세 견적 목록

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuoteDetail {
        private String id; // 견적 ID
        private String vendorId; // 업체 ID (파트너 ID)
        private String companyName; // 업체명
        private long amount; // 견적 금액
        private String createdAt; // 견적 생성일 (ISO Date String)
        private String moveDate;    // 이사 날짜 (ISO Date String) - 추가
        private QuoteStatus status; // 견적 상태
        private double rating; // 업체 평점
        private long reviewCount; // 업체 리뷰 수
        private String estimatedDuration; // 예상 소요 시간
        private String availableTime; // 가능 시간
        private List<String> includedServices; // 포함된 서비스
        private List<String> additionalServices; // 추가 서비스
        private String comment; // 업체 메시지
        private List<String> certifications; // 인증 목록
        private CompanyInfo companyInfo; // 업체 정보
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CompanyInfo {
        private String phone;
        private String address;
        private String businessNumber;
    }

    // 프론트엔드와 상태 이름 통일을 위한 Enum
    public enum QuoteStatus {
        PENDING, ACCEPTED, REJECTED, COMPLETED, DEPOSIT_PAID, MOVE_COMPLETED, BALANCE_PAID
    }
}
