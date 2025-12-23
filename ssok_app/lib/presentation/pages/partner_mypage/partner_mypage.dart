import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../providers/auth_provider.dart';
import '../../../core/theme/app_colors.dart';
import '../../widgets/ssok_app_bar.dart';
import '../../widgets/ssok_drawer.dart';
import 'tabs/overview_tab.dart';
import 'tabs/reviews_tab.dart';
import 'tabs/requests_tab.dart';
import 'tabs/sent_quotes_tab.dart';
import 'tabs/portfolio_tab.dart';
import 'tabs/settings_tab.dart';

/// 파트너 마이페이지
/// 웹: src/app/partnerMyPage/page.tsx
class PartnerMyPage extends StatefulWidget {
  final int initialIndex;

  const PartnerMyPage({super.key, this.initialIndex = 0});

  @override
  State<PartnerMyPage> createState() => _PartnerMyPageState();
}

class _PartnerMyPageState extends State<PartnerMyPage>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(
      length: 6,
      vsync: this,
      initialIndex: widget.initialIndex,
    );
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context);
    final user = authProvider.user;

    // 파트너가 아닌 경우 접근 제한
    if (user == null || user.role != 'VENDOR') {
      return Scaffold(
        appBar: const SSoKAppBar(title: '접근 제한'),
        body: SingleChildScrollView(
          child: SizedBox(
            height:
                MediaQuery.of(context).size.height -
                kToolbarHeight -
                MediaQuery.of(context).padding.top,
            child: Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.warning, size: 64, color: Colors.red),
                  const SizedBox(height: 16),
                  const Text(
                    '파트너 전용 페이지입니다',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 24),
                  ElevatedButton(
                    onPressed: () => Navigator.pushNamed(context, '/'),
                    child: const Text('홈으로 이동'),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: SSoKAppBar(title: user.companyName ?? '파트너 마이페이지'),
      endDrawer: const SSoKDrawer(),
      body: Column(
        children: [
          // 탭 바
          Container(
            color: Theme.of(context).colorScheme.surface,
            child: TabBar(
              controller: _tabController,
              isScrollable: true,
              labelColor: AppColors.primary,
              unselectedLabelColor: Colors.grey,
              indicatorColor: AppColors.primary,
              tabs: const [
                Tab(text: '개요'),
                Tab(text: '견적 요청'),
                Tab(text: '보낸 견적'),
                Tab(text: '리뷰 관리'),
                Tab(text: '포트폴리오'),
                Tab(text: '업체정보'),
              ],
            ),
          ),
          // 탭 뷰
          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: [
                PartnerOverviewTab(tabController: _tabController),
                const PartnerRequestsTab(),
                const PartnerSentQuotesTab(),
                const PartnerReviewsTab(),
                const PartnerPortfolioTab(),
                const PartnerSettingsTab(),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
