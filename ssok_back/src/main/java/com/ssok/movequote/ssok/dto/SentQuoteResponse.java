package com.ssok.movequote.ssok.dto;

import com.ssok.movequote.ssok.domain.Quote;
import com.ssok.movequote.ssok.domain.EstimateRequest;
import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.domain.Layout;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * 파트너가 보낸 견적 목록 조회 시 사용하는 응답 DTO
 * Quote + EstimateRequest + User + Layout 정보를 합쳐서 반환합니다.
 */
@Getter
@Builder
public class SentQuoteResponse {

  // ============== Quote 정보 ==============
  private String quoteId; // 견적 ID
  private Long quotePrice; // 제출한 견적 금액
  private String vendorMessage; // 파트너가 남긴 메시지
  private LocalDateTime quotedAt; // 견적 제출 시간
  private String quotedAtFormatted; // 견적 제출 시간 (포맷: "2025.01.15")
  private String estimatedDuration; // 예상 소요 시간 (추가)
  private Integer workersCount; // 작업 인원 수

  // ============== EstimateRequest 정보 ==============
  private String estimateRequestId; // 견적 요청 ID
  private String customerName; // 고객명
  private String layoutName; // 평면도 이름
  private String moveType; // 이사 종류 (가정이사, 사무실이사 등)
  private String fromAddress; // 출발 주소
  private String toAddress; // 도착 주소
  private String moveDate; // 이사 예정일
  private String requestDate; // 요청일
  private String status; // 견적 요청 상태
  // ============== Layout 정보 ==============
  private String requestMethod; // 요청 방식 (AUCTION, DIRECT)
  private String layoutId; // 레이아웃 ID
  private String pdfUrl; // 도면 PDF URL
  private String imageUrl; // 도면 이미지 URL
  private String volumeInfo; // 부피 정보
  private String additionalRequests; // 추가 요청사항

  // AI 및 상세 분석 데이터
  private Double totalVolume; // 총 물량 (CBM/톤)
  private String estimatedTrucks; // 예상 트럭 수
  private Double distanceKm; // 이동 거리 (km)
  private String estimatedTravelTime; // 예상 이동 시간
  private List<String> classifiedTags; // 분석 태그
  private String summarizedRequests; // 요약된 요청사항

  // ============== Building 정보 ==============
  private Object fromBuildingInfo; // 출발지 건물 정보 (BuildingInfo or similar)
  private Object toBuildingInfo; // 도착지 건물 정보

  /**
   * Quote + EstimateRequest + User + Layout을 조합하여 SentQuoteResponse를 생성합니다.
   */
  public static SentQuoteResponse of(Quote quote, EstimateRequest estimateRequest, User customer, Layout layout) {
    DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy.MM.dd");

    // moveDate 포맷 (LocalDate -> String)
    String moveDateStr = "";
    if (estimateRequest.getMoveDate() != null) {
      moveDateStr = estimateRequest.getMoveDate().format(formatter);
    }

    // requestDate 포맷 (LocalDateTime -> String)
    String requestDateStr = "";
    if (estimateRequest.getRequestedAt() != null) {
      requestDateStr = estimateRequest.getRequestedAt().format(formatter);
    }

    // customerName (User의 name)
    String customerName = (customer != null) ? customer.getName() : "고객";

    // layoutName (Layout의 name)
    String layoutName = "";
    String layoutId = "";
    String pdfUrl = "";
    String imageUrl = "";

    if (layout != null) {
      if (layout.getName() != null)
        layoutName = layout.getName();
      if (layout.getId() != null)
        layoutId = layout.getId();
      if (layout.getPdfUrl() != null)
        pdfUrl = layout.getPdfUrl();
      if (layout.getImageUrl() != null)
        imageUrl = layout.getImageUrl();
    } else {
      layoutName = "평면도";
    }

    // moveType 추정 (volumeInfo나 다른 정보로부터 유추, 기본값 "가정이사")
    String moveType = "가정이사";
    if (estimateRequest.getMoveType() != null) {
      moveType = estimateRequest.getMoveType();
    } else if (estimateRequest.getVolumeInfo() != null && estimateRequest.getVolumeInfo().contains("사무실")) {
      moveType = "사무실이사";
    }

    // 추가 요청사항 및 부피 정보
    String volumeInfo = estimateRequest.getVolumeInfo();
    String additionalRequests = estimateRequest.getAdditionalRequests();

    return SentQuoteResponse.builder()
        // Quote 정보
        .quoteId(quote.getId())
        .quotePrice(quote.getQuotePrice())
        .vendorMessage(quote.getVendorMessage())
        .estimatedDuration(quote.getEstimatedDuration()) // 추가
        .workersCount(quote.getWorkersCount()) // 작업 인원 수
        .quotedAt(quote.getQuotedAt())
        .quotedAtFormatted(quote.getQuotedAt() != null
            ? quote.getQuotedAt().format(formatter)
            : "")
        // EstimateRequest 정보
        .estimateRequestId(estimateRequest.getId())
        .customerName(customerName)
        .layoutName(layoutName)
        .moveType(moveType)
        .fromAddress(estimateRequest.getFromAddress() != null ? estimateRequest.getFromAddress() : "")
        .toAddress(estimateRequest.getToAddress() != null ? estimateRequest.getToAddress() : "")
        .moveDate(moveDateStr)
        .requestDate(requestDateStr)
        .status(estimateRequest.getStatus() != null ? estimateRequest.getStatus().name() : "REQUESTED")
        .requestMethod(
            estimateRequest.getRequestMethod() != null ? estimateRequest.getRequestMethod().name() : "AUCTION")
        // Layout Detail 정보
        .layoutId(layoutId)
        .pdfUrl(pdfUrl)
        .imageUrl(imageUrl)
        .volumeInfo(volumeInfo)
        .additionalRequests(additionalRequests)
        // AI 및 상세 분석 데이터 매핑
        .totalVolume(estimateRequest.getTotalVolume())
        .estimatedTrucks(estimateRequest.getEstimatedTrucks())
        .distanceKm(estimateRequest.getDistanceKm())
        .estimatedTravelTime(estimateRequest.getEstimatedTravelTime())
        .classifiedTags(estimateRequest.getClassifiedTags())
        .summarizedRequests(estimateRequest.getSummarizedRequests())
        // Building 정보
        .fromBuildingInfo(estimateRequest.getFromBuildingInfo())
        .toBuildingInfo(estimateRequest.getToBuildingInfo())
        .build();
  }
}
