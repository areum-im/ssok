import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../request_provider.dart';
import '../../../../utils/layout_parser.dart';

/// Step 5: 최종 확인 및 제출
class Step5Contact extends StatelessWidget {
  const Step5Contact({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<RequestProvider>();
    final formData = provider.formData;

    // 선택된 layout에서 아이템 파싱
    List<LayoutItem> items = [];
    if (formData.layoutId != null && provider.userLayouts.isNotEmpty) {
      try {
        final selectedLayout = provider.userLayouts.firstWhere(
          (layout) => layout.id == formData.layoutId,
        );
        items = LayoutParser.parseLayoutItems(selectedLayout.layoutData);
      } catch (e) {
        debugPrint('Step5 - Error parsing layout: $e');
      }
    }

    final takingItems = LayoutParser.filterByStatus(items, 'take');
    final totalVolume = LayoutParser.calculateTotalVolume(items);

    return SingleChildScrollView(
      child: Column(
        children: [
          // 헤더
          Container(
            width: 64,
            height: 64,
            decoration: BoxDecoration(
              color: Theme.of(context).primaryColor.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(
              Icons.check_circle,
              color: Theme.of(context).primaryColor,
              size: 32,
            ),
          ),
          const SizedBox(height: 16),
          Text(
            '견적 요청 내용을 확인해주세요',
            style: Theme.of(
              context,
            ).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 8),
          Text(
            '모든 정보가 정확한지 최종 확인 후 요청을 전송하세요',
            style: Theme.of(
              context,
            ).textTheme.bodyMedium?.copyWith(color: Colors.grey[600]),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 32),

          // 이사 정보 카드
          _buildInfoCard(
            context,
            title: '이사 정보',
            icon: Icons.local_shipping,
            children: [
              _buildInfoRow('출발지', formData.fromAddress),
              _buildInfoRow('도착지', formData.toAddress),
              _buildInfoRow('이사 날짜', formData.moveDate),
            ],
          ),

          const SizedBox(height: 16),

          // 짐 정보 카드
          _buildInfoCard(
            context,
            title: '짐 정보',
            icon: Icons.inventory_2,
            children: [
              _buildInfoRow(
                '총 부피',
                '${totalVolume.toStringAsFixed(1)} CBM',
                valueColor: Theme.of(context).primaryColor,
              ),
              _buildInfoRow('가져갈 짐', '${takingItems.length}개'),
              if (formData.layoutId != null && provider.userLayouts.isNotEmpty)
                _buildInfoRow(
                  '선택한 배치',
                  provider.userLayouts
                      .firstWhere(
                        (l) => l.id == formData.layoutId,
                        orElse: () => provider.userLayouts.first,
                      )
                      .name,
                ),
            ],
          ),

          const SizedBox(height: 16),

          // 견적 방식 카드
          _buildInfoCard(
            context,
            title: '견적 방식',
            icon: Icons.description,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 6,
                    ),
                    decoration: BoxDecoration(
                      color: Theme.of(
                        context,
                      ).primaryColor.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(
                        color: Theme.of(
                          context,
                        ).primaryColor.withValues(alpha: 0.2),
                      ),
                    ),
                    child: Text(
                      formData.requestMethod == 'AUCTION'
                          ? '🎯 역경매 방식'
                          : '👥 직접 선택 방식',
                      style: TextStyle(
                        color: Theme.of(context).primaryColor,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),

          const SizedBox(height: 16),

          // 추가 요청사항 카드
          _buildInfoCard(
            context,
            title: '추가 요청사항',
            icon: Icons.note,
            children: [
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.grey[50],
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: Colors.grey[200]!),
                ),
                child: Text(
                  (formData.additionalRequests?.isEmpty ?? true)
                      ? '추가 요청사항이 없습니다'
                      : formData.additionalRequests!,
                  style: TextStyle(
                    color: (formData.additionalRequests?.isEmpty ?? true)
                        ? Colors.grey[400]
                        : Colors.grey[800],
                  ),
                ),
              ),
            ],
          ),

          const SizedBox(height: 24),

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
                Icon(Icons.info_outline, color: Colors.blue.shade700, size: 20),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '💡 견적 요청 후 안내',
                        style: TextStyle(
                          fontWeight: FontWeight.bold,
                          color: Colors.blue.shade900,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        '• 여러 업체에서 24시간 내에 견적을 보내드립니다\n'
                        '• 견적이 도착하면 알림을 받으실 수 있습니다\n'
                        '• 마이페이지에서 진행 상황을 확인하세요',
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
      ),
    );
  }

  Widget _buildInfoCard(
    BuildContext context, {
    required String title,
    required IconData icon,
    required List<Widget> children,
  }) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(icon, color: Theme.of(context).primaryColor, size: 24),
                const SizedBox(width: 8),
                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            ...children,
          ],
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value, {Color? valueColor}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: TextStyle(color: Colors.grey[600], fontSize: 14)),
          Text(
            value,
            style: TextStyle(
              color: valueColor ?? Colors.grey[800],
              fontSize: 14,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }
}
