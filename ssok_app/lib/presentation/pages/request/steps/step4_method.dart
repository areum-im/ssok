import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../request_provider.dart';

/// Step 4: 견적 방식 선택
class Step4Method extends StatelessWidget {
  const Step4Method({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<RequestProvider>();
    final formData = provider.formData;

    return SingleChildScrollView(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // 헤더
          Center(
            child: Column(
              children: [
                Text(
                  '견적 방식을 선택해주세요',
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  '역경매와 직접선택, 두 가지 방법 중 원하는 방식으로 이용하세요',
                  style: Theme.of(
                    context,
                  ).textTheme.bodyMedium?.copyWith(color: Colors.grey[600]),
                  textAlign: TextAlign.center,
                ),
              ],
            ),
          ),
          const SizedBox(height: 32),

          // 역경매 카드
          _buildMethodCard(
            context,
            isSelected: formData.requestMethod == 'AUCTION',
            onTap: () => provider.updateRequestMethod('AUCTION'),
            icon: Icons.auto_awesome,
            iconColor: Theme.of(context).primaryColor,
            badge: '추천',
            title: '역경매 방식',
            description:
                '여러 업체로부터 견적을 받아 비교하고 선택하세요. 경쟁을 통해 더 좋은 조건을 찾을 수 있습니다.',
            features: ['다수 업체 견적 비교', '최저가 찾기 가능', '투명한 가격 경쟁'],
          ),

          const SizedBox(height: 16),

          // 직접 선택 카드
          _buildMethodCard(
            context,
            isSelected: formData.requestMethod == 'DIRECT',
            onTap: () => provider.updateRequestMethod('DIRECT'),
            icon: Icons.gps_fixed,
            iconColor: Colors.green,
            title: '직접 선택 방식',
            description: '원하는 특정 업체를 선택해 견적을 요청하세요. 신뢰하는 업체와 빠르게 거래할 수 있습니다.',
            features: ['원하는 업체 직접 선택', '빠른 진행 가능', '신뢰 기반 거래'],
          ),

          const SizedBox(height: 24),

          // 직접 선택 시 업체 선택 UI (추후 구현)
          if (formData.requestMethod == 'DIRECT')
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: Colors.grey[300]!,
                  width: 2,
                  style: BorderStyle.solid,
                ),
              ),
              child: Column(
                children: [
                  Icon(Icons.business, size: 48, color: Colors.grey[400]),
                  const SizedBox(height: 16),
                  Text(
                    '업체 선택 기능',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: Colors.grey[700],
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    '업체 목록 및 선택 기능은 추후 구현 예정입니다',
                    style: TextStyle(fontSize: 14, color: Colors.grey[600]),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildMethodCard(
    BuildContext context, {
    required bool isSelected,
    required VoidCallback onTap,
    required IconData icon,
    required Color iconColor,
    String? badge,
    required String title,
    required String description,
    required List<String> features,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: isSelected
                ? Theme.of(context).primaryColor
                : Colors.grey[300]!,
            width: isSelected ? 2 : 1,
          ),
          boxShadow: isSelected
              ? [
                  BoxShadow(
                    color: Theme.of(context).primaryColor.withOpacity(0.2),
                    blurRadius: 8,
                    offset: const Offset(0, 4),
                  ),
                ]
              : [],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                // 아이콘
                Container(
                  width: 56,
                  height: 56,
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      colors: [iconColor, iconColor.withOpacity(0.8)],
                    ),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(icon, color: Colors.white, size: 28),
                ),
                const Spacer(),
                // 선택 표시
                if (isSelected)
                  Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: Theme.of(context).primaryColor,
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(
                      Icons.check,
                      color: Colors.white,
                      size: 20,
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 16),

            // 배지
            if (badge != null) ...[
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 4,
                ),
                decoration: BoxDecoration(
                  color: Theme.of(context).primaryColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  badge,
                  style: TextStyle(
                    fontSize: 12,
                    color: Theme.of(context).primaryColor,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
              const SizedBox(height: 12),
            ],

            // 제목
            Text(
              title,
              style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),

            // 설명
            Text(
              description,
              style: TextStyle(
                fontSize: 14,
                color: Colors.grey[600],
                height: 1.5,
              ),
            ),
            const SizedBox(height: 16),

            // 특징 목록
            ...features.map(
              (feature) => Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Row(
                  children: [
                    Container(
                      width: 20,
                      height: 20,
                      decoration: BoxDecoration(
                        color: iconColor.withOpacity(0.1),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(Icons.check, size: 12, color: iconColor),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      feature,
                      style: TextStyle(fontSize: 14, color: Colors.grey[700]),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
