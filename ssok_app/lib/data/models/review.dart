import 'package:json_annotation/json_annotation.dart';

part 'review.g.dart';

/// [응답] 리뷰 응답
/// 백엔드: ReviewResponse (ReviewResponse.java)
@JsonSerializable()
class ReviewResponse {
  final String reviewId;
  final String reviewerName;
  final DateTime createdAt;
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
  final DateTime? repliedAt;

  // 클라이언트 측 상태 (서버에서 오지 않음)
  @JsonKey(includeFromJson: false, includeToJson: false)
  final bool isHelpful;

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
    this.isHelpful = false,
  });

  factory ReviewResponse.fromJson(Map<String, dynamic> json) =>
      _$ReviewResponseFromJson(json);

  Map<String, dynamic> toJson() => _$ReviewResponseToJson(this);

  // copyWith 메서드 추가 (상태 업데이트용)
  ReviewResponse copyWith({
    String? reviewId,
    String? reviewerName,
    DateTime? createdAt,
    String? projectName,
    String? content,
    int? rating,
    List<String>? imageUrls,
    String? partnerName,
    String? vendorId,
    String? region,
    String? serviceType,
    List<String>? keywords,
    int? helpfulCount,
    String? vendorReply,
    DateTime? repliedAt,
    bool? isHelpful,
  }) {
    return ReviewResponse(
      reviewId: reviewId ?? this.reviewId,
      reviewerName: reviewerName ?? this.reviewerName,
      createdAt: createdAt ?? this.createdAt,
      projectName: projectName ?? this.projectName,
      content: content ?? this.content,
      rating: rating ?? this.rating,
      imageUrls: imageUrls ?? this.imageUrls,
      partnerName: partnerName ?? this.partnerName,
      vendorId: vendorId ?? this.vendorId,
      region: region ?? this.region,
      serviceType: serviceType ?? this.serviceType,
      keywords: keywords ?? this.keywords,
      helpfulCount: helpfulCount ?? this.helpfulCount,
      vendorReply: vendorReply ?? this.vendorReply,
      repliedAt: repliedAt ?? this.repliedAt,
      isHelpful: isHelpful ?? this.isHelpful,
    );
  }
}
