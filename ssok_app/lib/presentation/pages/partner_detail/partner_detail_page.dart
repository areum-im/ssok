import 'package:flutter/material.dart';
import '../../../core/network/dio_client.dart';
import '../../../data/repositories/partner_service.dart';
import '../../../data/repositories/review_service.dart';
import '../../../data/models/partner.dart';
import '../../../data/models/review.dart';
import 'widgets/hero_section.dart';
import 'widgets/info_section.dart';
import 'widgets/review_section.dart';
import 'widgets/cta_button.dart';

/// 파트너 상세 페이지
/// 웹: src/app/partner_detail/[id]/page.tsx
class PartnerDetailPage extends StatefulWidget {
  final String partnerId;

  const PartnerDetailPage({
    super.key,
    required this.partnerId,
  });

  @override
  State<PartnerDetailPage> createState() => _PartnerDetailPageState();
}

class _PartnerDetailPageState extends State<PartnerDetailPage> {
  final PartnerService _partnerService = PartnerService(DioClient());
  final ReviewService _reviewService = ReviewService(DioClient());

  Partner? _partner;
  List<ReviewResponse> _reviews = [];
  bool _isLoading = true;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _fetchData();
  }

  Future<void> _fetchData() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      // 파트너 정보와 리뷰를 병렬로 가져오기
      final results = await Future.wait([
        _partnerService.getPartnerDetails(widget.partnerId),
        _reviewService.getReviewsByVendor(widget.partnerId),
      ]);

      if (mounted) {
        setState(() {
          _partner = results[0] as Partner;
          _reviews = results[1] as List<ReviewResponse>;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _errorMessage = '업체 정보를 불러오는데 실패했습니다: $e';
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('업체 상세'),
        backgroundColor: Theme.of(context).scaffoldBackgroundColor,
        elevation: 0,
      ),
      body: _buildBody(),
      bottomNavigationBar: _partner != null
          ? CTAButton(
              partnerId: widget.partnerId,
              partnerName: _partner!.name,
            )
          : null,
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return const Center(
        child: CircularProgressIndicator(),
      );
    }

    if (_errorMessage != null) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.error_outline, size: 64, color: Colors.grey[400]),
            const SizedBox(height: 16),
            Text(
              _errorMessage!,
              style: TextStyle(color: Colors.grey[600]),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: _fetchData,
              child: const Text('다시 시도'),
            ),
          ],
        ),
      );
    }

    if (_partner == null) {
      return Center(
        child: Text(
          '업체 정보를 찾을 수 없습니다',
          style: TextStyle(color: Colors.grey[600]),
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _fetchData,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 1. 히어로 섹션 (프로필 이미지 + 기본 정보)
            HeroSection(partner: _partner!),

            const SizedBox(height: 24),

            // 2. 업체 상세 정보
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: InfoSection(partner: _partner!),
            ),

            const SizedBox(height: 24),

            // 3. 포트폴리오 (있는 경우)
            // TODO: Portfolio 데이터 구조 추가 후 구현
            // if (_partner!.portfolios != null && _partner!.portfolios!.isNotEmpty)
            //   Padding(
            //     padding: const EdgeInsets.symmetric(horizontal: 16),
            //     child: PortfolioSection(portfolios: _partner!.portfolios!),
            //   ),

            const SizedBox(height: 24),

            // 4. 리뷰 섹션
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: ReviewSection(
                partner: _partner!,
                reviews: _reviews,
              ),
            ),

            const SizedBox(height: 100), // 하단 버튼 공간
          ],
        ),
      ),
    );
  }
}
