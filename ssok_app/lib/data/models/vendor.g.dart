// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

VendorDashboardResponse _$VendorDashboardResponseFromJson(
  Map<String, dynamic> json,
) => VendorDashboardResponse(
  totalEstimateRequests: (json['totalEstimateRequests'] as num).toInt(),
  totalSentQuotes: (json['totalSentQuotes'] as num).toInt(),
  acceptedQuotes: (json['acceptedQuotes'] as num).toInt(),
  totalReviews: (json['totalReviews'] as num).toInt(),
  averageRating: (json['averageRating'] as num).toDouble(),
  totalPortfolios: (json['totalPortfolios'] as num).toInt(),
);

Map<String, dynamic> _$VendorDashboardResponseToJson(
  VendorDashboardResponse instance,
) => <String, dynamic>{
  'totalEstimateRequests': instance.totalEstimateRequests,
  'totalSentQuotes': instance.totalSentQuotes,
  'acceptedQuotes': instance.acceptedQuotes,
  'totalReviews': instance.totalReviews,
  'averageRating': instance.averageRating,
  'totalPortfolios': instance.totalPortfolios,
};

VendorEstimateListResponse _$VendorEstimateListResponseFromJson(
  Map<String, dynamic> json,
) => VendorEstimateListResponse(
  estimateId: json['estimateId'] as String,
  userId: json['userId'] as String,
  userName: json['userName'] as String,
  userContact: json['userContact'] as String,
  requestType: json['requestType'] as String,
  status: json['status'] as String,
  createdAt: json['createdAt'] as String,
  moveDate: json['moveDate'] as String?,
  origin: json['origin'] as String?,
  destination: json['destination'] as String?,
  buildingType: json['buildingType'] as String?,
  floor: (json['floor'] as num?)?.toInt(),
  hasElevator: json['hasElevator'] as bool?,
  specialRequests: json['specialRequests'] as String?,
  hasReceivedQuote: json['hasReceivedQuote'] as bool,
);

Map<String, dynamic> _$VendorEstimateListResponseToJson(
  VendorEstimateListResponse instance,
) => <String, dynamic>{
  'estimateId': instance.estimateId,
  'userId': instance.userId,
  'userName': instance.userName,
  'userContact': instance.userContact,
  'requestType': instance.requestType,
  'status': instance.status,
  'createdAt': instance.createdAt,
  'moveDate': instance.moveDate,
  'origin': instance.origin,
  'destination': instance.destination,
  'buildingType': instance.buildingType,
  'floor': instance.floor,
  'hasElevator': instance.hasElevator,
  'specialRequests': instance.specialRequests,
  'hasReceivedQuote': instance.hasReceivedQuote,
};

Map<String, dynamic> _$VendorQuoteSubmitRequestToJson(
  VendorQuoteSubmitRequest instance,
) => <String, dynamic>{
  'estimateRequestId': instance.estimateRequestId,
  'estimatedPrice': instance.estimatedPrice,
  'moveDate': instance.moveDate,
  'description': instance.description,
  'estimatedDuration': instance.estimatedDuration,
};

SentQuoteResponse _$SentQuoteResponseFromJson(Map<String, dynamic> json) =>
    SentQuoteResponse(
      quoteId: json['quoteId'] as String,
      estimateRequestId: json['estimateRequestId'] as String,
      userId: json['userId'] as String,
      userName: json['userName'] as String,
      userContact: json['userContact'] as String,
      estimatedPrice: (json['estimatedPrice'] as num).toInt(),
      moveDate: json['moveDate'] as String?,
      description: json['description'] as String?,
      estimatedDuration: (json['estimatedDuration'] as num?)?.toInt(),
      status: json['status'] as String,
      createdAt: json['createdAt'] as String,
      origin: json['origin'] as String?,
      destination: json['destination'] as String?,
      buildingType: json['buildingType'] as String?,
    );

Map<String, dynamic> _$SentQuoteResponseToJson(SentQuoteResponse instance) =>
    <String, dynamic>{
      'quoteId': instance.quoteId,
      'estimateRequestId': instance.estimateRequestId,
      'userId': instance.userId,
      'userName': instance.userName,
      'userContact': instance.userContact,
      'estimatedPrice': instance.estimatedPrice,
      'moveDate': instance.moveDate,
      'description': instance.description,
      'estimatedDuration': instance.estimatedDuration,
      'status': instance.status,
      'createdAt': instance.createdAt,
      'origin': instance.origin,
      'destination': instance.destination,
      'buildingType': instance.buildingType,
    };

PortfolioResponse _$PortfolioResponseFromJson(Map<String, dynamic> json) =>
    PortfolioResponse(
      portfolioId: json['portfolioId'] as String,
      title: json['title'] as String,
      description: json['description'] as String?,
      imageUrls: (json['imageUrls'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList(),
      projectDate: json['projectDate'] as String?,
      createdAt: json['createdAt'] as String,
    );

Map<String, dynamic> _$PortfolioResponseToJson(PortfolioResponse instance) =>
    <String, dynamic>{
      'portfolioId': instance.portfolioId,
      'title': instance.title,
      'description': instance.description,
      'imageUrls': instance.imageUrls,
      'projectDate': instance.projectDate,
      'createdAt': instance.createdAt,
    };

Map<String, dynamic> _$PortfolioSaveRequestToJson(
  PortfolioSaveRequest instance,
) => <String, dynamic>{
  'title': instance.title,
  'description': instance.description,
  'imageUrls': instance.imageUrls,
  'projectDate': instance.projectDate,
};
