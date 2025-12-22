import 'package:flutter/material.dart';
import '../../../core/network/dio_client.dart';
import '../../../data/repositories/notification_service.dart';
import 'notification_dropdown.dart';

/// 알림 벨 아이콘 + 뱃지
///
/// 읽지 않은 알림 개수를 뱃지로 표시하고
/// 클릭 시 드롭다운을 표시합니다.
class NotificationBell extends StatefulWidget {
  const NotificationBell({super.key});

  @override
  State<NotificationBell> createState() => _NotificationBellState();
}

class _NotificationBellState extends State<NotificationBell> {
  final NotificationService _notificationService = NotificationService(
    DioClient(),
  );
  final OverlayPortalController _overlayController = OverlayPortalController();

  int _unreadCount = 0;
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _loadUnreadCount();
  }

  Future<void> _loadUnreadCount() async {
    try {
      setState(() => _isLoading = true);
      final count = await _notificationService.getUnreadCount();
      if (mounted) {
        setState(() {
          _unreadCount = count;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  void _toggleDropdown() {
    if (_overlayController.isShowing) {
      _overlayController.hide();
    } else {
      _overlayController.show();
    }
  }

  @override
  Widget build(BuildContext context) {
    return OverlayPortal(
      controller: _overlayController,
      overlayChildBuilder: (context) {
        return Positioned(
          top: 60,
          right: 16,
          child: NotificationDropdown(
            onClose: () {
              _overlayController.hide();
              // 드롭다운을 닫을 때 읽지 않은 개수 다시 조회
              _loadUnreadCount();
            },
            onRead: _loadUnreadCount,
          ),
        );
      },
      child: Stack(
        children: [
          IconButton(
            icon: const Icon(Icons.notifications_outlined),
            onPressed: _toggleDropdown,
            tooltip: '알림',
          ),
          if (_unreadCount > 0)
            Positioned(
              right: 8,
              top: 8,
              child: Container(
                padding: const EdgeInsets.all(4),
                decoration: const BoxDecoration(
                  color: Colors.red,
                  shape: BoxShape.circle,
                ),
                constraints: const BoxConstraints(minWidth: 16, minHeight: 16),
                child: Text(
                  _unreadCount > 99 ? '99+' : _unreadCount.toString(),
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 10,
                    fontWeight: FontWeight.bold,
                  ),
                  textAlign: TextAlign.center,
                ),
              ),
            ),
        ],
      ),
    );
  }
}
