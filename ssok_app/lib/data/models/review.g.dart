// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'review.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

ReviewResponse _$ReviewResponseFromJson(Map<String, dynamic> json) =>
    ReviewResponse(
      reviewId: json['reviewId'] as String,
      reviewerName: json['reviewerName'] as String,
      createdAt: DateTime.parse(json['createdAt'] as String),
      projectName: json['projectName'] as String?,
      content: json['content'] as String,
      rating: (json['rating'] as num).toInt(),
      imageUrls: (json['imageUrls'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList(),
      partnerName: json['partnerName'] as String?,
      vendorId: json['vendorId'] as String?,
      region: json['region'] as String?,
      serviceType: json['serviceType'] as String?,
      keywords: (json['keywords'] as List<dynamic>?)
          ?.map((e) => e as String)
          .toList(),
      helpfulCount: (json['helpfulCount'] as num?)?.toInt(),
      vendorReply: json['vendorReply'] as String?,
      repliedAt: json['repliedAt'] == null
          ? null
          : DateTime.parse(json['repliedAt'] as String),
    );

Map<String, dynamic> _$ReviewResponseToJson(ReviewResponse instance) =>
    <String, dynamic>{
      'reviewId': instance.reviewId,
      'reviewerName': instance.reviewerName,
      'createdAt': instance.createdAt.toIso8601String(),
      'projectName': instance.projectName,
      'content': instance.content,
      'rating': instance.rating,
      'imageUrls': instance.imageUrls,
      'partnerName': instance.partnerName,
      'vendorId': instance.vendorId,
      'region': instance.region,
      'serviceType': instance.serviceType,
      'keywords': instance.keywords,
      'helpfulCount': instance.helpfulCount,
      'vendorReply': instance.vendorReply,
      'repliedAt': instance.repliedAt?.toIso8601String(),
    };
