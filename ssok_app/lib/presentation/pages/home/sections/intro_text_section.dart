import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';

/// 소개 텍스트 섹션
///
/// 웹: src/app/main/IntroTextSection.tsx와 동일한 기능
class IntroTextSection extends StatelessWidget {
  const IntroTextSection({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 80),
      color: Colors.white,
      child: Column(
        children: const [
          Text(
            '이사, 이제 더 쉽게',
            style: TextStyle(
              fontSize: 28,
              fontWeight: FontWeight.bold,
              color: AppColors.textPrimaryLight,
            ),
            textAlign: TextAlign.center,
          ),
          SizedBox(height: 16),
          Text(
            '복잡한 이사 준비, SSoK이 도와드립니다',
            style: TextStyle(
              fontSize: 16,
              color: AppColors.textMuted,
              height: 1.6,
            ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }
}
