import 'package:flutter/material.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../data/repositories/estimate_service.dart';

/// 견적 요청 탭
class EstimateRequestsTab extends StatefulWidget {
  const EstimateRequestsTab({super.key});

  @override
  State<EstimateRequestsTab> createState() => _EstimateRequestsTabState();
}

class _EstimateRequestsTabState extends State<EstimateRequestsTab> {
  final EstimateService _estimateService = EstimateService(DioClient());
  List<Map<String, dynamic>> _requests = [];
  bool _isLoading = true;
  String? _selectedStatus; // null = 전체

  @override
  void initState() {
    super.initState();
    _fetchRequests();
  }

  Future<void> _fetchRequests() async {
    try {
      setState(() => _isLoading = true);
      final requests = await _estimateService.getMyEstimateRequests();
      if (mounted) {
        setState(() {
          _requests = requests;
          _isLoading = false;
        });
      }
    } catch (e) {
      debugPrint('견적 요청 목록 조회 실패: $e');
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  List<Map<String, dynamic>> get _filteredRequests {
    if (_selectedStatus == null) {
      return _requests;
    }
    // 대기중은 REQUESTED와 PENDING 모두 포함
    if (_selectedStatus == 'REQUESTED') {
      return _requests
          .where((r) => r['status'] == 'REQUESTED' || r['status'] == 'PENDING')
          .toList();
    }
    return _requests.where((r) => r['status'] == _selectedStatus).toList();
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    return Column(
      children: [
        // 필터 드롭다운
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          child: Row(
            children: [
              Icon(Icons.filter_list, color: Colors.grey[600], size: 20),
              const SizedBox(width: 8),
              Text(
                '상태:',
                style: TextStyle(
                  fontSize: 14,
                  color: Colors.grey[700],
                  fontWeight: FontWeight.w500,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  decoration: BoxDecoration(
                    border: Border.all(color: Colors.grey[300]!),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: DropdownButtonHideUnderline(
                    child: DropdownButton<String?>(
                      value: _selectedStatus,
                      isExpanded: true,
                      icon: const Icon(Icons.arrow_drop_down),
                      items: [
                        DropdownMenuItem(
                          value: null,
                          child: Text('전체 (${_requests.length})'),
                        ),
                        DropdownMenuItem(
                          value: 'REQUESTED',
                          child: Text(
                            '대기중 (${_requests.where((r) => r['status'] == 'REQUESTED' || r['status'] == 'PENDING').length})',
                          ),
                        ),
                        DropdownMenuItem(
                          value: 'SELECTED',
                          child: Text(
                            '선택완료 (${_requests.where((r) => r['status'] == 'SELECTED').length})',
                          ),
                        ),
                        DropdownMenuItem(
                          value: 'COMPLETED',
                          child: Text(
                            '완료 (${_requests.where((r) => r['status'] == 'COMPLETED').length})',
                          ),
                        ),
                        DropdownMenuItem(
                          value: 'CANCELED',
                          child: Text(
                            '취소됨 (${_requests.where((r) => r['status'] == 'CANCELED').length})',
                          ),
                        ),
                      ],
                      onChanged: (value) {
                        setState(() {
                          _selectedStatus = value;
                        });
                      },
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),

        // 목록
        Expanded(child: _buildRequestList()),
      ],
    );
  }

  Widget _buildRequestList() {
    if (_filteredRequests.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              Icons.request_quote_outlined,
              size: 64,
              color: Colors.grey[400],
            ),
            const SizedBox(height: 16),
            Text(
              _selectedStatus == null ? '견적 요청 내역이 없습니다' : '해당 상태의 견적 요청이 없습니다',
              style: TextStyle(fontSize: 16, color: Colors.grey[600]),
            ),
            const SizedBox(height: 8),
            if (_selectedStatus == null) ...[
              Text(
                '이사 견적을 요청해보세요!',
                style: TextStyle(fontSize: 14, color: Colors.grey[500]),
              ),
              const SizedBox(height: 24),
              ElevatedButton.icon(
                onPressed: () {
                  Navigator.pushNamed(context, '/request');
                },
                icon: const Icon(Icons.add),
                label: const Text('견적 요청하기'),
              ),
            ],
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _fetchRequests,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _filteredRequests.length,
        itemBuilder: (context, index) {
          final request = _filteredRequests[index];
          return _buildRequestCard(request);
        },
      ),
    );
  }

  Widget _buildRequestCard(Map<String, dynamic> request) {
    final String requestMethod = request['requestMethod'] ?? 'AUCTION';
    final String moveDate = request['moveDate'] ?? '';
    final String fromAddress = request['fromAddress'] ?? '';
    final String toAddress = request['toAddress'] ?? '';
    final String moveType = request['moveType'] ?? '';
    final String status = request['status'] ?? 'PENDING';

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        onTap: () {
          Navigator.pushNamed(
            context,
            '/quotes_detail',
            arguments: request['id'],
          );
        },
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // 상태 및 방식
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: _getStatusColor(status).withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: Text(
                      _getStatusText(status),
                      style: TextStyle(
                        fontSize: 12,
                        color: _getStatusColor(status),
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: Theme.of(
                        context,
                      ).primaryColor.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: Text(
                      requestMethod == 'AUCTION' ? '역경매' : '직접선택',
                      style: TextStyle(
                        fontSize: 12,
                        color: Theme.of(context).primaryColor,
                      ),
                    ),
                  ),
                  const Spacer(),
                  Text(
                    moveType,
                    style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                  ),
                ],
              ),
              const SizedBox(height: 12),

              // 이사 날짜
              Row(
                children: [
                  Icon(Icons.calendar_today, size: 16, color: Colors.grey[600]),
                  const SizedBox(width: 8),
                  Text(
                    moveDate,
                    style: const TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),

              // 출발지
              Row(
                children: [
                  Icon(Icons.location_on, size: 16, color: Colors.grey[600]),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      fromAddress,
                      style: TextStyle(fontSize: 13, color: Colors.grey[700]),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 4),

              // 도착지
              Row(
                children: [
                  Icon(Icons.place, size: 16, color: Colors.grey[600]),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      toAddress,
                      style: TextStyle(fontSize: 13, color: Colors.grey[700]),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Color _getStatusColor(String status) {
    switch (status) {
      case 'PENDING':
      case 'REQUESTED':
        return Colors.orange;
      case 'SELECTED':
        return Colors.green;
      case 'CANCELED':
        return Colors.red;
      case 'COMPLETED':
        return Colors.blue;
      default:
        return Colors.grey;
    }
  }

  String _getStatusText(String status) {
    switch (status) {
      case 'PENDING':
      case 'REQUESTED':
        return '대기중';
      case 'SELECTED':
        return '선택완료';
      case 'CANCELED':
        return '취소됨';
      case 'COMPLETED':
        return '완료';
      default:
        return status;
    }
  }
}
