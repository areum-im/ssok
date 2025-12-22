import 'package:flutter/material.dart';
import '../../../core/network/dio_client.dart';
import '../../../data/repositories/estimate_service.dart';
import '../../../core/theme/app_colors.dart';
import '../../widgets/payment_modal.dart';
import '../../widgets/deposit_payment_modal.dart';
import 'move_completion_page.dart';

/// 견적 상세 페이지 (웹: QuotesTab.tsx)
/// 역경매 방식: 여러 업체의 견적을 비교
/// 직접선택 방식: 특정 업체의 견적 상세
class QuotesDetailPage extends StatefulWidget {
  final String requestId;

  const QuotesDetailPage({super.key, required this.requestId});

  @override
  State<QuotesDetailPage> createState() => _QuotesDetailPageState();
}

class _QuotesDetailPageState extends State<QuotesDetailPage> {
  final EstimateService _estimateService = EstimateService(DioClient());

  Map<String, dynamic>? _requestDetail;
  List<Map<String, dynamic>> _quotes = [];
  bool _isLoading = true;
  String? _selectedQuoteId;

  @override
  void initState() {
    super.initState();
    _fetchRequestDetail();
  }

  Future<void> _fetchRequestDetail() async {
    try {
      setState(() => _isLoading = true);

      // 실제 API 호출
      debugPrint(
        '[QuotesDetailPage] 견적 요청 상세 조회 시작 - requestId: ${widget.requestId}',
      );

      final detail = await _estimateService.getEstimateRequestById(
        widget.requestId,
      );
      final quotes = await _estimateService.getQuotesForRequest(
        widget.requestId,
      );

      debugPrint('[QuotesDetailPage] 견적 요청 상세 조회 완료');
      debugPrint('[QuotesDetailPage] 받은 견적 개수: ${quotes.length}');

      if (mounted) {
        setState(() {
          _requestDetail = detail;
          _quotes = quotes;
          _isLoading = false;
        });
      }
    } catch (e) {
      debugPrint('견적 요청 상세 조회 실패: $e');
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('견적 정보를 불러오는데 실패했습니다: $e')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading || _requestDetail == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('견적 상세')),
        body: const Center(child: CircularProgressIndicator()),
      );
    }

    // MOVE_COMPLETED 상태: 이사 완료 확인 페이지로 이동
    final status = _requestDetail!['status'] as String?;
    if (status == 'MOVE_COMPLETED' || status == 'BALANCE_PAID') {
      return MoveCompletionPage(estimateId: widget.requestId);
    }

    // 견적 상세보기 모드
    if (_selectedQuoteId != null) {
      return _buildQuoteDetailPage();
    }

    // 견적 목록 모드
    return Scaffold(
      appBar: AppBar(
        title: const Text('받은 견적'),
        actions: [
          if (_quotes.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(right: 16),
              child: Center(
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.primary.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Text(
                    '${_quotes.length}개',
                    style: const TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.bold,
                      color: AppColors.primary,
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
      body: Column(
        children: [
          // 요청 정보 카드
          Container(
            margin: const EdgeInsets.all(16),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  AppColors.primary.withValues(alpha: 0.1),
                  AppColors.primary.withValues(alpha: 0.05),
                ],
              ),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(
                color: AppColors.primary.withValues(alpha: 0.2),
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(Icons.description, color: AppColors.primary, size: 20),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        _requestDetail!['designName'] ?? '이사 견적',
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                _buildInfoRow(
                  Icons.calendar_today,
                  '이사 날짜',
                  _requestDetail!['moveDate'] ?? '',
                ),
                const SizedBox(height: 8),
                _buildInfoRow(
                  Icons.location_on,
                  '출발지',
                  _requestDetail!['fromAddress'] ?? '',
                ),
                const SizedBox(height: 8),
                _buildInfoRow(
                  Icons.place,
                  '도착지',
                  _requestDetail!['toAddress'] ?? '',
                ),
              ],
            ),
          ),

          // 견적 목록
          Expanded(
            child: _quotes.isEmpty
                ? Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          Icons.receipt_long,
                          size: 80,
                          color: Colors.grey[300],
                        ),
                        const SizedBox(height: 16),
                        Text(
                          '아직 견적이 도착하지 않았습니다',
                          style: TextStyle(
                            fontSize: 16,
                            color: Colors.grey[600],
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          '업체들이 견적을 검토 중입니다',
                          style: TextStyle(
                            fontSize: 14,
                            color: Colors.grey[500],
                          ),
                        ),
                      ],
                    ),
                  )
                : ListView.builder(
                    padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                    itemCount: _quotes.length,
                    itemBuilder: (context, index) {
                      final quote = _quotes[index];
                      final isLowestPrice =
                          index ==
                          _quotes.indexOf(
                            _quotes.reduce(
                              (a, b) =>
                                  (a['quotePrice'] ?? double.infinity) <
                                      (b['quotePrice'] ?? double.infinity)
                                  ? a
                                  : b,
                            ),
                          );

                      return Card(
                        margin: const EdgeInsets.only(bottom: 12),
                        elevation: 2,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(16),
                          side: BorderSide(
                            color: isLowestPrice
                                ? Colors.green
                                : Colors.transparent,
                            width: 2,
                          ),
                        ),
                        child: InkWell(
                          onTap: () {
                            setState(() {
                              _selectedQuoteId = quote['id'];
                            });
                          },
                          borderRadius: BorderRadius.circular(16),
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Expanded(
                                      child: Text(
                                        quote['companyName'] ?? '',
                                        style: const TextStyle(
                                          fontSize: 18,
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                    ),
                                    if (isLowestPrice)
                                      Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 10,
                                          vertical: 6,
                                        ),
                                        decoration: BoxDecoration(
                                          color: Colors.green,
                                          borderRadius: BorderRadius.circular(
                                            8,
                                          ),
                                        ),
                                        child: const Text(
                                          '최저가',
                                          style: TextStyle(
                                            fontSize: 12,
                                            color: Colors.white,
                                            fontWeight: FontWeight.bold,
                                          ),
                                        ),
                                      ),
                                  ],
                                ),
                                const SizedBox(height: 12),
                                Row(
                                  children: [
                                    const Icon(
                                      Icons.star,
                                      size: 18,
                                      color: Colors.amber,
                                    ),
                                    const SizedBox(width: 6),
                                    Text(
                                      '${quote['rating']}',
                                      style: const TextStyle(
                                        fontSize: 15,
                                        fontWeight: FontWeight.w500,
                                      ),
                                    ),
                                    const SizedBox(width: 6),
                                    Text(
                                      '(${quote['reviewCount']}개 리뷰)',
                                      style: TextStyle(
                                        fontSize: 14,
                                        color: Colors.grey[600],
                                      ),
                                    ),
                                  ],
                                ),
                                const Divider(height: 24),
                                Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  children: [
                                    Text(
                                      '₩${_formatPrice(quote['quotePrice'])}',
                                      style: const TextStyle(
                                        fontSize: 24,
                                        fontWeight: FontWeight.bold,
                                        color: AppColors.primary,
                                      ),
                                    ),
                                    Icon(
                                      Icons.arrow_forward_ios,
                                      size: 16,
                                      color: Colors.grey[400],
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildQuoteDetailPage() {
    final quote = _quotes.firstWhere((q) => q['id'] == _selectedQuoteId);

    return Scaffold(
      appBar: AppBar(
        title: Text(quote['companyName'] ?? ''),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () {
            setState(() {
              _selectedQuoteId = null;
            });
          },
        ),
      ),
      body: _buildQuoteDetail(),
    );
  }

  Widget _buildInfoRow(IconData icon, String label, String value) {
    return Row(
      children: [
        Icon(icon, size: 16, color: Colors.grey[600]),
        const SizedBox(width: 8),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: TextStyle(fontSize: 11, color: Colors.grey[600]),
              ),
              Text(
                value,
                style: const TextStyle(fontSize: 13),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
            ],
          ),
        ),
      ],
    );
  }

  /// 결제 모달 표시
  void _showPaymentModal(Map<String, dynamic> quote) {
    showDialog(
      context: context,
      builder: (context) => PaymentModal(
        companyName: quote['companyName'] ?? '',
        quotePrice: (quote['quotePrice'] is int)
            ? quote['quotePrice']
            : (quote['quotePrice'] ?? 0),
        onConfirm: () => _handleQuoteSelection(quote['id']),
      ),
    );
  }

  /// 업체 선택 처리
  Future<void> _handleQuoteSelection(String quoteId) async {
    try {
      // 선택한 견적 정보 가져오기
      final selectedQuote = _quotes.firstWhere((q) => q['id'] == quoteId);

      // 먼저 업체 선택 API 호출
      print(
        '[QuotesDetailPage] 업체 선택 시작 - requestId: ${widget.requestId}, quoteId: $quoteId',
      );

      await _estimateService.selectQuote(widget.requestId, quoteId);

      if (mounted) {
        // 선택 성공 후 선입금 모달 표시
        showDialog(
          context: context,
          barrierDismissible: false,
          builder: (context) => DepositPaymentModal(
            estimateId: widget.requestId,
            companyName: selectedQuote['companyName'] ?? '업체',
            quotePrice: (selectedQuote['quotePrice'] as num?)?.toInt() ?? 0,
            onSuccess: () {
              // 선입금 완료 후 페이지 새로고침
              _fetchRequestDetail();
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('업체 선택 및 선입금이 완료되었습니다!'),
                  backgroundColor: Colors.green,
                ),
              );
            },
          ),
        );
      }
    } catch (e) {
      print('[QuotesDetailPage] 업체 선택 실패: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('업체 선택에 실패했습니다: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  Widget _buildQuoteDetail() {
    final quote = _quotes.firstWhere((q) => q['id'] == _selectedQuoteId);
    final certifications = quote['certifications'] as List<dynamic>?;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // 헤더
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      quote['companyName'] ?? '',
                      style: const TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        const Icon(Icons.star, size: 18, color: Colors.amber),
                        const SizedBox(width: 4),
                        Text(
                          '${quote['rating']}',
                          style: const TextStyle(fontSize: 14),
                        ),
                        const SizedBox(width: 4),
                        Text(
                          '(${quote['reviewCount']}개 리뷰)',
                          style: TextStyle(
                            fontSize: 13,
                            color: Colors.grey[600],
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),

          // 인증 뱃지
          if (certifications != null && certifications.isNotEmpty) ...[
            const SizedBox(height: 16),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: certifications.map((cert) {
                return Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: Colors.green.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: Colors.green),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(
                        Icons.check_circle,
                        size: 14,
                        color: Colors.green,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        cert.toString(),
                        style: const TextStyle(
                          fontSize: 12,
                          color: Colors.green,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                );
              }).toList(),
            ),
          ],

          const SizedBox(height: 32),

          // 견적 금액
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  AppColors.primary.withValues(alpha: 0.1),
                  AppColors.primary.withValues(alpha: 0.05),
                ],
              ),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(
                color: AppColors.primary.withValues(alpha: 0.3),
                width: 2,
              ),
            ),
            child: Column(
              children: [
                Text(
                  '총 견적 금액',
                  style: TextStyle(fontSize: 14, color: Colors.grey[700]),
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  crossAxisAlignment: CrossAxisAlignment.baseline,
                  textBaseline: TextBaseline.alphabetic,
                  children: [
                    Text(
                      _formatPrice(quote['quotePrice']),
                      style: const TextStyle(
                        fontSize: 40,
                        fontWeight: FontWeight.bold,
                        color: AppColors.primary,
                      ),
                    ),
                    const SizedBox(width: 8),
                    const Text(
                      '원',
                      style: TextStyle(fontSize: 20, color: AppColors.primary),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  '부가세 포함',
                  style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                ),
              ],
            ),
          ),

          const SizedBox(height: 32),

          // 업체 정보
          const Text(
            '업체 정보',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          if (quote['contact'] != null &&
              (quote['contact'] as String).isNotEmpty)
            _buildInfoCard(Icons.phone, quote['contact'] ?? ''),
          if (quote['contact'] != null &&
              (quote['contact'] as String).isNotEmpty)
            const SizedBox(height: 12),
          if (quote['address'] != null &&
              (quote['address'] as String).isNotEmpty)
            _buildInfoCard(Icons.location_on, quote['address'] ?? ''),
          if (quote['address'] != null &&
              (quote['address'] as String).isNotEmpty)
            const SizedBox(height: 12),
          if (quote['businessRegistrationNumber'] != null &&
              (quote['businessRegistrationNumber'] as String).isNotEmpty)
            _buildInfoCard(
              Icons.description,
              '사업자번호: ${quote['businessRegistrationNumber'] ?? ''}',
            ),
          const SizedBox(height: 32),

          // 작업 일정
          const Text(
            '작업 일정',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          _buildInfoCard(
            Icons.calendar_today,
            '이사 날짜: ${_requestDetail!['moveDate']} ${quote['availableTime'] ?? ''}',
          ),
          const SizedBox(height: 12),
          _buildInfoCard(
            Icons.access_time,
            '예상 소요 시간: ${quote['estimatedDuration'] ?? '협의'}',
          ),

          const SizedBox(height: 32),

          // 업체 메시지
          const Text(
            '업체 메시지',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.grey[100],
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Colors.grey[300]!),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Icon(Icons.message, size: 20, color: Colors.grey[600]),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    quote['vendorMessage'] ?? '',
                    style: const TextStyle(fontSize: 14, height: 1.5),
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 32),

          // 하단 버튼
          Row(
            children: [
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: () => _showPaymentModal(quote),
                  icon: const Icon(Icons.check_circle),
                  label: const Text('이 업체 선택하기'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primary,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                  ),
                ),
              ),
            ],
          ),

          const SizedBox(height: 12),

          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('문의하기 기능은 준비중입니다')),
                    );
                  },
                  icon: const Icon(Icons.message_outlined),
                  label: const Text('문의하기'),
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: OutlinedButton.icon(
                  onPressed: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('전화하기 기능은 준비중입니다')),
                    );
                  },
                  icon: const Icon(Icons.phone),
                  label: const Text('전화하기'),
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildInfoCard(IconData icon, String text) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.grey[50],
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          Icon(icon, size: 20, color: Colors.grey[700]),
          const SizedBox(width: 12),
          Expanded(child: Text(text, style: const TextStyle(fontSize: 14))),
        ],
      ),
    );
  }

  /// 가격 포맷팅 (null-safe)
  String _formatPrice(dynamic price) {
    if (price == null) return '0';
    final priceInt = price is int
        ? price
        : (price is double
              ? price.toInt()
              : int.tryParse(price.toString()) ?? 0);
    return priceInt.toString().replaceAllMapped(
      RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
      (Match m) => '${m[1]},',
    );
  }
}
