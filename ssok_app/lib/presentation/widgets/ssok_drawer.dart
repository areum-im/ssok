import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/auth_provider.dart';
import '../../core/theme/app_colors.dart';

/// 공통 Drawer (햄버거 메뉴)
///
/// 웹: src/components/Header.tsx의 모바일 메뉴와 동일한 기능
class SSoKDrawer extends StatelessWidget {
  const SSoKDrawer({super.key});

  @override
  Widget build(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context);
    final isAuthenticated = authProvider.isAuthenticated;
    final user = authProvider.user;

    return Drawer(
      child: ListView(
        padding: EdgeInsets.zero,
        children: [
          // 헤더
          UserAccountsDrawerHeader(
            decoration: const BoxDecoration(color: AppColors.primary),
            currentAccountPicture: const CircleAvatar(
              backgroundColor: Colors.white,
              child: Icon(Icons.home, color: AppColors.primary, size: 32),
            ),
            accountName: const Text(
              'SSoK',
              style: TextStyle(
                color: Colors.white,
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            accountEmail: isAuthenticated && user != null
                ? Text(
                    '${user.name}님',
                    style: const TextStyle(color: Colors.white70, fontSize: 14),
                  )
                : const Text(
                    '로그인이 필요합니다',
                    style: TextStyle(color: Colors.white70, fontSize: 14),
                  ),
          ),

          ListTile(
            leading: const Icon(Icons.request_quote),
            title: const Text('이사 견적 받기'),
            onTap: () {
              Navigator.pop(context);

              // 로그인 여부 확인
              final authProvider = Provider.of<AuthProvider>(
                context,
                listen: false,
              );

              if (authProvider.isAuthenticated) {
                // 로그인 되어 있으면 견적 요청 페이지로 이동
                Navigator.pushNamed(context, '/request');
              } else {
                // 로그인 안되어 있으면 로그인 페이지로 이동
                Navigator.pushNamed(context, '/login');
              }
            },
          ),
          ListTile(
            leading: const Icon(Icons.business),
            title: const Text('파트너 업체'),
            onTap: () {
              Navigator.pop(context);
              Navigator.pushNamed(context, '/partners');
            },
          ),
          ListTile(
            leading: const Icon(Icons.rate_review),
            title: const Text('이용후기'),
            onTap: () {
              Navigator.pop(context);
              Navigator.pushNamed(context, '/reviews');
            },
          ),

          const Divider(),

          // 로그인 상태에 따른 메뉴
          if (isAuthenticated && user != null) ...[
            ListTile(
              leading: const Icon(Icons.person),
              title: const Text('마이페이지'),
              onTap: () {
                Navigator.pop(context);
                // 사용자 역할에 따라 다른 마이페이지로 이동
                if (user.role == 'VENDOR') {
                  Navigator.pushNamed(context, '/partner/mypage');
                } else {
                  Navigator.pushNamed(context, '/mypage');
                }
              },
            ),
            ListTile(
              leading: const Icon(Icons.logout, color: Colors.red),
              title: const Text('로그아웃', style: TextStyle(color: Colors.red)),
              onTap: () {
                authProvider.logout();
                Navigator.pop(context);
                Navigator.pushNamedAndRemoveUntil(
                  context,
                  '/',
                  (route) => false,
                );
              },
            ),
          ] else ...[
            ListTile(
              leading: const Icon(Icons.login),
              title: const Text('로그인'),
              onTap: () {
                Navigator.pop(context);
                Navigator.pushNamed(context, '/login');
              },
            ),
          ],
        ],
      ),
    );
  }
}
