import 'package:json_annotation/json_annotation.dart';

part 'vendor.g.dart';

/// [응답] 벤더 대시보드 통계
/// 웹: VendorDashboardResponse (src/types/index.ts)
@JsonSerializable()
class VendorDashboardResponse {
  final int totalEstimateRequests; // 받은 견적 요청 수
  final int totalSentQuotes; // 보낸 견적 수
  final int acceptedQuotes; // 수락된 견적 수
  final int totalReviews; // 총 리뷰 수
  final double averageRating; // 평균 평점
  final int totalPortfolios; // 총 포트폴리오 수

  VendorDashboardResponse({
    required this.totalEstimateRequests,
    required this.totalSentQuotes,
    required this.acceptedQuotes,
    required this.totalReviews,
    required this.averageRating,
    required this.totalPortfolios,
  });

  factory VendorDashboardResponse.fromJson(Map<String, dynamic> json) =>
      _$VendorDashboardResponseFromJson(json);

  Map<String, dynamic> toJson() => _$VendorDashboardResponseToJson(this);
}

/// [응답] 견적 요청 목록
/// 웹: VendorEstimateListResponse (src/types/index.ts)
@JsonSerializable()
class VendorEstimateListResponse {
  final String estimateId;
  final String userId;
  final String userName;
  final String userContact;
  final String requestType; // "AUCTION" 또는 "DIRECT"
  final String status; // "PENDING", "QUOTED", "ACCEPTED", "REJECTED", "EXPIRED"
  final String createdAt; // ISO Date String
  final String? moveDate;
  final String? origin;
  final String? destination;
  final String? buildingType;
  final int? floor;
  final bool? hasElevator;
  final String? specialRequests;
  final bool hasReceivedQuote; // 내가 견적을 보냈는지 여부

  VendorEstimateListResponse({
    required this.estimateId,
    required this.userId,
    required this.userName,
    required this.userContact,
    required this.requestType,
    required this.status,
    required this.createdAt,
    this.moveDate,
    this.origin,
    this.destination,
    this.buildingType,
    this.floor,
    this.hasElevator,
    this.specialRequests,
    required this.hasReceivedQuote,
  });

  factory VendorEstimateListResponse.fromJson(Map<String, dynamic> json) =>
      _$VendorEstimateListResponseFromJson(json);

  Map<String, dynamic> toJson() => _$VendorEstimateListResponseToJson(this);
}

/// [요청] 견적 제출
/// 웹: VendorQuoteSubmitRequest (src/types/index.ts)
@JsonSerializable(createFactory: false)
class VendorQuoteSubmitRequest {
  final String estimateRequestId;
  final int estimatedPrice;
  final String? moveDate;
  final String? description;
  final int? estimatedDuration;

  VendorQuoteSubmitRequest({
    required this.estimateRequestId,
    required this.estimatedPrice,
    this.moveDate,
    this.description,
    this.estimatedDuration,
  });

  Map<String, dynamic> toJson() => _$VendorQuoteSubmitRequestToJson(this);
}

/// [응답] 보낸 견적
/// 웹: SentQuoteResponse (src/types/index.ts)
@JsonSerializable()
class SentQuoteResponse {
  final String quoteId;
  final String estimateRequestId;
  final String userId;
  final String userName;
  final String userContact;
  final int estimatedPrice;
  final String? moveDate;
  final String? description;
  final int? estimatedDuration;
  final String status; // "PENDING", "ACCEPTED", "REJECTED"
  final String createdAt; // ISO Date String

  // 견적 요청 정보
  final String? origin;
  final String? destination;
  final String? buildingType;

  SentQuoteResponse({
    required this.quoteId,
    required this.estimateRequestId,
    required this.userId,
    required this.userName,
    required this.userContact,
    required this.estimatedPrice,
    this.moveDate,
    this.description,
    this.estimatedDuration,
    required this.status,
    required this.createdAt,
    this.origin,
    this.destination,
    this.buildingType,
  });

  factory SentQuoteResponse.fromJson(Map<String, dynamic> json) =>
      _$SentQuoteResponseFromJson(json);

  Map<String, dynamic> toJson() => _$SentQuoteResponseToJson(this);
}

/// [응답] 포트폴리오
/// 웹: PortfolioResponse (src/types/index.ts)
@JsonSerializable()
class PortfolioResponse {
  final String portfolioId;
  final String title;
  final String? description;
  final List<String>? imageUrls;
  final String? projectDate;
  final String createdAt; // ISO Date String

  PortfolioResponse({
    required this.portfolioId,
    required this.title,
    this.description,
    this.imageUrls,
    this.projectDate,
    required this.createdAt,
  });

  factory PortfolioResponse.fromJson(Map<String, dynamic> json) =>
      _$PortfolioResponseFromJson(json);

  Map<String, dynamic> toJson() => _$PortfolioResponseToJson(this);
}

/// [요청] 포트폴리오 저장
/// 웹: PortfolioSaveRequest (src/types/index.ts)
@JsonSerializable(createFactory: false)
class PortfolioSaveRequest {
  final String title;
  final String? description;
  final List<String>? imageUrls;
  final String? projectDate;

  PortfolioSaveRequest({
    required this.title,
    this.description,
    this.imageUrls,
    this.projectDate,
  });

  Map<String, dynamic> toJson() => _$PortfolioSaveRequestToJson(this);
}
