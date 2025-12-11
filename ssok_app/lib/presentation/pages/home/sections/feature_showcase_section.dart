import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';

/// 기능 쇼케이스 섹션
///
/// 웹: src/app/main/FeatureShowcaseSection.tsx 참고
class FeatureShowcaseSection extends StatelessWidget {
  const FeatureShowcaseSection({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 60),
      color: AppColors.backgroundLight,
      child: Column(
        children: [
          const Text(
            '주요 기능',
            style: TextStyle(
              fontSize: 28,
              fontWeight: FontWeight.bold,
              color: AppColors.textPrimaryLight,
            ),
          ),
          const SizedBox(height: 40),
          _buildFeatureCard(
            icon: Icons.camera_alt,
            title: 'AI 3D 도면 생성',
            description: '사진 한 장으로 3초 만에 3D 도면 완성',
          ),
          const SizedBox(height: 20),
          _buildFeatureCard(
            icon: Icons.calculate,
            title: '정확한 견적',
            description: '여러 업체의 견적을 한눈에 비교',
          ),
          const SizedBox(height: 20),
          _buildFeatureCard(
            icon: Icons.verified,
            title: '검증된 파트너',
            description: '신뢰할 수 있는 이사 업체만 엄선',
          ),
        ],
      ),
    );
  }

  Widget _buildFeatureCard({
    required IconData icon,
    required String title,
    required String description,
  }) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.05),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Row(
        children: [
          Container(
            width: 60,
            height: 60,
            decoration: BoxDecoration(
              color: AppColors.primary.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, color: AppColors.primary, size: 30),
          ),
          const SizedBox(width: 20),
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
      ),
    );
  }
}
