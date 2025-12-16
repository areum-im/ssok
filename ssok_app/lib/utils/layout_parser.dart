import 'dart:convert';
import 'package:flutter/foundation.dart';

/// 3D 레이아웃 아이템 모델
class LayoutItem {
  final String id;
  final String name;
  final String category;
  final double size; // CBM
  final String status; // 'take', 'disposed', 'new'
  final String? memo;

  LayoutItem({
    required this.id,
    required this.name,
    required this.category,
    required this.size,
    required this.status,
    this.memo,
  });
}

/// 레이아웃 데이터 파싱 유틸리티
class LayoutParser {
  /// layoutData JSON 문자열을 파싱하여 아이템 목록 반환
  static List<LayoutItem> parseLayoutItems(String layoutDataJson) {
    try {
      debugPrint('LayoutParser - Starting parse');
      debugPrint('LayoutParser - Data length: ${layoutDataJson.length}');

      final data = jsonDecode(layoutDataJson);
      debugPrint('LayoutParser - Decoded data type: ${data.runtimeType}');

      final List<LayoutItem> items = [];

      if (data is Map<String, dynamic>) {
        debugPrint('LayoutParser - Data is Map, keys: ${data.keys.toList()}');

        // furniture 배열 확인 (실제 구조)
        if (data['furniture'] is List) {
          final furnitureList = data['furniture'] as List;
          debugPrint(
            'LayoutParser - Found furniture list with ${furnitureList.length} items',
          );

          for (var i = 0; i < furnitureList.length; i++) {
            final item = furnitureList[i];
            debugPrint('LayoutParser - Furniture $i type: ${item.runtimeType}');

            if (item is Map<String, dynamic>) {
              debugPrint(
                'LayoutParser - Furniture $i keys: ${item.keys.toList()}',
              );

              final name = item['name'] as String? ?? '알 수 없는 가구';
              final category = item['category'] as String? ?? '기타';
              final status = item['status'] as String? ?? 'take';
              final memo = item['memo'] as String?;

              // 크기 계산 (width, depth, height 필드 사용)
              double size = 0.5; // 기본값

              // 직접 width, depth, height 필드 확인
              if (item['width'] != null &&
                  item['depth'] != null &&
                  item['height'] != null) {
                final width = (item['width'] as num).toDouble();
                final depth = (item['depth'] as num).toDouble();
                final height = (item['height'] as num).toDouble();
                // CBM = 가로 * 세로 * 높이 (센티미터를 미터로 변환)
                size = (width * depth * height / 1000000).clamp(0.1, 10.0);
              }
              // dimensions 객체 확인
              else if (item['dimensions'] is Map) {
                final dims = item['dimensions'] as Map<String, dynamic>;
                final width = (dims['width'] as num?)?.toDouble() ?? 1.0;
                final height = (dims['height'] as num?)?.toDouble() ?? 1.0;
                final depth = (dims['depth'] as num?)?.toDouble() ?? 1.0;
                size = (width * height * depth / 1000000).clamp(0.1, 10.0);
              }
              // size 필드 확인
              else if (item['size'] is num) {
                size = (item['size'] as num).toDouble();
              }

              items.add(
                LayoutItem(
                  id: item['id'] as String? ?? DateTime.now().toString(),
                  name: name,
                  category: category,
                  size: size,
                  status: status,
                  memo: memo,
                ),
              );

              debugPrint(
                'LayoutParser - Added item: $name ($category) - ${size.toStringAsFixed(2)} CBM',
              );
            }
          }
        } else {
          debugPrint('LayoutParser - No furniture list found');
        }
      } else {
        debugPrint('LayoutParser - Data is not a Map');
      }

      debugPrint('LayoutParser - Total items parsed: ${items.length}');
      return items;
    } catch (e, stackTrace) {
      debugPrint('LayoutParser - Parse error: $e');
      debugPrint('LayoutParser - Stack trace: $stackTrace');
      return [];
    }
  }

  /// 총 부피 계산 (가져갈 짐만)
  static double calculateTotalVolume(List<LayoutItem> items) {
    return items
        .where((item) => item.status == 'take')
        .fold(0.0, (sum, item) => sum + item.size);
  }

  /// 상태별 아이템 필터링
  static List<LayoutItem> filterByStatus(
    List<LayoutItem> items,
    String status,
  ) {
    return items.where((item) => item.status == status).toList();
  }
}
