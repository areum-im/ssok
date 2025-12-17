// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'partner.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

Partner _$PartnerFromJson(Map<String, dynamic> json) => Partner(
  id: json['id'] as String,
  category: json['category'] as String,
  region: json['region'] as String,
  name: json['name'] as String,
  rating: (json['rating'] as num?)?.toDouble(),
  reviewCount: (json['reviewCount'] as num?)?.toInt(),
  services: (json['services'] as List<dynamic>)
      .map((e) => e as String)
      .toList(),
  description: json['description'] as String,
  profileImageUrl: json['profileImageUrl'] as String?,
  serviceArea: json['serviceArea'] as String?,
  createdAt: json['createdAt'] as String?,
);

Map<String, dynamic> _$PartnerToJson(Partner instance) => <String, dynamic>{
  'id': instance.id,
  'category': instance.category,
  'region': instance.region,
  'name': instance.name,
  'rating': instance.rating,
  'reviewCount': instance.reviewCount,
  'services': instance.services,
  'description': instance.description,
  'profileImageUrl': instance.profileImageUrl,
  'serviceArea': instance.serviceArea,
  'createdAt': instance.createdAt,
};

PartnerListResponse _$PartnerListResponseFromJson(Map<String, dynamic> json) =>
    PartnerListResponse(
      partners: (json['partners'] as List<dynamic>)
          .map((e) => Partner.fromJson(e as Map<String, dynamic>))
          .toList(),
      totalElements: (json['totalElements'] as num).toInt(),
      totalPages: (json['totalPages'] as num?)?.toInt(),
    );

Map<String, dynamic> _$PartnerListResponseToJson(
  PartnerListResponse instance,
) => <String, dynamic>{
  'partners': instance.partners,
  'totalElements': instance.totalElements,
  'totalPages': instance.totalPages,
};
