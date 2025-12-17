// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'vendor.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

VendorDashboardResponse _$VendorDashboardResponseFromJson(
  Map<String, dynamic> json,
) => VendorDashboardResponse(
  vendorId: json['vendorId'] as String?,
  vendorName: json['vendorName'] as String?,
  averageRating: (json['averageRating'] as num?)?.toDouble(),
  reviewCount: (json['reviewCount'] as num?)?.toInt(),
  openEstimateCount: (json['openEstimateCount'] as num?)?.toInt(),
  submittedQuoteCount: (json['submittedQuoteCount'] as num?)?.toInt(),
  portfolioCount: (json['portfolioCount'] as num?)?.toInt(),
  totalRequests: (json['totalRequests'] as num?)?.toInt(),
  acceptedQuotes: (json['acceptedQuotes'] as num?)?.toInt(),
  monthlyRevenue: (json['monthlyRevenue'] as num?)?.toInt(),
  recentPortfolios: (json['recentPortfolios'] as List<dynamic>?)
      ?.map((e) => PortfolioResponse.fromJson(e as Map<String, dynamic>))
      .toList(),
);

Map<String, dynamic> _$VendorDashboardResponseToJson(
  VendorDashboardResponse instance,
) => <String, dynamic>{
  'vendorId': instance.vendorId,
  'vendorName': instance.vendorName,
  'averageRating': instance.averageRating,
  'reviewCount': instance.reviewCount,
  'openEstimateCount': instance.openEstimateCount,
  'submittedQuoteCount': instance.submittedQuoteCount,
  'portfolioCount': instance.portfolioCount,
  'totalRequests': instance.totalRequests,
  'acceptedQuotes': instance.acceptedQuotes,
  'monthlyRevenue': instance.monthlyRevenue,
  'recentPortfolios': instance.recentPortfolios,
};

VendorEstimateListResponse _$VendorEstimateListResponseFromJson(
  Map<String, dynamic> json,
) => VendorEstimateListResponse(
  id: json['id'] as String,
  layoutId: json['layoutId'] as String?,
  layoutName: json['layoutName'] as String?,
  pdfUrl: json['pdfUrl'] as String?,
  imageUrl: json['imageUrl'] as String?,
  customerName: json['customerName'] as String?,
  customerPhone: json['customerPhone'] as String?,
  moveDate: json['moveDate'] as String?,
  moveType: json['moveType'] as String?,
  fromAddress: json['fromAddress'] as String?,
  toAddress: json['toAddress'] as String?,
  status: json['status'] as String?,
  requestedAt: json['requestedAt'] as String?,
  requestMethod: json['requestMethod'] as String?,
  quotesReceived: (json['quotesReceived'] as num?)?.toInt(),
  volumeInfo: json['volumeInfo'] as String?,
  additionalRequests: json['additionalRequests'] as String?,
  totalVolume: (json['totalVolume'] as num?)?.toDouble(),
  estimatedTrucks: json['estimatedTrucks'] as String?,
  distanceKm: (json['distanceKm'] as num?)?.toDouble(),
  estimatedTravelTime: json['estimatedTravelTime'] as String?,
  classifiedTags: (json['classifiedTags'] as List<dynamic>?)
      ?.map((e) => e as String)
      .toList(),
  summarizedRequests: json['summarizedRequests'] as String?,
);

Map<String, dynamic> _$VendorEstimateListResponseToJson(
  VendorEstimateListResponse instance,
) => <String, dynamic>{
  'id': instance.id,
  'layoutId': instance.layoutId,
  'layoutName': instance.layoutName,
  'pdfUrl': instance.pdfUrl,
  'imageUrl': instance.imageUrl,
  'customerName': instance.customerName,
  'customerPhone': instance.customerPhone,
  'moveDate': instance.moveDate,
  'moveType': instance.moveType,
  'fromAddress': instance.fromAddress,
  'toAddress': instance.toAddress,
  'status': instance.status,
  'requestedAt': instance.requestedAt,
  'requestMethod': instance.requestMethod,
  'quotesReceived': instance.quotesReceived,
  'volumeInfo': instance.volumeInfo,
  'additionalRequests': instance.additionalRequests,
  'totalVolume': instance.totalVolume,
  'estimatedTrucks': instance.estimatedTrucks,
  'distanceKm': instance.distanceKm,
  'estimatedTravelTime': instance.estimatedTravelTime,
  'classifiedTags': instance.classifiedTags,
  'summarizedRequests': instance.summarizedRequests,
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
      quoteId: json['quoteId'] as String?,
      quotePrice: (json['quotePrice'] as num?)?.toInt(),
      vendorMessage: json['vendorMessage'] as String?,
      quotedAt: json['quotedAt'] as String?,
      quotedAtFormatted: json['quotedAtFormatted'] as String?,
      estimatedDuration: json['estimatedDuration'] as String?,
      estimateRequestId: json['estimateRequestId'] as String?,
      customerName: json['customerName'] as String?,
      layoutName: json['layoutName'] as String?,
      moveType: json['moveType'] as String?,
      fromAddress: json['fromAddress'] as String?,
      toAddress: json['toAddress'] as String?,
      moveDate: json['moveDate'] as String?,
      requestDate: json['requestDate'] as String?,
      status: json['status'] as String?,
      requestMethod: json['requestMethod'] as String?,
      layoutId: json['layoutId'] as String?,
      pdfUrl: json['pdfUrl'] as String?,
      imageUrl: json['imageUrl'] as String?,
      volumeInfo: json['volumeInfo'] as String?,
      additionalRequests: json['additionalRequests'] as String?,
      totalVolume: (json['totalVolume'] as num?)?.toDouble(),
      estimatedTrucks: json['estimatedTrucks'] as String?,
      distanceKm: (json['distanceKm'] as num?)?.toDouble(),
      estimatedTravelTime: json['estimatedTravelTime'] as String?,
      classifiedTags: (json['classifiedTags'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList(),
      summarizedRequests: json['summarizedRequests'] as String?,
    );

Map<String, dynamic> _$SentQuoteResponseToJson(SentQuoteResponse instance) =>
    <String, dynamic>{
      'quoteId': instance.quoteId,
      'quotePrice': instance.quotePrice,
      'vendorMessage': instance.vendorMessage,
      'quotedAt': instance.quotedAt,
      'quotedAtFormatted': instance.quotedAtFormatted,
      'estimatedDuration': instance.estimatedDuration,
      'estimateRequestId': instance.estimateRequestId,
      'customerName': instance.customerName,
      'layoutName': instance.layoutName,
      'moveType': instance.moveType,
      'fromAddress': instance.fromAddress,
      'toAddress': instance.toAddress,
      'moveDate': instance.moveDate,
      'requestDate': instance.requestDate,
      'status': instance.status,
      'requestMethod': instance.requestMethod,
      'layoutId': instance.layoutId,
      'pdfUrl': instance.pdfUrl,
      'imageUrl': instance.imageUrl,
      'volumeInfo': instance.volumeInfo,
      'additionalRequests': instance.additionalRequests,
      'totalVolume': instance.totalVolume,
      'estimatedTrucks': instance.estimatedTrucks,
      'distanceKm': instance.distanceKm,
      'estimatedTravelTime': instance.estimatedTravelTime,
      'classifiedTags': instance.classifiedTags,
      'summarizedRequests': instance.summarizedRequests,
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
