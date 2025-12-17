import 'package:flutter/material.dart';
import '../../../../data/repositories/vendor_service.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../data/models/vendor.dart';
import '../../../../core/theme/app_colors.dart';

/// 파트너 견적 요청 관리 탭
/// 웹: src/app/partnerMyPage/components/PartnerRequests.tsx
class PartnerRequestsTab extends StatefulWidget {
  const PartnerRequestsTab({super.key});

  @override
  State<PartnerRequestsTab> createState() => _PartnerRequestsTabState();
}

class _PartnerRequestsTabState extends State<PartnerRequestsTab> {
  late VendorService _vendorService;
  List<VendorEstimateListResponse> _requests = [];
  bool _isLoading = true;
  String _typeFilter = 'all'; // 'all', 'AUCTION', 'DIRECT'
  String _statusFilter = 'all'; // 'all', 'REQUESTED', 'IN_PROGRESS', 'COMPLETED', 'SELECTED', 'CANCELED'

  @override
  void initState() {
    super.initState();
    _vendorService = VendorService(DioClient());
    _fetchRequests();
  }

  Future<void> _fetchRequests() async {
    setState(() => _isLoading = true);

    try {
      print('📋 [RequestsTab] API 호출 시작...');
      final requests = await _vendorService.getVendorEstimates();
      print('📋 [RequestsTab] 받은 견적 요청 개수: ${requests.length}');

      if (requests.isEmpty) {
        print('⚠️ [RequestsTab] 견적 요청이 비어있습니다');
      } else {
        for (var req in requests) {
          print('  - ${req.requestMethod}: ${req.customerName} (${req.status})');
        }
      }

      setState(() {
        _requests = requests;
        _isLoading = false;
      });
    } catch (e) {
      print('❌ [RequestsTab] API 호출 실패: $e');
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('견적 요청을 불러오는데 실패했습니다: $e')),
        );
      }
    }
  }

  List<VendorEstimateListResponse> get _filteredRequests {
    return _requests.where((request) {
      if (_typeFilter != 'all' && request.requestMethod != _typeFilter) {
        return false;
      }
      if (_statusFilter != 'all' && request.status != _statusFilter) {
        return false;
      }
      return true;
    }).toList();
  }

  void _showQuoteDialog(VendorEstimateListResponse request) {
    final priceController = TextEditingController();
    final descriptionController = TextEditingController();

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('견적 제출'),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: priceController,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(
                  labelText: '견적 금액 (원)',
                  prefixText: '₩ ',
                ),
              ),
              const SizedBox(height: 16),
              TextField(
                controller: descriptionController,
                maxLines: 3,
                decoration: const InputDecoration(
                  labelText: '설명 (선택사항)',
                  hintText: '견적에 대한 추가 설명을 입력하세요',
                ),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('취소'),
          ),
          ElevatedButton(
            onPressed: () async {
              if (priceController.text.isEmpty) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('견적 금액을 입력해주세요')),
                );
                return;
              }

              try {
                final quoteRequest = VendorQuoteSubmitRequest(
                  estimateRequestId: request.id,
                  estimatedPrice: int.parse(priceController.text),
                  description: descriptionController.text.isEmpty
                      ? null
                      : descriptionController.text,
                );

                await _vendorService.submitQuote(quoteRequest);

                if (mounted) {
                  Navigator.pop(context);
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('견적이 제출되었습니다')),
                  );
                  _fetchRequests();
                }
              } catch (e) {
                if (mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('견적 제출 실패: $e')),
                  );
                }
              }
            },
            child: const Text('제출'),
          ),
        ],
      ),
    );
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
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // 요청 타입 필터
              Row(
                children: [
                  const Text('타입: ',
                      style: TextStyle(fontWeight: FontWeight.bold)),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Wrap(
                      spacing: 8,
                      children: [
                        FilterChip(
                          label: const Text('전체'),
                          selected: _typeFilter == 'all',
                          onSelected: (_) {
                            setState(() => _typeFilter = 'all');
                          },
                        ),
                        FilterChip(
                          label: const Text('역경매'),
                          selected: _typeFilter == 'AUCTION',
                          onSelected: (_) {
                            setState(() => _typeFilter = 'AUCTION');
                          },
                        ),
                        FilterChip(
                          label: const Text('직접 요청'),
                          selected: _typeFilter == 'DIRECT',
                          onSelected: (_) {
                            setState(() => _typeFilter = 'DIRECT');
                          },
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              // 상태 필터
              Row(
                children: [
                  const Text('상태: ',
                      style: TextStyle(fontWeight: FontWeight.bold)),
                  const SizedBox(width: 8),
                  Expanded(
                    child: SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: [
                          FilterChip(
                            label: const Text('전체'),
                            selected: _statusFilter == 'all',
                            onSelected: (_) {
                              setState(() => _statusFilter = 'all');
                            },
                          ),
                          const SizedBox(width: 8),
                          FilterChip(
                            label: const Text('요청됨'),
                            selected: _statusFilter == 'REQUESTED',
                            onSelected: (_) {
                              setState(() => _statusFilter = 'REQUESTED');
                            },
                          ),
                          const SizedBox(width: 8),
                          FilterChip(
                            label: const Text('진행중'),
                            selected: _statusFilter == 'IN_PROGRESS',
                            onSelected: (_) {
                              setState(() => _statusFilter = 'IN_PROGRESS');
                            },
                          ),
                          const SizedBox(width: 8),
                          FilterChip(
                            label: const Text('완료됨'),
                            selected: _statusFilter == 'COMPLETED',
                            onSelected: (_) {
                              setState(() => _statusFilter = 'COMPLETED');
                            },
                          ),
                          const SizedBox(width: 8),
                          FilterChip(
                            label: const Text('낙찰됨'),
                            selected: _statusFilter == 'SELECTED',
                            onSelected: (_) {
                              setState(() => _statusFilter = 'SELECTED');
                            },
                          ),
                          const SizedBox(width: 8),
                          FilterChip(
                            label: const Text('취소됨'),
                            selected: _statusFilter == 'CANCELED',
                            onSelected: (_) {
                              setState(() => _statusFilter = 'CANCELED');
                            },
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),

        // 견적 요청 목록
        Expanded(
          child: _filteredRequests.isEmpty
              ? const Center(
                  child: Text('조건에 맞는 견적 요청이 없습니다'),
                )
              : RefreshIndicator(
                  onRefresh: _fetchRequests,
                  child: ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: _filteredRequests.length,
                    itemBuilder: (context, index) {
                      final request = _filteredRequests[index];
                      return _buildRequestCard(request);
                    },
                  ),
                ),
        ),
      ],
    );
  }

  Widget _buildRequestCard(VendorEstimateListResponse request) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 헤더 (타입 뱃지, 상태)
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: request.requestMethod == 'AUCTION'
                        ? Colors.blue.withOpacity(0.1)
                        : Colors.green.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    request.requestMethod == 'AUCTION' ? '역경매' : '직접 요청',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      color: request.requestMethod == 'AUCTION'
                          ? Colors.blue
                          : Colors.green,
                    ),
                  ),
                ),
                _getStatusChip(request.status),
              ],
            ),
            const SizedBox(height: 12),

            // 고객 정보
            Row(
              children: [
                const Icon(Icons.person, size: 20, color: Colors.grey),
                const SizedBox(width: 8),
                Text(
                  request.customerName ?? '고객',
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),

            // 이사 정보
            if (request.fromAddress != null && request.toAddress != null) ...[
              Row(
                children: [
                  const Icon(Icons.location_on, size: 20, color: Colors.grey),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text('${request.fromAddress} → ${request.toAddress}'),
                  ),
                ],
              ),
              const SizedBox(height: 8),
            ],

            if (request.moveDate != null) ...[
              Row(
                children: [
                  const Icon(Icons.calendar_today, size: 20, color: Colors.grey),
                  const SizedBox(width: 8),
                  Text(request.moveDate!),
                ],
              ),
              const SizedBox(height: 8),
            ],

            if (request.moveType != null) ...[
              Row(
                children: [
                  const Icon(Icons.home, size: 20, color: Colors.grey),
                  const SizedBox(width: 8),
                  Text(request.moveType!),
                ],
              ),
              const SizedBox(height: 8),
            ],

            // 특별 요청사항
            if (request.additionalRequests != null &&
                request.additionalRequests!.isNotEmpty) ...[
              const Divider(),
              const Text(
                '특별 요청사항',
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.bold,
                  color: Colors.grey,
                ),
              ),
              const SizedBox(height: 4),
              Text(request.additionalRequests!),
              const SizedBox(height: 8),
            ],

            // 견적 제출 버튼
            const SizedBox(height: 12),
            if (request.status == 'PENDING') ...[
              const SizedBox(height: 12),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  onPressed: () => _showQuoteDialog(request),
                  icon: const Icon(Icons.send),
                  label: const Text('견적 제출하기'),
                ),
              ),
            ] else ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AppColors.primary.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Row(
                  children: [
                    Icon(Icons.check_circle,
                        color: AppColors.primary, size: 20),
                    SizedBox(width: 8),
                    Text(
                      '견적을 제출했습니다',
                      style: TextStyle(
                        color: AppColors.primary,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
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
        color = Colors.orange;
        text = '요청됨';
        break;
      case 'IN_PROGRESS':
        color = Colors.blue;
        text = '진행중';
        break;
      case 'COMPLETED':
        color = Colors.green;
        text = '완료됨';
        break;
      case 'SELECTED':
        color = Colors.purple;
        text = '낙찰됨';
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
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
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
