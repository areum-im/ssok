/// 알림 수신자 역할
enum RecipientRole {
  user('USER'),
  vendor('VENDOR');

  final String value;
  const RecipientRole(this.value);

  static RecipientRole fromString(String value) {
    return RecipientRole.values.firstWhere(
      (e) => e.value == value,
      orElse: () => RecipientRole.user,
    );
  }
}

/// 알림 타입
enum NotificationType {
  // 고객(USER) 대상
  newQuoteArrived('NEW_QUOTE_ARRIVED', '새로운 견적 도착'),
  quoteRequestClosed('QUOTE_REQUEST_CLOSED', '견적 요청 마감/취소'),
  quoteSelected('QUOTE_SELECTED', '견적 낙찰 확정'),
  reviewRequest('REVIEW_REQUEST', '리뷰 작성 요청'),
  reviewReply('REVIEW_REPLY', '리뷰 답글 도착'),

  // 파트너(VENDOR) 대상
  newEstimateRequest('NEW_ESTIMATE_REQUEST', '신규 견적 요청 등록'),
  designatedRequest('DESIGNATED_REQUEST', '파트너 지정 요청'),
  quoteSuccess('QUOTE_SUCCESS', '견적 낙찰 성공'),
  portfolioViewCount('PORTFOLIO_VIEW_COUNT', '포트폴리오 조회수 달성'),
  newReview('NEW_REVIEW', '새로운 후기/리뷰 도착');

  final String value;
  final String displayName;
  const NotificationType(this.value, this.displayName);

  static NotificationType fromString(String value) {
    return NotificationType.values.firstWhere(
      (e) => e.value == value,
      orElse: () => NotificationType.newEstimateRequest,
    );
  }
}

/// 알림 모델
class Notification {
  final String id;
  final String recipientId;
  final RecipientRole recipientRole;
  final NotificationType type;
  final String message;
  final String? referenceId;
  final bool isRead;
  final DateTime createdAt;

  Notification({
    required this.id,
    required this.recipientId,
    required this.recipientRole,
    required this.type,
    required this.message,
    this.referenceId,
    required this.isRead,
    required this.createdAt,
  });

  factory Notification.fromJson(Map<String, dynamic> json) {
    return Notification(
      id: json['id'] as String,
      recipientId: json['recipientId'] as String,
      recipientRole: RecipientRole.fromString(json['recipientRole'] as String),
      type: NotificationType.fromString(json['type'] as String),
      message: json['message'] as String,
      referenceId: json['referenceId'] as String?,
      isRead: json['isRead'] as bool? ?? false,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'recipientId': recipientId,
      'recipientRole': recipientRole.value,
      'type': type.value,
      'message': message,
      'referenceId': referenceId,
      'isRead': isRead,
      'createdAt': createdAt.toIso8601String(),
    };
  }
}
