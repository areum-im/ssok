import 'package:json_annotation/json_annotation.dart';

part 'partner.g.dart';

/// 파트너(업체) 정보
/// 웹: PartnerResponse (src/types/index.ts)
@JsonSerializable()
class Partner {
  final String id;
  final String category;
  final String region;
  final String name;
  final double? rating;
  final int? reviewCount;
  final List<String> services;
  final String description;
  final String? profileImageUrl;
  final String? serviceArea;
  final String? createdAt;

  Partner({
    required this.id,
    required this.category,
    required this.region,
    required this.name,
    this.rating,
    this.reviewCount,
    required this.services,
    required this.description,
    this.profileImageUrl,
    this.serviceArea,
    this.createdAt,
  });

  factory Partner.fromJson(Map<String, dynamic> json) =>
      _$PartnerFromJson(json);

  Map<String, dynamic> toJson() => _$PartnerToJson(this);

  /// UI 표시용: 배지 여부 판단
  bool get isCertified => (rating ?? 0) >= 4.8;
  bool get isHot => (reviewCount ?? 0) >= 500;
  bool get isTopRated => (rating ?? 0) >= 4.9;

  /// UI 표시용: 로고 이모지
  String get logo {
    if (services.contains('아파트')) return '🏢';
    if (services.contains('오피스텔')) return '🏬';
    if (services.contains('원룸')) return '🏠';
    if (services.contains('투룸')) return '🏡';
    if (services.contains('쓰리룸')) return '🏘️';
    if (services.contains('빌라')) return '🏚️';
    return '🚚'; // 기본
  }
}

/// 파트너 목록 조회 응답
/// 웹: PartnerListResponse (src/types/index.ts)
@JsonSerializable()
class PartnerListResponse {
  final List<Partner> partners;
  final int totalElements;
  final int? totalPages; // Optional: 백엔드 응답에 없을 수 있음

  PartnerListResponse({
    required this.partners,
    required this.totalElements,
    this.totalPages, // Optional
  });

  factory PartnerListResponse.fromJson(Map<String, dynamic> json) =>
      _$PartnerListResponseFromJson(json);

  Map<String, dynamic> toJson() => _$PartnerListResponseToJson(this);
}
