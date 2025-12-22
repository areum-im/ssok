import 'package:flutter/material.dart';
import '../../../../data/repositories/vendor_service.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../data/models/vendor.dart';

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
  String _statusFilter = 'all'; // 'all', 'REQUESTED', 'SELECTED', 'COMPLETED', 'CANCELED'

  // 확장된 카드 추적
  String? _expandedQuoteId;

  @override
  void initState() {
    super.initState();
    _vendorService = VendorService(DioClient());
    _fetchQuotes();
  }

  Future<void> _fetchQuotes() async {
    setState(() => _isLoading = true);

    try {
      print('📤 [SentQuotesTab] API 호출 시작...');
      final quotes = await _vendorService.getMySentQuotes();
      print('📤 [SentQuotesTab] 보낸 견적 개수: ${quotes.length}');

      if (quotes.isEmpty) {
        print('⚠️ [SentQuotesTab] 보낸 견적이 비어있습니다');
      } else {
        for (var quote in quotes) {
          print('  - ${quote.customerName}: ₩${quote.quotePrice} (${quote.status})');
        }
      }

      setState(() {
        _quotes = quotes;
        _isLoading = false;
      });
    } catch (e) {
      print('❌ [SentQuotesTab] API 호출 실패: $e');
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('보낸 견적을 불러오는데 실패했습니다: $e')),
        );
      }
    }
  }

  List<SentQuoteResponse> get _filteredQuotes {
    if (_statusFilter == 'all') return _quotes;
    return _quotes.where((quote) => quote.status == _statusFilter).toList();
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
          child: DropdownButtonFormField<String>(
            value: _statusFilter,
            decoration: InputDecoration(
              labelText: '상태',
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(8),
              ),
              contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            ),
            items: const [
              DropdownMenuItem(value: 'all', child: Text('전체')),
              DropdownMenuItem(value: 'REQUESTED', child: Text('대기중')),
              DropdownMenuItem(value: 'SELECTED', child: Text('수락됨')),
              DropdownMenuItem(value: 'COMPLETED', child: Text('완료됨')),
              DropdownMenuItem(value: 'CANCELED', child: Text('취소됨')),
            ],
            onChanged: (value) {
              if (value != null) {
                setState(() => _statusFilter = value);
              }
            },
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
                      return _buildQuoteCard(quote);
                    },
                  ),
                ),
        ),
      ],
    );
  }

  Widget _buildQuoteCard(SentQuoteResponse quote) {
    final isExpanded = _expandedQuoteId == quote.quoteId;

    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      elevation: isExpanded ? 4 : 1,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        children: [
          // 카드 헤더 (항상 표시)
          InkWell(
            onTap: () {
              setState(() {
                _expandedQuoteId = isExpanded ? null : quote.quoteId;
              });
            },
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // 헤더: 고객명과 상태
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Row(
                          children: [
                            const Icon(Icons.person, size: 20, color: Colors.grey),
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
                      Row(
                        children: [
                          _getStatusChip(quote.status),
                          const SizedBox(width: 8),
                          Icon(
                            isExpanded
                                ? Icons.keyboard_arrow_up
                                : Icons.keyboard_arrow_down,
                            color: Colors.grey,
                          ),
                        ],
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),

                  // 견적 금액 (강조)
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.blue.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.attach_money, size: 20, color: Colors.blue),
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
                  const SizedBox(height: 8),

                  // 간단한 정보 미리보기
                  if (quote.moveDate != null)
                    Row(
                      children: [
                        const Icon(Icons.calendar_today, size: 16, color: Colors.grey),
                        const SizedBox(width: 8),
                        Text(
                          quote.moveDate!,
                          style: const TextStyle(fontSize: 14, color: Colors.grey),
                        ),
                      ],
                    ),
                ],
              ),
            ),
          ),

          // 확장된 상세 정보
          if (isExpanded)
            Container(
              decoration: BoxDecoration(
                color: Colors.grey[50],
                border: Border(
                  top: BorderSide(color: Colors.grey[300]!),
                ),
              ),
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // 이사 정보
                  if (quote.fromAddress != null && quote.toAddress != null) ...[
                    _buildDetailRow(
                      Icons.location_on,
                      '이사 경로',
                      '${quote.fromAddress} → ${quote.toAddress}',
                    ),
                    const SizedBox(height: 12),
                  ],

                  // 이사 유형
                  if (quote.moveType != null) ...[
                    _buildDetailRow(Icons.home, '이사 유형', quote.moveType!),
                    const SizedBox(height: 12),
                  ],

                  // 도면명
                  if (quote.layoutName != null) ...[
                    _buildDetailRow(Icons.layers, '도면', quote.layoutName!),
                    const SizedBox(height: 12),
                  ],

                  // 견적 제출 시간
                  if (quote.quotedAtFormatted != null) ...[
                    _buildDetailRow(
                      Icons.access_time,
                      '제출 시간',
                      quote.quotedAtFormatted!,
                    ),
                    const SizedBox(height: 12),
                  ],

                  // 전달 메시지
                  if (quote.vendorMessage != null && quote.vendorMessage!.isNotEmpty) ...[
                    const Divider(height: 24),
                    const Text(
                      '전달 메시지',
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: Colors.grey[300]!),
                      ),
                      child: Text(
                        quote.vendorMessage!,
                        style: const TextStyle(fontSize: 14),
                      ),
                    ),
                  ],
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildDetailRow(IconData icon, String label, String value) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 20, color: Colors.grey),
        const SizedBox(width: 8),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: const TextStyle(
                  fontSize: 12,
                  color: Colors.grey,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                value,
                style: const TextStyle(fontSize: 14),
              ),
            ],
          ),
        ),
      ],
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
      case 'COMPLETED':
        color = Colors.blue;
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
        style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: color),
      ),
    );
  }
}
