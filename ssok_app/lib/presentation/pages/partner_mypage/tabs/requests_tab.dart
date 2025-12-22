import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../../../data/repositories/vendor_service.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../data/models/vendor.dart';
import '../../../../core/theme/app_colors.dart';
import '../widgets/completion_button.dart';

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
  String _statusFilter =
      'all'; // 'all', 'REQUESTED', 'IN_PROGRESS', 'COMPLETED', 'SELECTED', 'CANCELED'

  // 확장된 카드 추적
  String? _expandedRequestId;

  // 견적 폼 컨트롤러들 (카드별로 관리)
  final Map<String, TextEditingController> _priceControllers = {};
  final Map<String, TextEditingController> _messageControllers = {};
  final Map<String, TextEditingController> _durationControllers = {};
  final Map<String, TextEditingController> _timeControllers = {};
  final Map<String, bool> _submittingStates = {};

  @override
  void initState() {
    super.initState();
    _vendorService = VendorService(DioClient());
    _fetchRequests();
  }

  @override
  void dispose() {
    // 컨트롤러들 정리
    for (var controller in _priceControllers.values) {
      controller.dispose();
    }
    for (var controller in _messageControllers.values) {
      controller.dispose();
    }
    for (var controller in _durationControllers.values) {
      controller.dispose();
    }
    for (var controller in _timeControllers.values) {
      controller.dispose();
    }
    super.dispose();
  }

  TextEditingController _getPriceController(String id) {
    if (!_priceControllers.containsKey(id)) {
      _priceControllers[id] = TextEditingController();
    }
    return _priceControllers[id]!;
  }

  TextEditingController _getMessageController(String id) {
    if (!_messageControllers.containsKey(id)) {
      _messageControllers[id] = TextEditingController(
        text: '안전하고 신속하게 이사 작업을 진행하겠습니다.',
      );
    }
    return _messageControllers[id]!;
  }

  TextEditingController _getDurationController(String id) {
    if (!_durationControllers.containsKey(id)) {
      _durationControllers[id] = TextEditingController();
    }
    return _durationControllers[id]!;
  }

  TextEditingController _getTimeController(String id) {
    if (!_timeControllers.containsKey(id)) {
      _timeControllers[id] = TextEditingController();
    }
    return _timeControllers[id]!;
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
          print(
            '  - ${req.requestMethod}: ${req.customerName} (${req.status})',
          );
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
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text('견적 요청을 불러오는데 실패했습니다: $e')));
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

  Future<void> _submitQuote(VendorEstimateListResponse request) async {
    final priceText = _getPriceController(request.id!).text;

    if (priceText.isEmpty) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(const SnackBar(content: Text('견적 금액을 입력해주세요')));
      return;
    }

    final price = int.tryParse(priceText.replaceAll(',', ''));
    if (price == null || price <= 0) {
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(const SnackBar(content: Text('올바른 금액을 입력해주세요')));
      return;
    }

    setState(() {
      _submittingStates[request.id!] = true;
    });

    try {
      final quoteRequest = VendorQuoteSubmitRequest(
        requestId: request.id!,
        quotePrice: price,
        vendorMessage: _getMessageController(request.id!).text.isNotEmpty
            ? _getMessageController(request.id!).text
            : null,
        estimatedDuration: _getDurationController(request.id!).text.isNotEmpty
            ? _getDurationController(request.id!).text
            : null,
        availableTime: _getTimeController(request.id!).text.isNotEmpty
            ? _getTimeController(request.id!).text
            : null,
      );

      print('📤 [RequestsTab] 견적 제출 중: ${request.id} - ₩$price');
      print('  - 예상 소요 시간: ${quoteRequest.estimatedDuration}');
      print('  - 작업 시작 시간: ${quoteRequest.availableTime}');

      await _vendorService.submitQuote(quoteRequest);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('견적이 성공적으로 제출되었습니다!'),
            backgroundColor: Colors.green,
          ),
        );

        // 폼 초기화
        _getPriceController(request.id!).clear();
        _getMessageController(request.id!).text = '안전하고 신속하게 이사 작업을 진행하겠습니다.';
        _getDurationController(request.id!).clear();
        _getTimeController(request.id!).clear();

        // 카드 접기
        setState(() {
          _expandedRequestId = null;
        });

        // 목록 새로고침
        await _fetchRequests();
      }
    } catch (e) {
      print('❌ [RequestsTab] 견적 제출 실패: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('견적 제출 실패: $e'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) {
        setState(() {
          _submittingStates[request.id!] = false;
        });
      }
    }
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
          child: Row(
            children: [
              // 요청 타입 드롭다운
              Expanded(
                child: DropdownButtonFormField<String>(
                  value: _typeFilter,
                  decoration: InputDecoration(
                    labelText: '타입',
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                    contentPadding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 8,
                    ),
                  ),
                  items: const [
                    DropdownMenuItem(value: 'all', child: Text('전체')),
                    DropdownMenuItem(value: 'AUCTION', child: Text('역경매')),
                    DropdownMenuItem(value: 'DIRECT', child: Text('직접 요청')),
                  ],
                  onChanged: (value) {
                    if (value != null) {
                      setState(() => _typeFilter = value);
                    }
                  },
                ),
              ),
              const SizedBox(width: 12),
              // 상태 드롭다운
              Expanded(
                child: DropdownButtonFormField<String>(
                  value: _statusFilter,
                  decoration: InputDecoration(
                    labelText: '상태',
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                    contentPadding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 8,
                    ),
                  ),
                  items: const [
                    DropdownMenuItem(value: 'all', child: Text('전체')),
                    DropdownMenuItem(value: 'REQUESTED', child: Text('요청됨')),
                    DropdownMenuItem(value: 'IN_PROGRESS', child: Text('진행중')),
                    DropdownMenuItem(value: 'COMPLETED', child: Text('완료됨')),
                    DropdownMenuItem(value: 'SELECTED', child: Text('낙찰됨')),
                    DropdownMenuItem(value: 'CANCELED', child: Text('취소됨')),
                  ],
                  onChanged: (value) {
                    if (value != null) {
                      setState(() => _statusFilter = value);
                    }
                  },
                ),
              ),
            ],
          ),
        ),

        // 견적 요청 목록
        Expanded(
          child: _filteredRequests.isEmpty
              ? const Center(child: Text('조건에 맞는 견적 요청이 없습니다'))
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
    final isExpanded = _expandedRequestId == request.id;
    final isSubmitting = _submittingStates[request.id] ?? false;
    final canSubmitQuote = request.status == 'REQUESTED';

    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      elevation: isExpanded ? 4 : 1,
      child: Column(
        children: [
          // 카드 헤더 (항상 표시)
          InkWell(
            onTap: canSubmitQuote
                ? () {
                    setState(() {
                      _expandedRequestId = isExpanded ? null : request.id;
                    });
                  }
                : null,
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // 타입 뱃지와 상태
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 6,
                        ),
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
                      Row(
                        children: [
                          _getStatusChip(request.status),
                          if (canSubmitQuote) ...[
                            const SizedBox(width: 8),
                            Icon(
                              isExpanded
                                  ? Icons.keyboard_arrow_up
                                  : Icons.keyboard_arrow_down,
                              color: AppColors.primary,
                            ),
                          ],
                        ],
                      ),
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

                  // 이사 정보 요약
                  if (request.fromAddress != null && request.toAddress != null)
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
                            '${request.fromAddress} → ${request.toAddress}',
                            style: const TextStyle(fontSize: 14),
                          ),
                        ),
                      ],
                    ),
                  if (request.moveDate != null) ...[
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        const Icon(
                          Icons.calendar_today,
                          size: 20,
                          color: Colors.grey,
                        ),
                        const SizedBox(width: 8),
                        Text(
                          request.moveDate!,
                          style: const TextStyle(fontSize: 14),
                        ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
          ),

          // 확장된 내용 (견적 제출 폼)
          if (isExpanded && canSubmitQuote)
            Container(
              decoration: BoxDecoration(
                color: Colors.grey[50],
                border: Border(top: BorderSide(color: Colors.grey[300]!)),
              ),
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // 상세 정보
                  if (request.moveType != null) ...[
                    _buildDetailRow(Icons.home, '이사 유형', request.moveType!),
                    const SizedBox(height: 8),
                  ],
                  if (request.additionalRequests != null &&
                      request.additionalRequests!.isNotEmpty) ...[
                    _buildDetailRow(
                      Icons.notes,
                      '특별 요청사항',
                      request.additionalRequests!,
                    ),
                    const SizedBox(height: 8),
                  ],

                  const Divider(height: 24),

                  const Text(
                    '견적 제출',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 16),

                  // 견적 금액 입력
                  TextField(
                    controller: _getPriceController(request.id!),
                    keyboardType: TextInputType.number,
                    inputFormatters: [
                      FilteringTextInputFormatter.digitsOnly,
                      _ThousandsSeparatorInputFormatter(),
                    ],
                    decoration: InputDecoration(
                      labelText: '견적 금액 *',
                      prefixText: '₩ ',
                      hintText: '예: 500,000',
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(8),
                      ),
                      filled: true,
                      fillColor: Colors.white,
                    ),
                  ),
                  const SizedBox(height: 16),

                  // 예상 소요 시간
                  DropdownButtonFormField<String>(
                    value: _getDurationController(request.id!).text.isEmpty
                        ? null
                        : _getDurationController(request.id!).text,
                    decoration: InputDecoration(
                      labelText: '예상 소요 시간',
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(8),
                      ),
                      filled: true,
                      fillColor: Colors.white,
                    ),
                    items: const [
                      DropdownMenuItem(value: '2-3시간', child: Text('2-3시간')),
                      DropdownMenuItem(value: '3-4시간', child: Text('3-4시간')),
                      DropdownMenuItem(value: '4-5시간', child: Text('4-5시간')),
                      DropdownMenuItem(value: '5-6시간', child: Text('5-6시간')),
                      DropdownMenuItem(value: '종일', child: Text('종일')),
                      DropdownMenuItem(value: '협의', child: Text('협의')),
                    ],
                    onChanged: (value) {
                      if (value != null) {
                        setState(() {
                          _getDurationController(request.id!).text = value;
                        });
                      }
                    },
                  ),
                  const SizedBox(height: 16),

                  // 작업 시작 가능 시간
                  DropdownButtonFormField<String>(
                    value: _getTimeController(request.id!).text.isEmpty
                        ? null
                        : _getTimeController(request.id!).text,
                    decoration: InputDecoration(
                      labelText: '작업 시작 가능 시간',
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(8),
                      ),
                      filled: true,
                      fillColor: Colors.white,
                    ),
                    items: const [
                      DropdownMenuItem(value: '08:00', child: Text('오전 08:00')),
                      DropdownMenuItem(value: '09:00', child: Text('오전 09:00')),
                      DropdownMenuItem(value: '10:00', child: Text('오전 10:00')),
                      DropdownMenuItem(value: '11:00', child: Text('오전 11:00')),
                      DropdownMenuItem(value: '12:00', child: Text('오후 12:00')),
                      DropdownMenuItem(value: '13:00', child: Text('오후 01:00')),
                      DropdownMenuItem(value: '14:00', child: Text('오후 02:00')),
                      DropdownMenuItem(value: '15:00', child: Text('오후 03:00')),
                      DropdownMenuItem(
                        value: 'flexible',
                        child: Text('시간 협의 가능'),
                      ),
                    ],
                    onChanged: (value) {
                      if (value != null) {
                        setState(() {
                          _getTimeController(request.id!).text = value;
                        });
                      }
                    },
                  ),
                  const SizedBox(height: 16),

                  // 파트너 코멘트
                  TextField(
                    controller: _getMessageController(request.id!),
                    maxLines: 3,
                    keyboardType: TextInputType.multiline,
                    textInputAction: TextInputAction.newline,
                    decoration: InputDecoration(
                      labelText: '파트너 코멘트 (선택)',
                      hintText: '고객님께 전달할 특별한 메시지나 강점을 어필해보세요',
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(8),
                      ),
                      filled: true,
                      fillColor: Colors.white,
                    ),
                  ),
                  const SizedBox(height: 24),

                  // 제출 버튼
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: isSubmitting
                              ? null
                              : () {
                                  setState(() {
                                    _expandedRequestId = null;
                                  });
                                },
                          child: const Text('취소'),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        flex: 2,
                        child: ElevatedButton.icon(
                          onPressed: isSubmitting
                              ? null
                              : () => _submitQuote(request),
                          icon: isSubmitting
                              ? const SizedBox(
                                  width: 16,
                                  height: 16,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                    color: Colors.white,
                                  ),
                                )
                              : const Icon(Icons.send),
                          label: Text(isSubmitting ? '제출 중...' : '견적 제출'),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.primary,
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(vertical: 12),
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),

          // 견적 제출 완료 상태 표시
          if (!canSubmitQuote)
            Container(
              padding: const EdgeInsets.all(12),
              margin: const EdgeInsets.fromLTRB(16, 0, 16, 16),
              decoration: BoxDecoration(
                color: AppColors.primary.withOpacity(0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Row(
                children: [
                  Icon(Icons.check_circle, color: AppColors.primary, size: 20),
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

          // 이사 완료 버튼 (DEPOSIT_PAID 상태일 때만 표시)
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
            child: CompletionButton(
              estimateId: request.id ?? '',
              status: request.status ?? '',
              onCompleted: () {
                // 완료 후 목록 새로고침
                _fetchRequests();
              },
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
              Text(value, style: const TextStyle(fontSize: 14)),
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

/// 천 단위 구분 기호 입력 포맷터
class _ThousandsSeparatorInputFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue oldValue,
    TextEditingValue newValue,
  ) {
    if (newValue.text.isEmpty) {
      return newValue;
    }

    final number = int.tryParse(newValue.text.replaceAll(',', ''));
    if (number == null) {
      return oldValue;
    }

    final formatted = number.toString().replaceAllMapped(
      RegExp(r'(\d)(?=(\d{3})+(?!\d))'),
      (Match m) => '${m[1]},',
    );

    return TextEditingValue(
      text: formatted,
      selection: TextSelection.collapsed(offset: formatted.length),
    );
  }
}
