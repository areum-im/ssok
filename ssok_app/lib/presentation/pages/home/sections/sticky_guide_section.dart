import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';

/// 스티키 가이드 섹션
///
/// 웹: src/app/main/StickyGuideSection.tsx 참고
class StickyGuideSection extends StatelessWidget {
  const StickyGuideSection({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 60),
      color: Colors.white,
      child: Column(
        children: [
          const Text(
            '이용 가이드',
            style: TextStyle(
              fontSize: 28,
              fontWeight: FontWeight.bold,
              color: AppColors.textPrimaryLight,
            ),
          ),
          const SizedBox(height: 40),
          _buildStep(1, '사진 업로드', 'AI가 자동으로 3D 도면 생성'),
          const SizedBox(height: 20),
          _buildStep(2, '가구 배치', '원하는 대로 가구 배치'),
          const SizedBox(height: 20),
          _buildStep(3, '견적 요청', '여러 업체에 견적 요청'),
          const SizedBox(height: 20),
          _buildStep(4, '업체 선택', '최적의 업체 선택'),
        ],
      ),
    );
  }

  Widget _buildStep(int number, String title, String description) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: 40,
          height: 40,
          decoration: const BoxDecoration(
            color: AppColors.primary,
            shape: BoxShape.circle,
          ),
          child: Center(
            child: Text(
              '$number',
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: Colors.white,
              ),
            ),
          ),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: const TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                  color: AppColors.textPrimaryLight,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                description,
                style: const TextStyle(
                  fontSize: 14,
                  color: AppColors.textMuted,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
