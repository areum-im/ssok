import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../data/models/notification.dart' as model;

/// 개별 알림 아이템
///
/// 알림 타입에 따라 다른 아이콘과 색상을 표시합니다.
class NotificationItem extends StatelessWidget {
  final model.Notification notification;
  final VoidCallback onTap;

  const NotificationItem({
    super.key,
    required this.notification,
    required this.onTap,
  });

  IconData _getIcon() {
    switch (notification.type) {
      // 사용자 대상
      case model.NotificationType.newQuoteArrived:
        return Icons.mail;
      case model.NotificationType.quoteRequestClosed:
        return Icons.cancel;
      case model.NotificationType.quoteSelected:
        return Icons.check_circle;
      case model.NotificationType.reviewRequest:
        return Icons.rate_review;
      case model.NotificationType.reviewReply:
        return Icons.reply;

      // 파트너 대상
      case model.NotificationType.newEstimateRequest:
        return Icons.assignment;
      case model.NotificationType.designatedRequest:
        return Icons.person_pin;
      case model.NotificationType.quoteSuccess:
        return Icons.celebration;
      case model.NotificationType.portfolioViewCount:
        return Icons.visibility;
      case model.NotificationType.newReview:
        return Icons.star;
    }
  }

  Color _getColor() {
    switch (notification.type) {
      case model.NotificationType.quoteSelected:
      case model.NotificationType.quoteSuccess:
        return Colors.green;
      case model.NotificationType.quoteRequestClosed:
        return Colors.red;
      case model.NotificationType.newQuoteArrived:
      case model.NotificationType.newEstimateRequest:
      case model.NotificationType.designatedRequest:
        return Colors.blue;
      case model.NotificationType.reviewRequest:
      case model.NotificationType.reviewReply:
      case model.NotificationType.newReview:
        return Colors.orange;
      case model.NotificationType.portfolioViewCount:
        return Colors.purple;
    }
  }

  String _formatDate(DateTime date) {
    final now = DateTime.now();
    final diff = now.difference(date);

    if (diff.inMinutes < 1) {
      return '방금 전';
    } else if (diff.inHours < 1) {
      return '${diff.inMinutes}분 전';
    } else if (diff.inDays < 1) {
      return '${diff.inHours}시간 전';
    } else if (diff.inDays < 7) {
      return '${diff.inDays}일 전';
    } else {
      return DateFormat('MM/dd').format(date);
    }
  }

  @override
  Widget build(BuildContext context) {
    final color = _getColor();

    return InkWell(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: BoxDecoration(
          color: notification.isRead
              ? Colors.transparent
              : Colors.blue.withValues(alpha: 0.05),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 아이콘
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: Icon(_getIcon(), size: 20, color: color),
            ),
            const SizedBox(width: 12),

            // 내용
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    notification.message,
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: notification.isRead
                          ? FontWeight.normal
                          : FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    _formatDate(notification.createdAt),
                    style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                  ),
                ],
              ),
            ),

            // 읽지 않음 표시
            if (!notification.isRead)
              Container(
                width: 8,
                height: 8,
                decoration: const BoxDecoration(
                  color: Colors.blue,
                  shape: BoxShape.circle,
                ),
              ),
          ],
        ),
      ),
    );
  }
}
