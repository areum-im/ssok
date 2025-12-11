import 'package:flutter/material.dart';

/// 쏙(SSOK) 앱 색상 팔레트
/// Tailwind config와 동일한 색상 체계
class AppColors {
  // Primary 색상
  static const Color primary = Color(0xFF6366F1);

  // 배경색 (라이트 모드)
  static const Color backgroundLight = Color(0xFFFFFFFF);
  static const Color surfaceLight = Color(0xFFF6F5F8);
  static const Color borderLight = Color(0xFFF1F0F5);

  // 배경색 (다크 모드)
  static const Color backgroundDark = Color(0xFF141022);
  static const Color surfaceDark = Color(0xFF1E1A2E);
  static const Color borderDark = Color(0xFF2A263C);

  // 텍스트 색상 (라이트 모드)
  static const Color textPrimaryLight = Color(0xFF131118);
  static const Color textSecondaryLight = Color(0xFF6B608A);

  // 텍스트 색상 (다크 모드)
  static const Color textPrimaryDark = Color(0xFFF0F0F0);
  static const Color textSecondaryDark = Color(0xFFA0A0B0);

  // 보라색 액센트
  static const Color purple500 = Color(0xFF7000E3);
  static const Color purple600 = Color(0xFF6841E3);
  static const Color purple700 = Color(0xFF5F39CA);

  // 베이지 테마
  static const Color beige50 = Color(0xFFFAFAFA);
  static const Color beige100 = Color(0xFFF5EBE4);
  static const Color beige200 = Color(0xFFE8E1DA);
  static const Color beige300 = Color(0xFFE4DCD5);

  // 시스템 색상
  static const Color success = Color(0xFF10B981);
  static const Color error = Color(0xFFEF4444);
  static const Color warning = Color(0xFFF59E0B);
  static const Color info = Color(0xFF3B82F6);
}
