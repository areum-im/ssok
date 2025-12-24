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
        return Stack(
          children: [
            // 1. 전체 화면 투명 배리어 (클릭 시 닫기)
            Positioned.fill(
              child: GestureDetector(
                onTap: _toggleDropdown,
                behavior: HitTestBehavior.opaque,
                child: Container(color: Colors.transparent),
              ),
            ),
            // 2. 드롭다운 위치 지정
            Positioned(
              top:
                  kToolbarHeight +
                  MediaQuery.of(context).padding.top +
                  8, // 상태바 + 앱바 높이 고려
              right: 16,
              left: 16, // 모바일에서 가로 꽉 차게 (여백 16)
              child: ConstrainedBox(
                constraints: const BoxConstraints(
                  maxWidth: 400,
                ), // 태블릿 대응 (최대 너비 제한)
                child: Align(
                  alignment: Alignment.topRight,
                  child: NotificationDropdown(
                    onClose: () {
                      _overlayController.hide();
                      _loadUnreadCount();
                    },
                    onRead: _loadUnreadCount,
                  ),
                ),
              ),
            ),
          ],
        );
      },
      child: Stack(
        children: [
          IconButton(
            icon: const Icon(Icons.notifications_outlined),
            onPressed: () {
              _toggleDropdown(); // 토글
              if (!_overlayController.isShowing) {
                // 열릴 때 읽음 처리 혹은 갱신 로직이 필요하다면 여기에 추가
              }
            },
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
