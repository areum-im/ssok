import 'package:json_annotation/json_annotation.dart';

part 'vendor.g.dart';

/// [응답] 벤더 대시보드 통계
/// 백엔드: VendorDashboardResponse (ssok_back/dto/VendorDashboardResponse.java)
@JsonSerializable()
class VendorDashboardResponse {
  final String? vendorId;
  final String? vendorName;
  final double? averageRating;
  final int? reviewCount;
  final int? openEstimateCount;
  final int? submittedQuoteCount;
  final int? portfolioCount;
  final int? totalRequests;
  final int? acceptedQuotes;
  final int? monthlyRevenue;
  final List<PortfolioResponse>? recentPortfolios;

  VendorDashboardResponse({
    this.vendorId,
    this.vendorName,
    this.averageRating,
    this.reviewCount,
    this.openEstimateCount,
    this.submittedQuoteCount,
    this.portfolioCount,
    this.totalRequests,
    this.acceptedQuotes,
    this.monthlyRevenue,
    this.recentPortfolios,
  });

  factory VendorDashboardResponse.fromJson(Map<String, dynamic> json) =>
      _$VendorDashboardResponseFromJson(json);

  Map<String, dynamic> toJson() => _$VendorDashboardResponseToJson(this);
}

/// [응답] 견적 요청 목록
/// 백엔드: VendorEstimateListResponse (ssok_back/dto/VendorEstimateListResponse.java)
@JsonSerializable()
class VendorEstimateListResponse {
  final String id; // 견적 요청 ID
  final String? layoutId; // 연결된 3D 배치도 ID
  final String? layoutName; // 도면 이름
  final String? pdfUrl; // 도면 PDF URL
  final String? imageUrl; // 도면 이미지 URL
  final String? customerName; // 고객 이름
  final String? customerPhone; // 고객 전화번호

  // 이사 정보
  final String? moveDate; // LocalDate
  final String? moveType; // 이사 종류
  final String? fromAddress;
  final String? toAddress;

  // 상태 및 시간
  final String? status; // PENDING, QUOTED, ACCEPTED, REJECTED, EXPIRED
  final String? requestedAt; // LocalDateTime
  final String? requestMethod; // AUCTION, DIRECT

  // 견적 정보
  final int? quotesReceived; // 받은 견적 수

  // 추가 정보
  final String? volumeInfo;
  final String? additionalRequests;

  // AI 분석
  final double? totalVolume;
  final String? estimatedTrucks;
  final double? distanceKm;
  final String? estimatedTravelTime;
  final List<String>? classifiedTags;
  final String? summarizedRequests;

  VendorEstimateListResponse({
    required this.id,
    this.layoutId,
    this.layoutName,
    this.pdfUrl,
    this.imageUrl,
    this.customerName,
    this.customerPhone,
    this.moveDate,
    this.moveType,
    this.fromAddress,
    this.toAddress,
    this.status,
    this.requestedAt,
    this.requestMethod,
    this.quotesReceived,
    this.volumeInfo,
    this.additionalRequests,
    this.totalVolume,
    this.estimatedTrucks,
    this.distanceKm,
    this.estimatedTravelTime,
    this.classifiedTags,
    this.summarizedRequests,
  });

  factory VendorEstimateListResponse.fromJson(Map<String, dynamic> json) =>
      _$VendorEstimateListResponseFromJson(json);

  Map<String, dynamic> toJson() => _$VendorEstimateListResponseToJson(this);
}

/// [요청] 견적 제출
/// 웹: VendorQuoteSubmitRequest (src/types/index.ts)
@JsonSerializable(createFactory: false)
class VendorQuoteSubmitRequest {
  final String requestId; // estimateRequestId → requestId
  final int quotePrice; // estimatedPrice → quotePrice
  final String? vendorMessage; // description → vendorMessage
  final String? estimatedDuration; // int → String (예: "4-5시간")
  final String? availableTime; // 추가

  VendorQuoteSubmitRequest({
    required this.requestId,
    required this.quotePrice,
    this.vendorMessage,
    this.estimatedDuration,
    this.availableTime,
  });

  Map<String, dynamic> toJson() => {
    'requestId': requestId,
    'quotePrice': quotePrice,
    if (vendorMessage != null) 'vendorMessage': vendorMessage,
    if (estimatedDuration != null) 'estimatedDuration': estimatedDuration,
    if (availableTime != null) 'availableTime': availableTime,
  };
}

/// [응답] 보낸 견적
/// 백엔드: SentQuoteResponse (ssok_back/dto/SentQuoteResponse.java)
@JsonSerializable()
class SentQuoteResponse {
  // Quote 정보
  final String? quoteId;
  final int? quotePrice; // Long in backend
  final String? vendorMessage;
  final String? quotedAt; // LocalDateTime
  final String? quotedAtFormatted;
  final String? estimatedDuration;

  // EstimateRequest 정보
  final String? estimateRequestId;
  final String? customerName;
  final String? layoutName;
  final String? moveType;
  final String? fromAddress;
  final String? toAddress;
  final String? moveDate;
  final String? requestDate;
  final String? status;

  // Layout 정보
  final String? requestMethod;
  final String? layoutId;
  final String? pdfUrl;
  final String? imageUrl;
  final String? volumeInfo;
  final String? additionalRequests;

  // AI 분석
  final double? totalVolume;
  final String? estimatedTrucks;
  final double? distanceKm;
  final String? estimatedTravelTime;
  final List<String>? classifiedTags;
  final String? summarizedRequests;

  SentQuoteResponse({
    this.quoteId,
    this.quotePrice,
    this.vendorMessage,
    this.quotedAt,
    this.quotedAtFormatted,
    this.estimatedDuration,
    this.estimateRequestId,
    this.customerName,
    this.layoutName,
    this.moveType,
    this.fromAddress,
    this.toAddress,
    this.moveDate,
    this.requestDate,
    this.status,
    this.requestMethod,
    this.layoutId,
    this.pdfUrl,
    this.imageUrl,
    this.volumeInfo,
    this.additionalRequests,
    this.totalVolume,
    this.estimatedTrucks,
    this.distanceKm,
    this.estimatedTravelTime,
    this.classifiedTags,
    this.summarizedRequests,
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
