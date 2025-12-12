import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../providers/auth_provider.dart';
import '../../widgets/ssok_app_bar.dart';
import 'tabs/overview_tab.dart';
import 'tabs/reviews_tab.dart';
import 'tabs/settings_tab.dart';

/// 유저 마이페이지
/// 웹: src/app/userMyPage/page.tsx
class UserMyPage extends StatefulWidget {
  const UserMyPage({super.key});

  @override
  State<UserMyPage> createState() => _UserMyPageState();
}

class _UserMyPageState extends State<UserMyPage>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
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

    // 로그인하지 않은 경우
    if (!authProvider.isAuthenticated || user == null) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        Navigator.pushReplacementNamed(context, '/login');
      });
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    return Scaffold(
      appBar: const SSoKAppBar(),
      body: Column(
        children: [
          // 탭바
          Container(
            color: Theme.of(context).cardColor,
            child: TabBar(
              controller: _tabController,
              tabs: const [
                Tab(
                  icon: Icon(Icons.dashboard),
                  text: '개요',
                ),
                Tab(
                  icon: Icon(Icons.rate_review),
                  text: '내 리뷰',
                ),
                Tab(
                  icon: Icon(Icons.settings),
                  text: '설정',
                ),
              ],
              labelColor: Theme.of(context).primaryColor,
              unselectedLabelColor: Colors.grey,
              indicatorColor: Theme.of(context).primaryColor,
            ),
          ),

          // 탭 뷰
          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: const [
                OverviewTab(),
                ReviewsTab(),
                SettingsTab(),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
