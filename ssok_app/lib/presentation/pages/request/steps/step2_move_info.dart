import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../request_provider.dart';
import '../widgets/address_search_page.dart';

/// Step 2: 이사 정보 입력
class Step2MoveInfo extends StatelessWidget {
  const Step2MoveInfo({super.key});

  Future<void> _showAddressSearch(
    BuildContext context,
    RequestProvider provider,
    String field,
  ) async {
    await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => AddressSearchPage(
          onAddressSelected: (address) {
            provider.updateAddress(field, address);
          },
        ),
      ),
    );
  }

  Future<void> _selectDate(
    BuildContext context,
    RequestProvider provider,
  ) async {
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: DateTime.now().add(const Duration(days: 1)),
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 365)),
    );

    if (picked != null) {
      provider.updateMoveDate(
        '${picked.year}-${picked.month.toString().padLeft(2, '0')}-${picked.day.toString().padLeft(2, '0')}',
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<RequestProvider>();
    final formData = provider.formData;

    return SingleChildScrollView(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // 출발지
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Icon(
                        Icons.location_on,
                        color: Theme.of(context).primaryColor,
                      ),
                      const SizedBox(width: 8),
                      Text(
                        '출발지',
                        style: Theme.of(context).textTheme.titleMedium
                            ?.copyWith(fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),

                  // 주소 검색
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: TextEditingController(
                            text: formData.fromAddress,
                          ),
                          decoration: const InputDecoration(
                            labelText: '주소',
                            hintText: '주소를 검색하세요',
                            border: OutlineInputBorder(),
                          ),
                          readOnly: true,
                        ),
                      ),
                      const SizedBox(width: 8),
                      ElevatedButton.icon(
                        onPressed: () => _showAddressSearch(
                          context,
                          provider,
                          'fromAddress',
                        ),
                        icon: const Icon(Icons.search),
                        label: const Text('검색'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),

                  // 층수
                  TextField(
                    decoration: const InputDecoration(
                      labelText: '층수',
                      hintText: '예: 3',
                      border: OutlineInputBorder(),
                    ),
                    keyboardType: TextInputType.number,
                    onChanged: (value) {
                      provider.updateBuildingInfo(
                        'fromBuildingInfo',
                        'floor',
                        value,
                      );
                    },
                  ),
                  const SizedBox(height: 12),

                  // 엘리베이터, 주차, 사다리차
                  Row(
                    children: [
                      Expanded(
                        child: CheckboxListTile(
                          title: const Text('엘리베이터'),
                          value: formData.fromBuildingInfo.isElevatorAvailable,
                          onChanged: (value) {
                            provider.updateBuildingInfo(
                              'fromBuildingInfo',
                              'isElevatorAvailable',
                              value ?? false,
                            );
                          },
                          contentPadding: EdgeInsets.zero,
                          dense: true,
                        ),
                      ),
                    ],
                  ),
                  Row(
                    children: [
                      Expanded(
                        child: CheckboxListTile(
                          title: const Text('주차 가능'),
                          value: formData.fromBuildingInfo.isParkingAvailable,
                          onChanged: (value) {
                            provider.updateBuildingInfo(
                              'fromBuildingInfo',
                              'isParkingAvailable',
                              value ?? false,
                            );
                          },
                          contentPadding: EdgeInsets.zero,
                          dense: true,
                        ),
                      ),
                      Expanded(
                        child: CheckboxListTile(
                          title: const Text('사다리차 필요'),
                          value: formData.fromBuildingInfo.requiredStairsWork,
                          onChanged: (value) {
                            provider.updateBuildingInfo(
                              'fromBuildingInfo',
                              'requiredStairsWork',
                              value ?? false,
                            );
                          },
                          contentPadding: EdgeInsets.zero,
                          dense: true,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),

          const SizedBox(height: 16),

          // 도착지
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Icon(Icons.place, color: Theme.of(context).primaryColor),
                      const SizedBox(width: 8),
                      Text(
                        '도착지',
                        style: Theme.of(context).textTheme.titleMedium
                            ?.copyWith(fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),

                  // 주소 검색
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: TextEditingController(
                            text: formData.toAddress,
                          ),
                          decoration: const InputDecoration(
                            labelText: '주소',
                            hintText: '주소를 검색하세요',
                            border: OutlineInputBorder(),
                          ),
                          readOnly: true,
                        ),
                      ),
                      const SizedBox(width: 8),
                      ElevatedButton.icon(
                        onPressed: () =>
                            _showAddressSearch(context, provider, 'toAddress'),
                        icon: const Icon(Icons.search),
                        label: const Text('검색'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),

                  // 층수
                  TextField(
                    decoration: const InputDecoration(
                      labelText: '층수',
                      hintText: '예: 5',
                      border: OutlineInputBorder(),
                    ),
                    keyboardType: TextInputType.number,
                    onChanged: (value) {
                      provider.updateBuildingInfo(
                        'toBuildingInfo',
                        'floor',
                        value,
                      );
                    },
                  ),
                  const SizedBox(height: 12),

                  // 엘리베이터, 주차, 사다리차
                  Row(
                    children: [
                      Expanded(
                        child: CheckboxListTile(
                          title: const Text('엘리베이터'),
                          value: formData.toBuildingInfo.isElevatorAvailable,
                          onChanged: (value) {
                            provider.updateBuildingInfo(
                              'toBuildingInfo',
                              'isElevatorAvailable',
                              value ?? false,
                            );
                          },
                          contentPadding: EdgeInsets.zero,
                          dense: true,
                        ),
                      ),
                    ],
                  ),
                  Row(
                    children: [
                      Expanded(
                        child: CheckboxListTile(
                          title: const Text('주차 가능'),
                          value: formData.toBuildingInfo.isParkingAvailable,
                          onChanged: (value) {
                            provider.updateBuildingInfo(
                              'toBuildingInfo',
                              'isParkingAvailable',
                              value ?? false,
                            );
                          },
                          contentPadding: EdgeInsets.zero,
                          dense: true,
                        ),
                      ),
                      Expanded(
                        child: CheckboxListTile(
                          title: const Text('사다리차 필요'),
                          value: formData.toBuildingInfo.requiredStairsWork,
                          onChanged: (value) {
                            provider.updateBuildingInfo(
                              'toBuildingInfo',
                              'requiredStairsWork',
                              value ?? false,
                            );
                          },
                          contentPadding: EdgeInsets.zero,
                          dense: true,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),

          const SizedBox(height: 16),

          // 이사 날짜
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Icon(
                        Icons.calendar_today,
                        color: Theme.of(context).primaryColor,
                      ),
                      const SizedBox(width: 8),
                      Text(
                        '이사 날짜',
                        style: Theme.of(context).textTheme.titleMedium
                            ?.copyWith(fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),

                  InkWell(
                    onTap: () => _selectDate(context, provider),
                    child: InputDecorator(
                      decoration: const InputDecoration(
                        labelText: '날짜 선택',
                        border: OutlineInputBorder(),
                        suffixIcon: Icon(Icons.calendar_month),
                      ),
                      child: Text(
                        formData.moveDate.isEmpty
                            ? '날짜를 선택하세요'
                            : formData.moveDate,
                        style: TextStyle(
                          color: formData.moveDate.isEmpty
                              ? Colors.grey
                              : Colors.black,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),

          const SizedBox(height: 16),

          // 이사 유형
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Icon(
                        Icons.home_work,
                        color: Theme.of(context).primaryColor,
                      ),
                      const SizedBox(width: 8),
                      Text(
                        '이사 유형',
                        style: Theme.of(context).textTheme.titleMedium
                            ?.copyWith(fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),

                  RadioListTile<String>(
                    title: const Text('가정이사'),
                    subtitle: const Text('일반 가정집 이사'),
                    value: '가정이사',
                    groupValue: formData.moveType,
                    onChanged: (value) {
                      provider.updateMoveType(value!);
                    },
                    contentPadding: EdgeInsets.zero,
                  ),
                  RadioListTile<String>(
                    title: const Text('원룸이사'),
                    subtitle: const Text('원룸, 오피스텔 이사'),
                    value: '원룸이사',
                    groupValue: formData.moveType,
                    onChanged: (value) {
                      provider.updateMoveType(value!);
                    },
                    contentPadding: EdgeInsets.zero,
                  ),
                  RadioListTile<String>(
                    title: const Text('사무실이사'),
                    subtitle: const Text('사무실, 상가 이사'),
                    value: '사무실이사',
                    groupValue: formData.moveType,
                    onChanged: (value) {
                      provider.updateMoveType(value!);
                    },
                    contentPadding: EdgeInsets.zero,
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
