import 'package:flutter/material.dart';

/// 쏙(SSOK) 앱 색상 팔레트
/// 웹 프로젝트(globals.css, tailwind.config.ts)와 100% 동일한 색상 체계
class AppColors {
  // ===== Primary 색상 =====
  static const Color primary = Color(0xFF6366F1); // 주요 버튼, 강조 색상
  static const Color primaryHover = Color(0xFF5558E3); // Primary 버튼 hover 상태
  static const Color primaryForeground = Color(0xFFFFFFFF); // Primary 위의 텍스트

  // ===== Secondary 색상 =====
  static const Color secondary = Color(0xFF3C3F81); // 보조 버튼, 텍스트

  // ===== 배경색 (라이트 모드) =====
  static const Color backgroundLight = Color(0xFFF8FAFC); // 페이지 전체 배경
  static const Color cardLight = Color(0xFFFFFFFF); // 카드, 입력 필드 배경
  static const Color surfaceLight = Color(0xFFF6F5F8); // 표면 색상 (사용 안 함, 호환성 유지)

  // ===== 배경색 (다크 모드) =====
  static const Color backgroundDark = Color(0xFF141022);
  static const Color surfaceDark = Color(0xFF1E1A2E);

  // ===== Border 색상 =====
  static const Color border = Color(0xFFA3B3C1); // 기본 border
  static const Color borderLight = Color(0xFFE2E8F0); // 입력 필드 border
  static const Color borderDark = Color(0xFF2A263C); // 다크 모드 border
  static const Color checkboxBorder = Color(0xFFCBD5E1); // 체크박스 기본 border

  // ===== 텍스트 색상 (라이트 모드) =====
  static const Color textPrimaryLight = Color(0xFF1E293B); // 기본 텍스트
  static const Color textSecondaryLight = Color(0xFF64748B); // 보조 텍스트
  static const Color textMuted = Color(0xFF94A3B8); // Placeholder, 비활성 텍스트

  // ===== 텍스트 색상 (다크 모드) =====
  static const Color textPrimaryDark = Color(0xFFF0F0F0);
  static const Color textSecondaryDark = Color(0xFFA0A0B0);

  // ===== 강조 색상 =====
  static const Color accent = Color(0xFFE2E8F0); // 강조 배경
  static const Color checkboxSelected = Color(0xFFF0F9FF); // 체크박스 선택 배경

  // ===== 보라색 액센트 (기존 호환성 유지) =====
  static const Color purple500 = Color(0xFF7000E3);
  static const Color purple600 = Color(0xFF6841E3);
  static const Color purple700 = Color(0xFF5F39CA);

  // ===== 베이지 테마 (기존 호환성 유지) =====
  static const Color beige50 = Color(0xFFFAFAFA);
  static const Color beige100 = Color(0xFFF5EBE4);
  static const Color beige200 = Color(0xFFE8E1DA);
  static const Color beige300 = Color(0xFFE4DCD5);

  // ===== 시스템 색상 =====
  static const Color success = Color(0xFF10B981); // 성공 메시지
  static const Color error = Color(0xFFEF4444); // 에러, 삭제
  static const Color warning = Color(0xFFF59E0B); // 경고
  static const Color info = Color(0xFF3B82F6); // 정보
}
