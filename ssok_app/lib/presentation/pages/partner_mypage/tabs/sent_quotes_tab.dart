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
  String _statusFilter = 'all'; // 'all', 'PENDING', 'ACCEPTED', 'REJECTED'

  @override
  void initState() {
    super.initState();
    _vendorService = VendorService(DioClient());
    _fetchQuotes();
  }

  Future<void> _fetchQuotes() async {
    setState(() => _isLoading = true);

    try {
      final quotes = await _vendorService.getMySentQuotes();
      setState(() {
        _quotes = quotes;
        _isLoading = false;
      });
    } catch (e) {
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
          child: Wrap(
            spacing: 8,
            children: [
              FilterChip(
                label: const Text('전체'),
                selected: _statusFilter == 'all',
                onSelected: (_) => setState(() => _statusFilter = 'all'),
              ),
              FilterChip(
                label: const Text('대기중'),
                selected: _statusFilter == 'PENDING',
                onSelected: (_) => setState(() => _statusFilter = 'PENDING'),
              ),
              FilterChip(
                label: const Text('수락됨'),
                selected: _statusFilter == 'ACCEPTED',
                onSelected: (_) => setState(() => _statusFilter = 'ACCEPTED'),
              ),
              FilterChip(
                label: const Text('거절됨'),
                selected: _statusFilter == 'REJECTED',
                onSelected: (_) => setState(() => _statusFilter = 'REJECTED'),
              ),
            ],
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
                        child: ListTile(
                          title: Text(quote.userName),
                          subtitle: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const SizedBox(height: 4),
                              Text('금액: ₩${quote.estimatedPrice}'),
                              if (quote.origin != null && quote.destination != null)
                                Text('${quote.origin} → ${quote.destination}'),
                              const SizedBox(height: 4),
                              _getStatusChip(quote.status),
                            ],
                          ),
                          isThreeLine: true,
                        ),
                      );
                    },
                  ),
                ),
        ),
      ],
    );
  }

  Widget _getStatusChip(String status) {
    Color color;
    String text;

    switch (status) {
      case 'PENDING':
        color = Colors.orange;
        text = '대기중';
        break;
      case 'ACCEPTED':
        color = Colors.green;
        text = '수락됨';
        break;
      case 'REJECTED':
        color = Colors.red;
        text = '거절됨';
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
