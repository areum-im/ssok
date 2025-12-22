import 'package:flutter/material.dart';
import '../../../core/network/dio_client.dart';
import '../../../data/repositories/estimate_service.dart';
import '../../widgets/balance_payment_modal.dart';
import 'widgets/completion_photo_gallery.dart';
import 'widgets/completion_message_card.dart';

/// 이사 완료 확인 페이지
///
/// 파트너가 업로드한 사진과 메시지를 확인하고
/// 잔금을 결제하는 페이지
class MoveCompletionPage extends StatefulWidget {
  /// 견적 요청 ID
  final String estimateId;

  const MoveCompletionPage({super.key, required this.estimateId});

  @override
  State<MoveCompletionPage> createState() => _MoveCompletionPageState();
}

class _MoveCompletionPageState extends State<MoveCompletionPage> {
  final EstimateService _estimateService = EstimateService(DioClient());

  bool _isLoading = true;
  List<String> _photos = [];
  String? _message;
  Map<String, dynamic>? _requestDetail;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    try {
      setState(() => _isLoading = true);

      // [백엔드 연동] 완료 사진 및 견적 요청 상세 조회
      final photos = await _estimateService.getCompletionPhotos(
        widget.estimateId,
      );
      final detail = await _estimateService.getEstimateRequestById(
        widget.estimateId,
      );

      if (mounted) {
        setState(() {
          _photos = photos;
          _requestDetail = detail;
          // TODO: 메시지는 Quote에서 가져와야 함
          _message = '안전하게 이사 완료했습니다!'; // 임시
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('데이터 로드 실패: $e')));
      }
    }
  }

  void _showBalancePaymentModal() {
    if (_requestDetail == null) return;

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => BalancePaymentModal(
        estimateId: widget.estimateId,
        companyName: '업체명', // TODO: 실제 업체명
        quotePrice: 1000000, // TODO: 실제 금액
        onSuccess: () {
          // TODO: 리뷰 모달 표시
          Navigator.pop(context);
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        appBar: AppBar(title: const Text('이사 완료 확인')),
        body: const Center(child: CircularProgressIndicator()),
      );
    }

    return Scaffold(
      appBar: AppBar(title: const Text('이사 완료 확인')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 완료 헤더
            const Row(
              children: [
                Icon(Icons.check_circle, color: Colors.green, size: 32),
                SizedBox(width: 12),
                Text(
                  '🎉 이사가 완료되었습니다!',
                  style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                ),
              ],
            ),
            const SizedBox(height: 24),

            // 사진 갤러리
            const Text(
              '📸 이사 완료 사진',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 12),
            CompletionPhotoGallery(photoUrls: _photos),
            const SizedBox(height: 24),

            // 파트너 메시지
            CompletionMessageCard(message: _message),
            const SizedBox(height: 32),

            const Divider(),
            const SizedBox(height: 24),

            // 잔금 결제 섹션
            const Text(
              '잔금 결제',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),

            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: Colors.grey[50],
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.grey[300]!),
              ),
              child: Column(
                children: [
                  _buildPriceRow('총 금액', 1000000, false),
                  const SizedBox(height: 8),
                  _buildPriceRow('선입금', -100000, true),
                  const Divider(height: 24),
                  _buildPriceRow('잔금', 900000, false, isHighlight: true),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // 결제 버튼
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: _showBalancePaymentModal,
                icon: const Icon(Icons.payment),
                label: const Text('잔금 결제하기'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.blue,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPriceRow(
    String label,
    int amount,
    bool isNegative, {
    bool isHighlight = false,
  }) {
    final formattedAmount = amount.abs().toString().replaceAllMapped(
      RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
      (Match m) => '${m[1]},',
    );

    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: TextStyle(
            fontSize: isHighlight ? 16 : 14,
            fontWeight: isHighlight ? FontWeight.bold : FontWeight.normal,
          ),
        ),
        Text(
          '${isNegative ? "-" : ""}₩$formattedAmount',
          style: TextStyle(
            fontSize: isHighlight ? 20 : 14,
            fontWeight: isHighlight ? FontWeight.bold : FontWeight.w500,
            color: isNegative
                ? Colors.red
                : (isHighlight ? Colors.blue : Colors.black),
          ),
        ),
      ],
    );
  }
}
