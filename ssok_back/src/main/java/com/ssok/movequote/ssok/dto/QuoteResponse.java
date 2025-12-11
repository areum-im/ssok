package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.Quote;
import com.ssok.movequote.ssok.domain.Partner;
import com.ssok.movequote.ssok.domain.User;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * 고객이 받은 견적 정보를 조회할 때 사용하는 응답 DTO
 * Quote + Partner(또는 Vendor User) 정보를 합쳐서 반환합니다.
 */
@Getter
@Builder
public class QuoteResponse {

  // ============== Quote 기본 정보 ==============
  private String id; // Quote ID
  private String estimateRequestId; // 견적 요청 ID
  private String vendorId; // 파트너(업체) ID
  private Long quotePrice; // 견적 금액
  private String vendorMessage; // 파트너 메시지
  private LocalDateTime quotedAt; // 견적 제출 시간

  // 제출된 견적 상세 조회/목록
  private String priceAdequacyComment; // Gemini 산출: 제시 가격의 적정성 분석 코멘트

  // ============== Partner/Vendor 정보 ==============
  private String companyName; // 업체명
  private Double rating; // 평점 (Partner 정보 또는 계산)
  private Long reviewCount; // 리뷰 개수
  private String profileImageUrl; // 프로필 이미지 URL
  private String vendorImageUrl; // 벤더 이미지 URL (User.vendorImageUrl)
  private List<String> certifications; // 인증/자격증 (Partner.services를 활용하거나 추후 추가)

  // ============== 추가 정보 ==============
  private String contact; // 연락처 (User.contact)
  private String address; // 주소 (User.address)
  private String businessRegistrationNumber; // 사업자 등록번호
  private String responseTime; // 응답 시간 (예: "15분 전", "1시간 전")
  private Boolean isNew; // 신규 견적 여부 (24시간 이내)

  /**
   * Quote + Partner + User 정보를 조합하여 QuoteResponse를 생성합니다.
   *
   * @param quote   Quote 도메인 객체
   * @param partner Partner 도메인 객체 (nullable, 없으면 User 정보 사용)
   * @param vendor  Vendor(파트너) User 도메인 객체
   * @return QuoteResponse
   */
  public static QuoteResponse of(Quote quote, Partner partner, User vendor) {
    // 응답 시간 계산 (예: "15분 전", "1시간 전", "2일 전")
    String responseTime = calculateResponseTime(quote.getQuotedAt());

    // 신규 견적 여부 (24시간 이내)
    boolean isNew = ChronoUnit.HOURS.between(quote.getQuotedAt(), LocalDateTime.now()) <= 24;

    // Partner 정보가 있으면 우선 사용, 없으면 User 정보 사용
    String companyName = (partner != null && partner.getName() != null)
        ? partner.getName()
        : (vendor != null ? vendor.getCompanyName() : "알 수 없는 업체");

    Double rating = (partner != null) ? partner.getRating() : 0.0;
    Long reviewCount = (partner != null) ? partner.getReviewCount() : 0L;
    String profileImageUrl = (partner != null) ? partner.getProfileImageUrl() : null;
    List<String> certifications = (partner != null) ? partner.getServices() : List.of();

    return QuoteResponse.builder()
        // Quote 정보
        .id(quote.getId())
        .estimateRequestId(quote.getEstimateRequestId())
        .vendorId(quote.getVendorId())
        .quotePrice(quote.getQuotePrice())
        .vendorMessage(quote.getVendorMessage())
        .quotedAt(quote.getQuotedAt())
        // Partner 정보
        .companyName(companyName)
        .rating(rating)
        .reviewCount(reviewCount)
        .profileImageUrl(profileImageUrl)
        .certifications(certifications)
        // Gemini 가격산출
        .priceAdequacyComment(quote.getPriceAdequacyComment()) // Quote 도메인에서 가져와 매핑
        // User(Vendor) 정보
        .vendorImageUrl(vendor != null ? vendor.getVendorImageUrl() : null)
        .contact((vendor != null && vendor.getContact() != null && !vendor.getContact().isEmpty())
            ? vendor.getContact()
            : (partner != null ? partner.getContact() : null))
        .address((vendor != null && vendor.getAddress() != null && !vendor.getAddress().isEmpty())
            ? vendor.getAddress()
            : (partner != null ? partner.getRegion() : null))
        .businessRegistrationNumber((vendor != null && vendor.getBusinessRegistrationNumber() != null
            && !vendor.getBusinessRegistrationNumber().isEmpty())
                ? vendor.getBusinessRegistrationNumber()
                : (partner != null ? partner.getBusinessNumber() : null))
        // 계산된 정보
        .responseTime(responseTime)
        .isNew(isNew)
        .build();
  }

  /**
   * 견적 제출 시간으로부터 경과 시간을 계산하여 문자열로 반환합니다.
   * 예: "15분 전", "1시간 전", "2일 전"
   */
  private static String calculateResponseTime(LocalDateTime quotedAt) {
    LocalDateTime now = LocalDateTime.now();

    long minutes = ChronoUnit.MINUTES.between(quotedAt, now);
    if (minutes < 60) {
      return minutes + "분 전";
    }

    long hours = ChronoUnit.HOURS.between(quotedAt, now);
    if (hours < 24) {
      return hours + "시간 전";
    }

    long days = ChronoUnit.DAYS.between(quotedAt, now);
    return days + "일 전";
  }

  /**
   * Quote 정보만으로 QuoteResponse를 생성합니다. (Partner/Vendor 정보 없음)
   * 주로 테스트나 간단한 조회에 사용됩니다.
   */
  public static QuoteResponse ofQuoteOnly(Quote quote) {
    // 💡 [수정] ofQuoteOnly에서도 priceAdequacyComment가 매핑되도록 수정
    return QuoteResponse.builder()
        .id(quote.getId())
        .estimateRequestId(quote.getEstimateRequestId())
        .vendorId(quote.getVendorId())
        .quotePrice(quote.getQuotePrice())
        .vendorMessage(quote.getVendorMessage())
        .quotedAt(quote.getQuotedAt())
        .priceAdequacyComment(quote.getPriceAdequacyComment())
        // 파트너 정보는 null로 처리되어야 함
        .companyName("알 수 없는 업체")
        .rating(0.0)
        .reviewCount(0L)
        .isNew(ChronoUnit.HOURS.between(quote.getQuotedAt(), LocalDateTime.now()) <= 24)
        .responseTime(calculateResponseTime(quote.getQuotedAt()))
        .build();
  }
}
