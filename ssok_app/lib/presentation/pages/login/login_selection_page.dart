import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../widgets/ssok_app_bar.dart';
import '../../widgets/ssok_drawer.dart';

/// 로그인 선택 화면 (개인/업체 선택) - 스와이프 버전
///
/// 웹: src/app/login/components/LoginSplit.tsx와 동일한 기능
/// 모바일: PageView를 사용한 카드 스와이프 UI
class LoginSelectionPage extends StatefulWidget {
  const LoginSelectionPage({super.key});

  @override
  State<LoginSelectionPage> createState() => _LoginSelectionPageState();
}

class _LoginSelectionPageState extends State<LoginSelectionPage> {
  final PageController _pageController = PageController(
    viewportFraction: 0.85, // 다음 카드가 살짝 보이게
  );

  int _currentPage = 0;

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.backgroundLight,
      appBar: const SSoKAppBar(),
      endDrawer: const SSoKDrawer(),
      body: SafeArea(
        child: Column(
          children: [
            const SizedBox(height: 20),

            // 헤더
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                color: AppColors.primary.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(12),
              ),
              child: const Icon(
                Icons.shield_outlined,
                color: AppColors.primary,
                size: 24,
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              '로그인',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
                color: AppColors.textPrimaryLight,
              ),
            ),
            const SizedBox(height: 8),
            const Text(
              '로그인 유형을 선택해주세요',
              style: TextStyle(fontSize: 14, color: AppColors.textMuted),
            ),
            const SizedBox(height: 40),

            // 페이지 인디케이터
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                _buildIndicator(0),
                const SizedBox(width: 8),
                _buildIndicator(1),
              ],
            ),
            const SizedBox(height: 24),

            // 스와이프 카드
            Expanded(
              child: PageView(
                controller: _pageController,
                onPageChanged: (index) {
                  setState(() => _currentPage = index);
                },
                children: [
                  // 개인회원 카드
                  _buildCard(
                    title: '개인회원',
                    subtitle: '이사를 준비하시는 분',
                    description: '3D로 배치를 미리 계획하고\n여러 업체로부터 정확한 견적을 받아보세요',
                    icon: Icons.home_outlined,
                    features: ['3D 가구 배치 저장', '여러 업체 견적 비교', '2D 도면 자동 생성'],
                    cta: '개인회원으로 로그인',
                    signupRoute: '/signup/personal',
                    onTap: () {
                      Navigator.pushNamed(context, '/login/personal');
                    },
                  ),

                  // 업체회원 카드
                  _buildCard(
                    title: '업체회원',
                    subtitle: '이사 서비스 제공 업체',
                    description: '고객의 정확한 요청을 받고\n견적을 제출하여 새로운 고객을 만나보세요',
                    icon: Icons.trending_up_outlined,
                    features: ['2D 도면 PDF 확인', '견적 요청 실시간 알림', '고객 매칭 시스템'],
                    cta: '업체회원으로 로그인',
                    signupRoute: '/signup/company',
                    onTap: () {
                      Navigator.pushNamed(context, '/login/company');
                    },
                  ),
                ],
              ),
            ),

            const SizedBox(height: 24),

            // 스와이프 힌트
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(Icons.swipe, color: AppColors.textMuted, size: 20),
                SizedBox(width: 8),
                Text(
                  '좌우로 스와이프하여 선택하세요',
                  style: TextStyle(fontSize: 12, color: AppColors.textMuted),
                ),
              ],
            ),
            const SizedBox(height: 16),
          ],
        ),
      ),
    );
  }

  Widget _buildIndicator(int index) {
    return AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      width: _currentPage == index ? 24 : 8,
      height: 8,
      decoration: BoxDecoration(
        color: _currentPage == index
            ? AppColors.primary
            : AppColors.primary.withValues(alpha: 0.3),
        borderRadius: BorderRadius.circular(4),
      ),
    );
  }

  Widget _buildCard({
    required String title,
    required String subtitle,
    required String description,
    required IconData icon,
    required List<String> features,
    required String cta,
    required String signupRoute,
    required VoidCallback onTap,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 16),
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(20),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.15),
                blurRadius: 30,
                offset: const Offset(0, 10),
              ),
            ],
          ),
          child: SingleChildScrollView(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                // 아이콘
                Container(
                  width: 60,
                  height: 60,
                  decoration: BoxDecoration(
                    color: AppColors.primary.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Icon(icon, color: AppColors.primary, size: 30),
                ),
                const SizedBox(height: 16),

              // 타이틀
              Text(
                title,
                style: const TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                  color: AppColors.textPrimaryLight,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                subtitle,
                style: const TextStyle(
                  fontSize: 13,
                  color: AppColors.textMuted,
                ),
              ),
              const SizedBox(height: 12),

              // 설명
              Text(
                description,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 14,
                  color: AppColors.textSecondaryLight,
                  height: 1.5,
                ),
              ),
              const SizedBox(height: 16),

              // 기능 목록
              ...features.map(
                (feature) => Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Container(
                        width: 20,
                        height: 20,
                        decoration: BoxDecoration(
                          color: AppColors.primary.withValues(alpha: 0.1),
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(
                          Icons.check,
                          color: AppColors.primary,
                          size: 12,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        feature,
                        style: const TextStyle(
                          fontSize: 14,
                          color: AppColors.textPrimaryLight,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),

              // CTA 버튼
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 20,
                  vertical: 12,
                ),
                decoration: BoxDecoration(
                  color: AppColors.primary,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      cta,
                      style: TextStyle(
                        fontSize: 15,
                        color: Colors.white,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    SizedBox(width: 8),
                    Icon(Icons.arrow_forward, color: Colors.white, size: 18),
                  ],
                ),
              ),
              const SizedBox(height: 12),

              // 회원가입 링크
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Text(
                    '계정이 없으신가요? ',
                    style: TextStyle(
                      fontSize: 12,
                      color: AppColors.textMuted,
                    ),
                  ),
                  GestureDetector(
                    onTap: () {
                      Navigator.pushNamed(context, signupRoute);
                    },
                    child: const Text(
                      '회원가입',
                      style: TextStyle(
                        fontSize: 12,
                        color: AppColors.primary,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
            ],
            ),
          ),
        ),
      ),
    );
  }
}
