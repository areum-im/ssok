import '../models/notification.dart';
import '../../core/network/dio_client.dart';

/// 알림 서비스
///
/// 백엔드 알림 API와 연동하여 알림 목록 조회 및 읽지 않은 알림 개수를 가져옵니다.
class NotificationService {
  final DioClient _dioClient;

  NotificationService(this._dioClient);

  /// 알림 목록 조회
  /// GET /api/v1/notifications
  /// @requires 인증 필요 (JWT)
  /// @returns List<Notification>
  /// @note 조회 시 자동으로 모든 알림이 읽음 처리됩니다.
  Future<List<Notification>> getNotifications() async {
    try {
      final response = await _dioClient.dio.get('/notifications');

      final List<dynamic> data = response.data as List<dynamic>;
      return data
          .map((json) => Notification.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw Exception('알림 목록 조회 실패: $e');
    }
  }

  /// 읽지 않은 알림 개수 조회
  /// GET /api/v1/notifications/unread/count
  /// @requires 인증 필요 (JWT)
  /// @returns int (읽지 않은 알림 개수)
  Future<int> getUnreadCount() async {
    try {
      final response = await _dioClient.dio.get('/notifications/unread/count');

      final int count = response.data['unreadCount'] as int? ?? 0;
      return count;
    } catch (e) {
      throw Exception('읽지 않은 알림 개수 조회 실패: $e');
    }
  }
}
