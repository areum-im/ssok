import 'package:flutter/material.dart';
import '../../../core/network/dio_client.dart';
import '../../../data/repositories/estimate_service.dart';
import '../../../core/theme/app_colors.dart';
import '../../widgets/payment_modal.dart';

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

      // TODO: API 호출로 견적 요청 상세 및 받은 견적 목록 조회
      // final detail = await _estimateService.getEstimateRequestDetail(widget.requestId);
      // final quotes = await _estimateService.getReceivedQuotes(widget.requestId);

      // 임시 더미 데이터
      await Future.delayed(const Duration(milliseconds: 500));

      if (mounted) {
        setState(() {
          _requestDetail = {
            'id': widget.requestId,
            'requestMethod': 'AUCTION',
            'designName': '아파트 33평 이사',
            'fromAddress': '서울시 강남구 역삼동',
            'toAddress': '서울시 송파구 잠실동',
            'moveDate': '2024-01-15',
            'moveType': '가정이사',
            'status': 'REQUESTED',
            'quotesReceived': 3,
          };

          _quotes = [
            {
              'id': 'quote1',
              'companyName': 'ABC 이사',
              'rating': 4.8,
              'reviewCount': 124,
              'amount': 850000,
              'estimatedDuration': '4-5시간',
              'availableTime': '09:00',
              'vendorMessage': '안전하고 신속하게 이사를 도와드리겠습니다.',
              'status': 'PENDING',
              'certifications': ['보험가입', '경력 10년'],
              'companyInfo': {
                'phone': '02-1234-5678',
                'address': '서울시 강남구 테헤란로',
                'businessNumber': '123-45-67890',
              },
            },
            {
              'id': 'quote2',
              'companyName': 'XYZ 이사센터',
              'rating': 4.6,
              'reviewCount': 89,
              'amount': 920000,
              'estimatedDuration': '5-6시간',
              'availableTime': '10:00',
              'vendorMessage': '고객 만족을 최우선으로 합니다.',
              'status': 'PENDING',
              'certifications': ['보험가입'],
              'companyInfo': {
                'phone': '02-9876-5432',
                'address': '서울시 서초구 강남대로',
                'businessNumber': '987-65-43210',
              },
            },
            {
              'id': 'quote3',
              'companyName': '좋은이사',
              'rating': 4.9,
              'reviewCount': 256,
              'amount': 780000,
              'estimatedDuration': '3-4시간',
              'availableTime': '08:00',
              'vendorMessage': '20년 경력의 전문 이사팀이 도와드립니다.',
              'status': 'PENDING',
              'certifications': ['보험가입', '경력 20년', '우수업체'],
              'companyInfo': {
                'phone': '02-5555-6666',
                'address': '서울시 강동구 천호대로',
                'businessNumber': '555-55-55555',
              },
            },
          ];

          _isLoading = false;
        });
      }
    } catch (e) {
      debugPrint('견적 요청 상세 조회 실패: $e');
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('견적 정보를 불러오는데 실패했습니다: $e')),
        );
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
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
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
              border: Border.all(color: AppColors.primary.withValues(alpha: 0.2)),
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
                        Icon(Icons.receipt_long, size: 80, color: Colors.grey[300]),
                        const SizedBox(height: 16),
                        Text(
                          '아직 견적이 도착하지 않았습니다',
                          style: TextStyle(fontSize: 16, color: Colors.grey[600]),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          '업체들이 견적을 검토 중입니다',
                          style: TextStyle(fontSize: 14, color: Colors.grey[500]),
                        ),
                      ],
                    ),
                  )
                : ListView.builder(
                    padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                    itemCount: _quotes.length,
                    itemBuilder: (context, index) {
                      final quote = _quotes[index];
                      final isLowestPrice = index ==
                          _quotes.indexOf(_quotes.reduce((a, b) =>
                              (a['amount'] ?? double.infinity) < (b['amount'] ?? double.infinity) ? a : b));

                      return Card(
                        margin: const EdgeInsets.only(bottom: 12),
                        elevation: 2,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(16),
                          side: BorderSide(
                            color: isLowestPrice ? Colors.green : Colors.transparent,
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
                                          borderRadius: BorderRadius.circular(8),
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
                                    const Icon(Icons.star, size: 18, color: Colors.amber),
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
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    Text(
                                      '₩${(quote['amount'] as int).toString().replaceAllMapped(RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'), (Match m) => '${m[1]},')}',
                                      style: const TextStyle(
                                        fontSize: 24,
                                        fontWeight: FontWeight.bold,
                                        color: AppColors.primary,
                                      ),
                                    ),
                                    Icon(Icons.arrow_forward_ios, size: 16, color: Colors.grey[400]),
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
        quotePrice: quote['amount'] ?? 0,
        onConfirm: () => _handleQuoteSelection(quote['id']),
      ),
    );
  }

  /// 업체 선택 처리
  Future<void> _handleQuoteSelection(String quoteId) async {
    try {
      print('[QuotesDetailPage] 업체 선택 시작 - requestId: ${widget.requestId}, quoteId: $quoteId');

      await _estimateService.selectQuote(widget.requestId, quoteId);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('업체가 성공적으로 선택되었습니다!'),
            backgroundColor: Colors.green,
          ),
        );

        // 목록으로 돌아가기
        Navigator.pop(context);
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
    final companyInfo = quote['companyInfo'] as Map<String, dynamic>?;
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
                          style: TextStyle(fontSize: 13, color: Colors.grey[600]),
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
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: Colors.green.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: Colors.green),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(Icons.check_circle, size: 14, color: Colors.green),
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
              border: Border.all(color: AppColors.primary.withValues(alpha: 0.3), width: 2),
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
                      (quote['amount'] as int).toString().replaceAllMapped(
                            RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
                            (Match m) => '${m[1]},',
                          ),
                      style: const TextStyle(
                        fontSize: 40,
                        fontWeight: FontWeight.bold,
                        color: AppColors.primary,
                      ),
                    ),
                    const SizedBox(width: 8),
                    const Text(
                      '원',
                      style: TextStyle(
                        fontSize: 20,
                        color: AppColors.primary,
                      ),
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
          if (companyInfo != null) ...[
            const Text(
              '업체 정보',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            _buildInfoCard(Icons.phone, companyInfo['phone'] ?? ''),
            const SizedBox(height: 12),
            _buildInfoCard(Icons.location_on, companyInfo['address'] ?? ''),
            const SizedBox(height: 12),
            _buildInfoCard(
              Icons.description,
              '사업자번호: ${companyInfo['businessNumber'] ?? ''}',
            ),
            const SizedBox(height: 32),
          ],

          // 작업 일정
          const Text(
            '작업 일정',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          _buildInfoCard(
            Icons.calendar_today,
            '이사 날짜: ${_requestDetail!['moveDate']} ${quote['availableTime']}',
          ),
          const SizedBox(height: 12),
          _buildInfoCard(
            Icons.access_time,
            '예상 소요 시간: ${quote['estimatedDuration']}',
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
          Expanded(
            child: Text(
              text,
              style: const TextStyle(fontSize: 14),
            ),
          ),
        ],
      ),
    );
  }
}
