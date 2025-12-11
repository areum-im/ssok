import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../providers/auth_provider.dart';
import '../../../core/theme/app_colors.dart';
import 'ssok_logo.dart';

/// 공통 AppBar
///
/// 웹: src/components/Header.tsx와 동일한 기능
class SSoKAppBar extends StatelessWidget implements PreferredSizeWidget {
  const SSoKAppBar({super.key});

  @override
  Size get preferredSize => const Size.fromHeight(60);

  @override
  Widget build(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context);
    final isAuthenticated = authProvider.isAuthenticated;
    final user = authProvider.user;

    return AppBar(
      backgroundColor: Colors.white,
      elevation: 2,
      // 왼쪽: 로고 (아이콘 + 텍스트)
      title: GestureDetector(
        onTap: () {
          Navigator.pushNamedAndRemoveUntil(context, '/', (route) => false);
        },
        child: const Align(
          alignment: Alignment.centerLeft,
          child: SSoKLogo(size: 32, showText: true),
        ),
      ),
      titleSpacing: 16, // 왼쪽 여백
      // 오른쪽: 프로필 (로그인 시만) + 햄버거 메뉴
      actions: [
        // 로그인 시에만 프로필 아이콘 표시
        if (isAuthenticated && user != null)
          Padding(
            padding: const EdgeInsets.only(right: 8),
            child: CircleAvatar(
              radius: 18,
              backgroundColor: AppColors.primary,
              child: Text(
                user.name.substring(0, 1),
                style: const TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          ),
        // 햄버거 메뉴 (항상 표시)
        Builder(
          builder: (context) => IconButton(
            icon: const Icon(Icons.menu, color: AppColors.textPrimaryLight),
            onPressed: () {
              Scaffold.of(context).openEndDrawer();
            },
          ),
        ),
      ],
    );
  }
}
