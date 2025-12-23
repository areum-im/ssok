import 'package:flutter/material.dart';
import '../../../core/network/dio_client.dart';
import '../../../data/models/notification.dart' as model;
import '../../../data/repositories/notification_service.dart';
import 'notification_item.dart';

/// 알림 드롭다운
///
/// 알림 목록을 드롭다운 형식으로 표시합니다.
class NotificationDropdown extends StatefulWidget {
  /// 드롭다운 닫기 콜백
  final VoidCallback onClose;

  /// 알림 읽음 처리 후 콜백
  final VoidCallback onRead;

  const NotificationDropdown({
    super.key,
    required this.onClose,
    required this.onRead,
  });

  @override
  State<NotificationDropdown> createState() => _NotificationDropdownState();
}

class _NotificationDropdownState extends State<NotificationDropdown> {
  final NotificationService _notificationService = NotificationService(
    DioClient(),
  );

  List<model.Notification> _notifications = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadNotifications();
  }

  Future<void> _loadNotifications() async {
    try {
      setState(() => _isLoading = true);
      final notifications = await _notificationService.getNotifications();
      if (mounted) {
        setState(() {
          _notifications = notifications;
          _isLoading = false;
        });
        // 알림을 읽었으므로 뱃지 업데이트
        widget.onRead();
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Material(
      elevation: 8,
      borderRadius: BorderRadius.circular(16),
      color: Colors.white,
      shadowColor: Colors.black.withOpacity(0.2),
      child: Container(
        // width: 360, // 부모 ConstrainedBox가 제어함
        constraints: const BoxConstraints(maxHeight: 500),
        decoration: BoxDecoration(borderRadius: BorderRadius.circular(16)),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // 헤더
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 16, 12, 12),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      const Icon(
                        Icons.notifications_active_outlined,
                        size: 20,
                        color: Color(0xFF6366F1),
                      ),
                      const SizedBox(width: 8),
                      const Text(
                        '알림함',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                          color: Color(0xFF1E293B),
                        ),
                      ),
                    ],
                  ),
                  IconButton(
                    icon: const Icon(Icons.close, size: 20, color: Colors.grey),
                    onPressed: widget.onClose,
                    padding: EdgeInsets.zero,
                    constraints: const BoxConstraints(),
                    splashRadius: 20,
                  ),
                ],
              ),
            ),
            const Divider(height: 1, thickness: 1, color: Color(0xFFF1F5F9)),

            // 알림 목록
            if (_isLoading)
              const Padding(
                padding: EdgeInsets.all(40),
                child: Center(
                  child: CircularProgressIndicator(
                    strokeWidth: 3,
                    valueColor: AlwaysStoppedAnimation<Color>(
                      Color(0xFF6366F1),
                    ),
                  ),
                ),
              )
            else if (_notifications.isEmpty)
              Padding(
                padding: const EdgeInsets.all(40),
                child: Column(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF8FAFC),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(
                        Icons.notifications_off_outlined,
                        size: 32,
                        color: Colors.grey[400],
                      ),
                    ),
                    const SizedBox(height: 16),
                    Text(
                      '새로운 알림이 없습니다',
                      style: TextStyle(
                        color: Colors.grey[600],
                        fontSize: 14,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '중요한 소식이 오면 알려드릴게요!',
                      style: TextStyle(color: Colors.grey[400], fontSize: 12),
                    ),
                  ],
                ),
              )
            else
              Flexible(
                child: ListView.separated(
                  shrinkWrap: true,
                  padding: const EdgeInsets.symmetric(vertical: 0),
                  itemCount: _notifications.length,
                  separatorBuilder: (context, index) =>
                      const Divider(height: 1, color: Color(0xFFF1F5F9)),
                  itemBuilder: (context, index) {
                    return NotificationItem(
                      notification: _notifications[index],
                      onTap: () {
                        _handleNotificationTap(_notifications[index]);
                      },
                    );
                  },
                ),
              ),

            // 하단 푸터 (모두 읽음 등 - 나중에 추가 가능)
            // const SizedBox(height: 8),
          ],
        ),
      ),
    );
  }

  void _handleNotificationTap(model.Notification notification) {
    // 1. 드롭다운 닫기
    widget.onClose();

    // 2. 화면 이동 로직
    if (notification.recipientRole == model.RecipientRole.user) {
      _handleUserNavigation(notification);
    } else {
      _handleVendorNavigation(notification);
    }
  }

  void _handleUserNavigation(model.Notification notification) {
    switch (notification.type) {
      case model.NotificationType.newQuoteArrived:
      case model.NotificationType.quoteSelected:
      case model.NotificationType.quoteRequestClosed:
        if (notification.referenceId != null) {
          Navigator.pushNamed(
            context,
            '/quotes_detail',
            arguments: notification.referenceId,
          );
        }
        break;
      case model.NotificationType.reviewReply:
        Navigator.pushNamed(context, '/reviews');
        break;
      default:
        // 기본 이동: 마이페이지
        Navigator.pushNamed(context, '/mypage');
        break;
    }
  }

  void _handleVendorNavigation(model.Notification notification) {
    switch (notification.type) {
      case model.NotificationType.newEstimateRequest:
      case model.NotificationType.designatedRequest:
        // '견적 요청' 탭으로 이동 (Index 1)
        Navigator.pushNamed(context, '/partner/mypage', arguments: 1);
        break;
      case model.NotificationType.quoteSuccess:
        // '보낸 견적' 탭으로 이동 (Index 2)
        Navigator.pushNamed(context, '/partner/mypage', arguments: 2);
        break;
      case model.NotificationType.newReview:
        // '리뷰 관리' 탭으로 이동 (Index 3)
        Navigator.pushNamed(context, '/partner/mypage', arguments: 3);
        break;
      case model.NotificationType.portfolioViewCount:
        // '포트폴리오' 탭으로 이동 (Index 4)
        Navigator.pushNamed(context, '/partner/mypage', arguments: 4);
        break;
      default:
        // 기본 이동: 개요 탭
        Navigator.pushNamed(context, '/partner/mypage', arguments: 0);
        break;
    }
  }
}
