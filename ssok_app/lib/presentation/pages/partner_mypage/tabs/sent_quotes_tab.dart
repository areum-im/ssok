import 'package:flutter/material.dart';
import '../../../../data/repositories/vendor_service.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../data/models/vendor.dart';
import '../widgets/completion_button.dart';

/// 파트너 보낸 견적 관리 탭
/// 웹: src/app/partnerMyPage/components/PartnerSentQuotes.tsx
class PartnerSentQuotesTab extends StatefulWidget {
  const PartnerSentQuotesTab({super.key});

  @override
  State<PartnerSentQuotesTab> createState() => _PartnerSentQuotesTabState();
}

class _PartnerSentQuotesTabState extends State<PartnerSentQuotesTab> {
  late VendorService _vendorService;
  List<SentQuoteResponse> _quotes = [];
  bool _isLoading = true;
  String _statusFilter =
      'all'; // 'all', 'REQUESTED', 'SELECTED', 'COMPLETED', 'CANCELED'

  @override
  void initState() {
    super.initState();
    _vendorService = VendorService(DioClient());
    _fetchQuotes();
  }

  Future<void> _fetchQuotes() async {
    setState(() => _isLoading = true);

    try {
      debugPrint('📤 [SentQuotesTab] API 호출 시작...');
      final quotes = await _vendorService.getMySentQuotes();
      debugPrint('📤 [SentQuotesTab] 보낸 견적 개수: ${quotes.length}');

      if (quotes.isEmpty) {
        debugPrint('⚠️ [SentQuotesTab] 보낸 견적이 비어있습니다');
      } else {
        for (var quote in quotes) {
          debugPrint(
            '  - ${quote.customerName}: ₩${quote.quotePrice} (${quote.status})',
          );
        }
      }

      setState(() {
        _quotes = quotes;
        _isLoading = false;
      });
    } catch (e) {
      debugPrint('❌ [SentQuotesTab] API 호출 실패: $e');
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('보낸 견적을 불러오는데 실패했습니다: $e')));
      }
    }
  }

  List<SentQuoteResponse> get _filteredQuotes {
    if (_statusFilter == 'all') return _quotes;

    return _quotes.where((quote) {
      if (_statusFilter == 'COMPLETED') {
        return quote.status == 'COMPLETED' ||
            quote.status == 'BALANCE_PAID' ||
            quote.status == 'MOVE_COMPLETED';
      }
      if (_statusFilter == 'SELECTED') {
        return quote.status == 'SELECTED' || quote.status == 'DEPOSIT_PAID';
      }
      return quote.status == _statusFilter;
    }).toList();
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    return Column(
      children: [
        // 필터 바
        Container(
          padding: const EdgeInsets.all(16),
          color: Theme.of(context).colorScheme.surface,
          child: SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                FilterChip(
                  label: const Text('전체'),
                  selected: _statusFilter == 'all',
                  onSelected: (_) => setState(() => _statusFilter = 'all'),
                ),
                const SizedBox(width: 8),
                FilterChip(
                  label: const Text('대기중'),
                  selected: _statusFilter == 'REQUESTED',
                  onSelected: (_) =>
                      setState(() => _statusFilter = 'REQUESTED'),
                ),
                const SizedBox(width: 8),
                FilterChip(
                  label: const Text('수락됨'),
                  selected: _statusFilter == 'SELECTED',
                  onSelected: (_) => setState(() => _statusFilter = 'SELECTED'),
                ),
                const SizedBox(width: 8),
                FilterChip(
                  label: const Text('완료됨'),
                  selected: _statusFilter == 'COMPLETED',
                  onSelected: (_) =>
                      setState(() => _statusFilter = 'COMPLETED'),
                ),
                const SizedBox(width: 8),
                FilterChip(
                  label: const Text('취소됨'),
                  selected: _statusFilter == 'CANCELED',
                  onSelected: (_) => setState(() => _statusFilter = 'CANCELED'),
                ),
              ],
            ),
          ),
        ),

        // 견적 목록
        Expanded(
          child: _filteredQuotes.isEmpty
              ? const Center(child: Text('보낸 견적이 없습니다'))
              : RefreshIndicator(
                  onRefresh: _fetchQuotes,
                  child: ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: _filteredQuotes.length,
                    itemBuilder: (context, index) {
                      final quote = _filteredQuotes[index];
                      return Card(
                        margin: const EdgeInsets.only(bottom: 16),
                        elevation: 2,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: InkWell(
                          onTap: () => _showQuoteDetailModal(quote),
                          borderRadius: BorderRadius.circular(12),
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                // 헤더
                                Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  children: [
                                    Expanded(
                                      child: Row(
                                        children: [
                                          const Icon(
                                            Icons.person,
                                            size: 20,
                                            color: Colors.grey,
                                          ),
                                          const SizedBox(width: 8),
                                          Expanded(
                                            child: Text(
                                              quote.customerName ?? '고객',
                                              style: const TextStyle(
                                                fontSize: 16,
                                                fontWeight: FontWeight.bold,
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                    _getStatusChip(quote.status),
                                  ],
                                ),
                                const SizedBox(height: 12),

                                // 견적 금액
                                Container(
                                  padding: const EdgeInsets.all(12),
                                  decoration: BoxDecoration(
                                    color: Colors.blue.withOpacity(0.1),
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: Row(
                                    children: [
                                      const Icon(
                                        Icons.attach_money,
                                        size: 20,
                                        color: Colors.blue,
                                      ),
                                      const SizedBox(width: 8),
                                      Text(
                                        '₩${quote.quotePrice?.toString().replaceAllMapped(RegExp(r'(\d)(?=(\d{3})+(?!\d))'), (Match m) => '${m[1]},')}',
                                        style: const TextStyle(
                                          fontSize: 18,
                                          fontWeight: FontWeight.bold,
                                          color: Colors.blue,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                const SizedBox(height: 12),

                                // 이사 정보
                                if (quote.fromAddress != null &&
                                    quote.toAddress != null) ...[
                                  Row(
                                    children: [
                                      const Icon(
                                        Icons.location_on,
                                        size: 20,
                                        color: Colors.grey,
                                      ),
                                      const SizedBox(width: 8),
                                      Expanded(
                                        child: Text(
                                          '${quote.fromAddress} → ${quote.toAddress}',
                                          style: const TextStyle(fontSize: 14),
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 8),
                                ],

                                // 이사 날짜
                                if (quote.moveDate != null) ...[
                                  Row(
                                    children: [
                                      const Icon(
                                        Icons.calendar_today,
                                        size: 20,
                                        color: Colors.grey,
                                      ),
                                      const SizedBox(width: 8),
                                      Text(
                                        quote.moveDate!,
                                        style: const TextStyle(fontSize: 14),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 8),
                                ],

                                // 견적 제출 시간
                                if (quote.quotedAtFormatted != null) ...[
                                  Row(
                                    children: [
                                      const Icon(
                                        Icons.access_time,
                                        size: 20,
                                        color: Colors.grey,
                                      ),
                                      const SizedBox(width: 8),
                                      Text(
                                        '제출: ${quote.quotedAtFormatted}',
                                        style: const TextStyle(
                                          fontSize: 12,
                                          color: Colors.grey,
                                        ),
                                      ),
                                    ],
                                  ),
                                ],

                                // 메시지
                                if (quote.vendorMessage != null &&
                                    quote.vendorMessage!.isNotEmpty) ...[
                                  const SizedBox(height: 12),
                                  const Divider(),
                                  const Text(
                                    '전달 메시지',
                                    style: TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.bold,
                                      color: Colors.grey,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    quote.vendorMessage!,
                                    style: const TextStyle(fontSize: 14),
                                  ),
                                ],

                                // 이사 완료 버튼 (DEPOSIT_PAID 상태일 때만 표시)
                                if (quote.status == 'DEPOSIT_PAID') ...[
                                  const SizedBox(height: 16),
                                  const Divider(),
                                  const SizedBox(height: 8),
                                  CompletionButton(
                                    estimateId: quote.estimateRequestId ?? '',
                                    status: quote.status ?? '',
                                    onCompleted: () {
                                      // 완료 후 목록 새로고침
                                      _fetchQuotes();
                                    },
                                  ),
                                ],
                              ],
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                ),
        ),
      ],
    );
  }

  void _showQuoteDetailModal(SentQuoteResponse quote) {
    showDialog(
      context: context,
      builder: (context) => Dialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        child: Container(
          constraints: const BoxConstraints(maxWidth: 600),
          padding: const EdgeInsets.all(24),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // 헤더
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      '견적 요청 상세',
                      style: TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    IconButton(
                      onPressed: () => Navigator.pop(context),
                      icon: const Icon(Icons.close),
                      style: IconButton.styleFrom(
                        backgroundColor: Colors.grey[100],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),

                // 상태 칩
                _getStatusChip(quote.status),
                const SizedBox(height: 16),

                // 고객 정보
                _buildInfoRow('고객명', quote.customerName ?? '-'),
                const Divider(height: 24),

                // 이사 정보
                _buildInfoRow('출발지', quote.fromAddress ?? '-'),
                _buildInfoRow('도착지', quote.toAddress ?? '-'),
                _buildInfoRow('이사 날짜', quote.moveDate ?? '-'),
                const Divider(height: 24),

                // 견적 정보
                _buildInfoRow(
                  '견적 금액',
                  '₩${quote.quotePrice?.toString().replaceAllMapped(RegExp(r'(\d)(?=(\d{3})+(?!\d))'), (Match m) => '${m[1]},')}',
                ),
                _buildInfoRow('예상 소요 시간', quote.estimatedDuration ?? '-'),
                _buildInfoRow('견적 제출 시간', quote.quotedAtFormatted ?? '-'),
                const Divider(height: 24),

                // 전달 메시지
                if (quote.vendorMessage != null &&
                    quote.vendorMessage!.isNotEmpty) ...[
                  const Text(
                    '전달 메시지',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.grey[100],
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(quote.vendorMessage!),
                  ),
                  const SizedBox(height: 16),
                ],

                // 이사 완료 버튼 (DEPOSIT_PAID 상태일 때만 표시)
                if (quote.status == 'DEPOSIT_PAID') ...[
                  const Divider(height: 24),
                  CompletionButton(
                    estimateId: quote.estimateRequestId ?? '',
                    status: quote.status ?? '',
                    onCompleted: () {
                      Navigator.pop(context); // 모달 닫기
                      _fetchQuotes(); // 목록 새로고침
                    },
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(
              label,
              style: TextStyle(
                fontSize: 14,
                color: Colors.grey[600],
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600),
            ),
          ),
        ],
      ),
    );
  }

  Widget _getStatusChip(String? status) {
    if (status == null) {
      return const SizedBox.shrink();
    }

    Color color;
    String text;

    switch (status) {
      case 'REQUESTED':
      case 'IN_PROGRESS':
        color = Colors.orange;
        text = '대기중';
        break;
      case 'SELECTED':
        color = Colors.green;
        text = '수락됨';
        break;
      case 'DEPOSIT_PAID':
        color = Colors.blue;
        text = '선입금 완료';
        break;
      case 'MOVE_COMPLETED':
        color = Colors.purple;
        text = '이사 완료';
        break;
      case 'BALANCE_PAID':
      case 'COMPLETED':
        color = Colors.green;
        text = '완료됨';
        break;
      case 'CANCELED':
        color = Colors.red;
        text = '취소됨';
        break;
      default:
        color = Colors.grey;
        text = status;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Text(
        text,
        style: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.bold,
          color: color,
        ),
      ),
    );
  }
}
