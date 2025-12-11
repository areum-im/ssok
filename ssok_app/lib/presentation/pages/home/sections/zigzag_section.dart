import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';

/// 지그재그 섹션
///
/// 웹: src/app/main/ZigzagSection.tsx 참고
class ZigzagSection extends StatelessWidget {
  const ZigzagSection({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 60),
      color: Colors.white,
      child: Column(
        children: [
          _buildZigzagItem(
            title: '간편한 3D 배치',
            description: '드래그 앤 드롭으로 쉽게 가구를 배치하세요',
            isReversed: false,
          ),
          const SizedBox(height: 40),
          _buildZigzagItem(
            title: '실시간 견적 비교',
            description: '여러 업체의 견적을 실시간으로 확인하세요',
            isReversed: true,
          ),
        ],
      ),
    );
  }

  Widget _buildZigzagItem({
    required String title,
    required String description,
    required bool isReversed,
  }) {
    return Row(
      children: isReversed
          ? [
              Expanded(child: _buildImage()),
              const SizedBox(width: 20),
              Expanded(child: _buildText(title, description)),
            ]
          : [
              Expanded(child: _buildText(title, description)),
              const SizedBox(width: 20),
              Expanded(child: _buildImage()),
            ],
    );
  }

  Widget _buildText(String title, String description) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: const TextStyle(
            fontSize: 24,
            fontWeight: FontWeight.bold,
            color: AppColors.textPrimaryLight,
          ),
        ),
        const SizedBox(height: 12),
        Text(
          description,
          style: const TextStyle(
            fontSize: 14,
            color: AppColors.textMuted,
            height: 1.6,
          ),
        ),
      ],
    );
  }

  Widget _buildImage() {
    return Container(
      height: 150,
      decoration: BoxDecoration(
        color: AppColors.primary.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(12),
      ),
      child: const Center(
        child: Icon(Icons.image, size: 50, color: AppColors.primary),
      ),
    );
  }
}
