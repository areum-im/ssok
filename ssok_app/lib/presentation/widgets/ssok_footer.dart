import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import 'ssok_logo.dart';

/// 공통 Footer
///
/// 웹: src/components/Footer.tsx와 동일한 기능
class SSoKFooter extends StatelessWidget {
  const SSoKFooter({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(24),
      color: const Color(0xFF1E293B),
      child: Column(
        children: [
          // 로고
          const SSoKLogo(size: 32, showText: true, color: Colors.white),
          const SizedBox(height: 16),

          // 설명
          const Text(
            'AI 기술로 쉽고 빠르게 3D 도면을 생성하고,\n전문 이사 업체의 견적을 한 번에 비교하세요.',
            style: TextStyle(color: Color(0xFF94A3B8), fontSize: 12),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 24),

          // 소셜 미디어 아이콘
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              _buildSocialIcon(Icons.facebook),
              const SizedBox(width: 12),
              _buildSocialIcon(Icons.camera_alt), // Instagram
              const SizedBox(width: 12),
              _buildSocialIcon(Icons.chat_bubble), // KakaoTalk
            ],
          ),
          const SizedBox(height: 24),

          // 연락처 정보
          Column(
            children: [
              _buildContactRow(Icons.phone, '1588-0000'),
              const SizedBox(height: 8),
              _buildContactRow(Icons.email, 'support@ssok.com'),
              const SizedBox(height: 8),
              _buildContactRow(Icons.location_on, '서울특별시 강남구 테헤란로 123'),
            ],
          ),
          const SizedBox(height: 24),

          // 구분선
          Container(height: 1, color: Colors.white.withValues(alpha: 0.1)),
          const SizedBox(height: 16),

          // 저작권 및 링크
          Column(
            children: [
              const Text(
                '© 2024 SSoK. All rights reserved.',
                style: TextStyle(color: Color(0xFF94A3B8), fontSize: 12),
              ),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: const [
                  Text(
                    '이용약관',
                    style: TextStyle(color: Color(0xFF94A3B8), fontSize: 12),
                  ),
                  SizedBox(width: 16),
                  Text(
                    '개인정보처리방침',
                    style: TextStyle(color: Color(0xFF94A3B8), fontSize: 12),
                  ),
                  SizedBox(width: 16),
                  Text(
                    '고객센터',
                    style: TextStyle(color: Color(0xFF94A3B8), fontSize: 12),
                  ),
                ],
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildSocialIcon(IconData icon) {
    return Container(
      width: 44,
      height: 44,
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Icon(icon, color: Colors.white, size: 20),
    );
  }

  Widget _buildContactRow(IconData icon, String text) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Container(
          width: 32,
          height: 32,
          decoration: BoxDecoration(
            color: Colors.white.withValues(alpha: 0.1),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(icon, color: AppColors.primary, size: 16),
        ),
        const SizedBox(width: 12),
        Text(
          text,
          style: const TextStyle(color: Color(0xFF94A3B8), fontSize: 12),
        ),
      ],
    );
  }
}
