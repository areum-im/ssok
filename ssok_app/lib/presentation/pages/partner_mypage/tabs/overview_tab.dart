import 'package:flutter/material.dart';
import '../../../../data/repositories/vendor_service.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../data/models/vendor.dart';
import '../../../../core/theme/app_colors.dart';

/// 파트너 개요/대시보드 탭
/// 웹: src/app/partnerMyPage/components/PartnerOverview.tsx
class PartnerOverviewTab extends StatefulWidget {
  final TabController? tabController;

  const PartnerOverviewTab({super.key, this.tabController});

  @override
  State<PartnerOverviewTab> createState() => _PartnerOverviewTabState();
}

class _PartnerOverviewTabState extends State<PartnerOverviewTab> {
  late VendorService _vendorService;
  VendorDashboardResponse? _dashboard;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _vendorService = VendorService(DioClient());
    _fetchDashboard();
  }

  Future<void> _fetchDashboard() async {
    setState(() => _isLoading = true);

    try {
      debugPrint('📊 [OverviewTab] 대시보드 API 호출 시작...');
      final dashboard = await _vendorService.getVendorDashboard();
      debugPrint('📊 [OverviewTab] 대시보드 데이터:');
      debugPrint('  - 파트너: ${dashboard.vendorName}');
      debugPrint('  - 현재 견적 요청: ${dashboard.openEstimateCount}');
      debugPrint('  - 제출한 견적: ${dashboard.submittedQuoteCount}');
      debugPrint('  - 수락된 견적: ${dashboard.acceptedQuotes}');
      debugPrint('  - 총 리뷰: ${dashboard.reviewCount}');
      debugPrint('  - 평균 평점: ${dashboard.averageRating}');
      debugPrint('  - 포트폴리오: ${dashboard.portfolioCount}');
      debugPrint('  - 월 매출: ${dashboard.monthlyRevenue}');

      setState(() {
        _dashboard = dashboard;
        _isLoading = false;
      });
    } catch (e) {
      debugPrint('❌ [OverviewTab] API 호출 실패: $e');
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('대시보드를 불러오는데 실패했습니다: $e')));
      }
    }
  }

  void _navigateToTab(int tabIndex) {
    // 부모 위젯의 TabController에 접근하여 탭 전환
    if (widget.tabController != null) {
      widget.tabController!.animateTo(tabIndex);
    } else {
      DefaultTabController.of(context).animateTo(tabIndex);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_dashboard == null) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, size: 64, color: Colors.grey),
            const SizedBox(height: 16),
            const Text('대시보드를 불러올 수 없습니다'),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _fetchDashboard,
              child: const Text('다시 시도'),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _fetchDashboard,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 제목
            const Text(
              '대시보드',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            const Text(
              '업체의 전반적인 통계를 확인하세요',
              style: TextStyle(color: Colors.grey),
            ),
            const SizedBox(height: 24),

            // 통계 카드들
            GridView.count(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              crossAxisCount: 2,
              crossAxisSpacing: 12,
              mainAxisSpacing: 12,
              childAspectRatio: 1.5,
              children: [
                _buildStatCard(
                  title: '현재 견적 요청',
                  value: (_dashboard!.openEstimateCount ?? 0).toString(),
                  icon: Icons.request_quote,
                  color: Colors.blue,
                  onTap: () => _navigateToTab(1), // 견적 요청 탭
                ),
                _buildStatCard(
                  title: '제출한 견적',
                  value: (_dashboard!.submittedQuoteCount ?? 0).toString(),
                  icon: Icons.send,
                  color: Colors.green,
                  onTap: () => _navigateToTab(2), // 보낸 견적 탭
                ),
                _buildStatCard(
                  title: '수락된 견적',
                  value: (_dashboard!.acceptedQuotes ?? 0).toString(),
                  icon: Icons.check_circle,
                  color: Colors.orange,
                  onTap: () => _navigateToTab(2), // 보낸 견적 탭 (수락됨 필터)
                ),
                _buildStatCard(
                  title: '총 리뷰',
                  value: (_dashboard!.reviewCount ?? 0).toString(),
                  icon: Icons.star,
                  color: Colors.amber,
                  onTap: () => _navigateToTab(3), // 리뷰 관리 탭
                ),
                _buildStatCard(
                  title: '포트폴리오',
                  value: (_dashboard!.portfolioCount ?? 0).toString(),
                  icon: Icons.photo_library,
                  color: Colors.purple,
                  onTap: () => _navigateToTab(4), // 포트폴리오 탭
                ),
                _buildStatCard(
                  title: '월 매출',
                  value:
                      '₩${(_dashboard!.monthlyRevenue ?? 0).toString().replaceAllMapped(RegExp(r'(\d)(?=(\d{3})+(?!\d))'), (Match m) => '${m[1]},')}',
                  icon: Icons.attach_money,
                  color: Colors.teal,
                ),
              ],
            ),

            const SizedBox(height: 24),

            // 평점 카드
            Card(
              elevation: 2,
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: AppColors.primary.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: const Icon(
                            Icons.star,
                            color: AppColors.primary,
                            size: 32,
                          ),
                        ),
                        const SizedBox(width: 16),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              '평균 평점',
                              style: TextStyle(
                                fontSize: 16,
                                color: Colors.grey,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Row(
                              children: [
                                Text(
                                  (_dashboard!.averageRating ?? 0.0)
                                      .toStringAsFixed(1),
                                  style: const TextStyle(
                                    fontSize: 32,
                                    fontWeight: FontWeight.bold,
                                    color: AppColors.primary,
                                  ),
                                ),
                                const Text(
                                  ' / 5.0',
                                  style: TextStyle(
                                    fontSize: 20,
                                    color: Colors.grey,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: List.generate(
                        5,
                        (index) => Icon(
                          index < (_dashboard!.averageRating ?? 0.0).round()
                              ? Icons.star
                              : Icons.star_border,
                          color: Colors.amber,
                          size: 32,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(height: 24),

            // 최근 포트폴리오 섹션
            if (_dashboard!.recentPortfolios != null &&
                _dashboard!.recentPortfolios!.isNotEmpty) ...[
              const Text(
                '최근 포트폴리오',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 12),
              SizedBox(
                height: 120,
                child: ListView.builder(
                  scrollDirection: Axis.horizontal,
                  itemCount: _dashboard!.recentPortfolios!.length,
                  itemBuilder: (context, index) {
                    final portfolio = _dashboard!.recentPortfolios![index];
                    return Card(
                      margin: const EdgeInsets.only(right: 12),
                      child: Container(
                        width: 120,
                        padding: const EdgeInsets.all(8),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Icon(
                              Icons.photo,
                              size: 48,
                              color: Colors.grey[400],
                            ),
                            const Spacer(),
                            Text(
                              portfolio.title ?? '포트폴리오',
                              style: const TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.bold,
                              ),
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildStatCard({
    required String title,
    required String value,
    required IconData icon,
    required Color color,
    VoidCallback? onTap,
  }) {
    return Card(
      elevation: 2,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(
                      title,
                      style: const TextStyle(fontSize: 14, color: Colors.grey),
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  Icon(icon, color: color, size: 24),
                ],
              ),
              const SizedBox(height: 8),
              Flexible(
                child: FittedBox(
                  fit: BoxFit.scaleDown,
                  alignment: Alignment.centerLeft,
                  child: Text(
                    value,
                    style: TextStyle(
                      fontSize: 28,
                      fontWeight: FontWeight.bold,
                      color: color,
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
