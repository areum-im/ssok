import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../request_provider.dart';
import '../../../../utils/layout_parser.dart';

/// Step 3: 짐 목록 확인
class Step3Details extends StatelessWidget {
  const Step3Details({super.key});

  @override
  Widget build(BuildContext context) {
    debugPrint('========== STEP 3 BUILD START ==========');

    final provider = context.watch<RequestProvider>();
    final formData = provider.formData;

    debugPrint('Step3 - layoutId: ${formData.layoutId}');
    debugPrint('Step3 - userLayouts count: ${provider.userLayouts.length}');

    // 선택된 layout에서 아이템 파싱
    List<LayoutItem> items = [];
    if (formData.layoutId != null && provider.userLayouts.isNotEmpty) {
      try {
        final selectedLayout = provider.userLayouts.firstWhere(
          (layout) => layout.id == formData.layoutId,
        );
        debugPrint('Step3 - Found layout: ${selectedLayout.name}');
        debugPrint(
          'Step3 - Layout data length: ${selectedLayout.layoutData.length}',
        );
        debugPrint(
          'Step3 - Layout data preview: ${selectedLayout.layoutData.substring(0, selectedLayout.layoutData.length > 200 ? 200 : selectedLayout.layoutData.length)}',
        );

        items = LayoutParser.parseLayoutItems(selectedLayout.layoutData);
        debugPrint('Step3 - Parsed items count: ${items.length}');

        if (items.isNotEmpty) {
          debugPrint(
            'Step3 - First item: ${items.first.name}, ${items.first.category}, ${items.first.size} CBM',
          );
        }
      } catch (e, stackTrace) {
        debugPrint('Step3 - Error finding layout: $e');
        debugPrint('Step3 - Stack trace: $stackTrace');
      }
    } else {
      debugPrint('Step3 - No layoutId or empty userLayouts');
    }

    // 상태별 필터링
    final takingItems = LayoutParser.filterByStatus(items, 'take');
    final disposedItems = LayoutParser.filterByStatus(items, 'disposed');
    final newItems = LayoutParser.filterByStatus(items, 'new');

    // 총 부피 계산
    final totalVolume = LayoutParser.calculateTotalVolume(items);

    debugPrint(
      'Step3 - Taking: ${takingItems.length}, Disposed: ${disposedItems.length}, Total volume: $totalVolume',
    );

    return SingleChildScrollView(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // 헤더
          Text(
            '짐 목록을 확인해주세요',
            style: Theme.of(
              context,
            ).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Text(
            formData.layoutId != null
                ? '선택한 3D 배치도의 짐 목록입니다'
                : '3D 배치를 선택하면 짐 목록이 표시됩니다',
            style: Theme.of(
              context,
            ).textTheme.bodyMedium?.copyWith(color: Colors.grey[600]),
          ),
          const SizedBox(height: 24),

          // 데이터가 없는 경우
          if (items.isEmpty)
            Container(
              padding: const EdgeInsets.all(32),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(12),
              ),
              child: Column(
                children: [
                  Icon(Icons.inbox_outlined, size: 64, color: Colors.grey[400]),
                  const SizedBox(height: 16),
                  Text(
                    '3D 배치를 선택하지 않았습니다',
                    style: TextStyle(
                      color: Colors.grey[600],
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Step 1에서 3D 배치를 선택하면\n자동으로 짐 목록이 계산됩니다',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 12, color: Colors.grey[500]),
                  ),
                ],
              ),
            )
          else ...[
            // 총 부피 요약 카드
            Container(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [
                    Theme.of(context).primaryColor,
                    Theme.of(context).primaryColor.withOpacity(0.8),
                  ],
                ),
                borderRadius: BorderRadius.circular(16),
              ),
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '총 이삿짐 부피',
                            style: TextStyle(
                              color: Colors.white.withOpacity(0.8),
                              fontSize: 14,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Row(
                            crossAxisAlignment: CrossAxisAlignment.baseline,
                            textBaseline: TextBaseline.alphabetic,
                            children: [
                              Text(
                                totalVolume.toStringAsFixed(1),
                                style: const TextStyle(
                                  color: Colors.white,
                                  fontSize: 36,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                              const SizedBox(width: 8),
                              const Text(
                                'CBM',
                                style: TextStyle(
                                  color: Colors.white,
                                  fontSize: 20,
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                      Container(
                        width: 64,
                        height: 64,
                        decoration: BoxDecoration(
                          color: Colors.white.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: const Icon(
                          Icons.scale,
                          color: Colors.white,
                          size: 32,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 24),
                  Container(height: 1, color: Colors.white.withOpacity(0.2)),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: _buildSummaryItem(
                          '가져갈 짐',
                          '${takingItems.length}개',
                        ),
                      ),
                      Expanded(
                        child: _buildSummaryItem(
                          '폐기할 짐',
                          '${disposedItems.length}개',
                        ),
                      ),
                      if (newItems.isNotEmpty)
                        Expanded(
                          child: _buildSummaryItem(
                            '새 가구',
                            '${newItems.length}개',
                          ),
                        ),
                    ],
                  ),
                ],
              ),
            ),

            const SizedBox(height: 24),

            // 가져갈 짐 목록
            if (takingItems.isNotEmpty)
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Icon(
                            Icons.local_shipping,
                            color: Theme.of(context).primaryColor,
                          ),
                          const SizedBox(width: 8),
                          Text(
                            '가져갈 짐 (${takingItems.length}개)',
                            style: Theme.of(context).textTheme.titleMedium
                                ?.copyWith(fontWeight: FontWeight.bold),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      ...takingItems.map(
                        (item) => _buildItemTile(
                          context,
                          item.name,
                          item.category,
                          '${item.size.toStringAsFixed(1)} CBM',
                          _getIconForCategory(item.category),
                          item.memo,
                        ),
                      ),
                    ],
                  ),
                ),
              ),

            // 폐기할 짐 목록
            if (disposedItems.isNotEmpty) ...[
              const SizedBox(height: 16),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Icon(Icons.delete_outline, color: Colors.grey[600]),
                          const SizedBox(width: 8),
                          Text(
                            '폐기할 짐 (${disposedItems.length}개)',
                            style: Theme.of(context).textTheme.titleMedium
                                ?.copyWith(
                                  fontWeight: FontWeight.bold,
                                  color: Colors.grey[700],
                                ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      ...disposedItems.map(
                        (item) => _buildDisposedItemTile(
                          context,
                          item.name,
                          item.category,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],

            const SizedBox(height: 16),

            // 안내 사항
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.blue.shade50,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.blue.shade200),
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Icon(
                    Icons.info_outline,
                    color: Colors.blue.shade700,
                    size: 20,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          '💡 확인해주세요',
                          style: TextStyle(
                            fontWeight: FontWeight.bold,
                            color: Colors.blue.shade900,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          '• 무게는 CBM(입방미터) 단위로 계산됩니다\n'
                          '• 폐기할 짐은 견적에 포함되지 않습니다\n'
                          '• 정확한 무게는 업체 방문 시 최종 확정됩니다',
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.blue.shade800,
                            height: 1.5,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildSummaryItem(String label, String value) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: TextStyle(color: Colors.white.withOpacity(0.8), fontSize: 12),
        ),
        const SizedBox(height: 4),
        Text(
          value,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 20,
            fontWeight: FontWeight.bold,
          ),
        ),
      ],
    );
  }

  Widget _buildItemTile(
    BuildContext context,
    String name,
    String category,
    String volume,
    IconData icon,
    String? memo,
  ) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.grey[50],
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: Colors.grey[200]!),
      ),
      child: Column(
        children: [
          Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: Theme.of(context).primaryColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(
                    color: Theme.of(context).primaryColor,
                    width: 2,
                  ),
                ),
                child: Icon(icon, color: Theme.of(context).primaryColor),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      name,
                      style: const TextStyle(fontWeight: FontWeight.w500),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      category,
                      style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                    ),
                  ],
                ),
              ),
              Text(
                volume,
                style: TextStyle(
                  color: Theme.of(context).primaryColor,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),
          if (memo != null) ...[
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: Colors.orange.shade50,
                borderRadius: BorderRadius.circular(6),
              ),
              child: Row(
                children: [
                  Icon(Icons.note, size: 16, color: Colors.orange.shade700),
                  const SizedBox(width: 6),
                  Expanded(
                    child: Text(
                      memo,
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.orange.shade900,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildDisposedItemTile(
    BuildContext context,
    String name,
    String category,
  ) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.grey[100],
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: Colors.grey[300]!),
      ),
      child: Row(
        children: [
          Container(
            width: 48,
            height: 48,
            decoration: BoxDecoration(
              color: Colors.grey[200],
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: Colors.grey[400]!, width: 2),
            ),
            child: Icon(Icons.delete_outline, color: Colors.grey[600]),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  name,
                  style: TextStyle(
                    fontWeight: FontWeight.w500,
                    decoration: TextDecoration.lineThrough,
                    color: Colors.grey[600],
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  category,
                  style: TextStyle(fontSize: 12, color: Colors.grey[500]),
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            decoration: BoxDecoration(
              color: Colors.grey[300],
              borderRadius: BorderRadius.circular(4),
            ),
            child: Text(
              '폐기',
              style: TextStyle(fontSize: 12, color: Colors.grey[700]),
            ),
          ),
        ],
      ),
    );
  }

  IconData _getIconForCategory(String category) {
    switch (category.toLowerCase()) {
      case '침실':
        return Icons.bed;
      case '거실':
        return Icons.weekend;
      case '주방':
        return Icons.kitchen;
      case '서재':
        return Icons.desk;
      case '욕실':
        return Icons.bathtub;
      default:
        return Icons.inventory_2;
    }
  }
}
