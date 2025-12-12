import 'package:json_annotation/json_annotation.dart';

part 'review.g.dart';

/// [응답] 리뷰 응답
/// 웹: ReviewResponse (src/types/index.ts)
@JsonSerializable()
class ReviewResponse {
  final String reviewId;
  final String reviewerName;
  final String createdAt; // ISO Date String
  final String? projectName;
  final String content;
  final int rating;
  final List<String>? imageUrls;

  // UI에서 필요한 추가 필드들
  final String? partnerName;
  final String? vendorId;
  final String? region;
  final String? serviceType;
  final List<String>? keywords;
  final int? helpfulCount;

  // 파트너 답글 필드
  final String? vendorReply;
  final String? repliedAt; // ISO Date String

  ReviewResponse({
    required this.reviewId,
    required this.reviewerName,
    required this.createdAt,
    this.projectName,
    required this.content,
    required this.rating,
    this.imageUrls,
    this.partnerName,
    this.vendorId,
    this.region,
    this.serviceType,
    this.keywords,
    this.helpfulCount,
    this.vendorReply,
    this.repliedAt,
  });

  factory ReviewResponse.fromJson(Map<String, dynamic> json) =>
      _$ReviewResponseFromJson(json);

  Map<String, dynamic> toJson() => _$ReviewResponseToJson(this);
}
