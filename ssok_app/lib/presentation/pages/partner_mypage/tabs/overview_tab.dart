import 'package:flutter/material.dart';
import '../../../../data/repositories/vendor_service.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../data/models/vendor.dart';
import '../../../../core/theme/app_colors.dart';

/// 파트너 개요/대시보드 탭
/// 웹: src/app/partnerMyPage/components/PartnerOverview.tsx
class PartnerOverviewTab extends StatefulWidget {
  const PartnerOverviewTab({super.key});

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
      print('📊 [OverviewTab] 대시보드 API 호출 시작...');
      final dashboard = await _vendorService.getVendorDashboard();
      print('📊 [OverviewTab] 대시보드 데이터:');
      print('  - 견적 요청: ${dashboard.totalEstimateRequests}');
      print('  - 보낸 견적: ${dashboard.totalSentQuotes}');
      print('  - 수락된 견적: ${dashboard.acceptedQuotes}');
      print('  - 총 리뷰: ${dashboard.totalReviews}');
      print('  - 평균 평점: ${dashboard.averageRating}');
      print('  - 포트폴리오: ${dashboard.totalPortfolios}');

      setState(() {
        _dashboard = dashboard;
        _isLoading = false;
      });
    } catch (e) {
      print('❌ [OverviewTab] API 호출 실패: $e');
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('대시보드를 불러오는데 실패했습니다: $e')),
        );
      }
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
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
              ),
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
                  title: '받은 견적 요청',
                  value: _dashboard!.totalEstimateRequests.toString(),
                  icon: Icons.request_quote,
                  color: Colors.blue,
                ),
                _buildStatCard(
                  title: '보낸 견적',
                  value: _dashboard!.totalSentQuotes.toString(),
                  icon: Icons.send,
                  color: Colors.green,
                ),
                _buildStatCard(
                  title: '수락된 견적',
                  value: _dashboard!.acceptedQuotes.toString(),
                  icon: Icons.check_circle,
                  color: Colors.orange,
                ),
                _buildStatCard(
                  title: '총 리뷰',
                  value: _dashboard!.totalReviews.toString(),
                  icon: Icons.star,
                  color: Colors.amber,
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
                                  _dashboard!.averageRating.toStringAsFixed(1),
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
                          index < _dashboard!.averageRating.round()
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

            // 포트폴리오 카드
            Card(
              elevation: 2,
              child: ListTile(
                leading: Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.purple.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Icon(
                    Icons.photo_library,
                    color: Colors.purple,
                  ),
                ),
                title: const Text(
                  '포트폴리오',
                  style: TextStyle(fontWeight: FontWeight.bold),
                ),
                subtitle: Text(
                  '${_dashboard!.totalPortfolios}개의 포트폴리오',
                  style: const TextStyle(color: Colors.grey),
                ),
                trailing: const Icon(Icons.arrow_forward_ios, size: 16),
                onTap: () {
                  // TODO: 포트폴리오 탭으로 이동
                },
              ),
            ),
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
  }) {
    return Card(
      elevation: 2,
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
                    style: const TextStyle(
                      fontSize: 14,
                      color: Colors.grey,
                    ),
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                Icon(icon, color: color, size: 24),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              value,
              style: TextStyle(
                fontSize: 28,
                fontWeight: FontWeight.bold,
                color: color,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
