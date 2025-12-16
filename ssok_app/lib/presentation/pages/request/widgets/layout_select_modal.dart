import 'package:flutter/material.dart';
import '../../../../data/models/layout.dart';

/// 3D 배치 선택 모달
class LayoutSelectModal extends StatefulWidget {
  final List<LayoutResponse> layouts;
  final String? selectedLayoutId;
  final Function(String?) onSelectLayout;

  const LayoutSelectModal({
    super.key,
    required this.layouts,
    required this.selectedLayoutId,
    required this.onSelectLayout,
  });

  @override
  State<LayoutSelectModal> createState() => _LayoutSelectModalState();
}

class _LayoutSelectModalState extends State<LayoutSelectModal> {
  late String? _currentSelectedId;

  @override
  void initState() {
    super.initState();
    _currentSelectedId = widget.selectedLayoutId;
  }

  void _toggleSelection(String layoutId) {
    setState(() {
      if (_currentSelectedId == layoutId) {
        _currentSelectedId = null;
      } else {
        _currentSelectedId = layoutId;
      }
    });
    widget.onSelectLayout(_currentSelectedId);
  }

  void _clearSelection() {
    setState(() {
      _currentSelectedId = null;
    });
    widget.onSelectLayout(null);
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: Container(
        constraints: const BoxConstraints(maxHeight: 600),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // 헤더
            Padding(
              padding: const EdgeInsets.all(20),
              child: Row(
                children: [
                  Icon(Icons.view_in_ar, color: Theme.of(context).primaryColor),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      '3D 배치 선택',
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close),
                    onPressed: () => Navigator.of(context).pop(),
                  ),
                ],
              ),
            ),
            const Divider(height: 1),

            // 도면 목록이 없는 경우
            if (widget.layouts.isEmpty)
              Expanded(
                child: Center(
                  child: Padding(
                    padding: const EdgeInsets.all(32),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          Icons.view_in_ar_outlined,
                          size: 80,
                          color: Colors.grey[300],
                        ),
                        const SizedBox(height: 16),
                        Text(
                          '저장된 3D 배치가 없습니다',
                          style: Theme.of(context).textTheme.titleMedium
                              ?.copyWith(color: Colors.grey[600]),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          '3D 배치 없이도 견적 요청이 가능합니다',
                          style: Theme.of(context).textTheme.bodySmall
                              ?.copyWith(color: Colors.grey[500]),
                        ),
                      ],
                    ),
                  ),
                ),
              )
            // 도면 목록
            else
              Expanded(
                child: GridView.builder(
                  padding: const EdgeInsets.all(20),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                    childAspectRatio: 0.85,
                  ),
                  itemCount: widget.layouts.length,
                  itemBuilder: (context, index) {
                    final layout = widget.layouts[index];
                    final isSelected = _currentSelectedId == layout.id;

                    return GestureDetector(
                      onTap: () => _toggleSelection(layout.id),
                      child: Container(
                        decoration: BoxDecoration(
                          border: Border.all(
                            color: isSelected
                                ? Theme.of(context).primaryColor
                                : Colors.grey[300]!,
                            width: isSelected ? 2 : 1,
                          ),
                          borderRadius: BorderRadius.circular(12),
                          color: isSelected
                              ? Theme.of(context).primaryColor.withOpacity(0.05)
                              : Colors.white,
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            // 썸네일 영역
                            Expanded(
                              child: Container(
                                decoration: BoxDecoration(
                                  color: Colors.grey[200],
                                  borderRadius: const BorderRadius.vertical(
                                    top: Radius.circular(11),
                                  ),
                                ),
                                child: Stack(
                                  children: [
                                    Center(
                                      child: Icon(
                                        Icons.view_in_ar,
                                        size: 48,
                                        color: isSelected
                                            ? Theme.of(context).primaryColor
                                            : Colors.grey[400],
                                      ),
                                    ),
                                    // 선택 체크 표시
                                    if (isSelected)
                                      Positioned(
                                        top: 8,
                                        right: 8,
                                        child: Container(
                                          padding: const EdgeInsets.all(4),
                                          decoration: BoxDecoration(
                                            color: Theme.of(
                                              context,
                                            ).primaryColor,
                                            shape: BoxShape.circle,
                                          ),
                                          child: const Icon(
                                            Icons.check,
                                            color: Colors.white,
                                            size: 16,
                                          ),
                                        ),
                                      ),
                                  ],
                                ),
                              ),
                            ),
                            // 정보 영역
                            Padding(
                              padding: const EdgeInsets.all(12),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    layout.name,
                                    style: Theme.of(context)
                                        .textTheme
                                        .titleSmall
                                        ?.copyWith(
                                          fontWeight: isSelected
                                              ? FontWeight.bold
                                              : FontWeight.normal,
                                        ),
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    layout.createdAt.split('T')[0],
                                    style: Theme.of(context).textTheme.bodySmall
                                        ?.copyWith(color: Colors.grey[600]),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),

            // 하단 버튼
            const Divider(height: 1),
            Padding(
              padding: const EdgeInsets.all(20),
              child: Row(
                children: [
                  // 선택 해제 버튼
                  if (_currentSelectedId != null)
                    Expanded(
                      child: OutlinedButton(
                        onPressed: _clearSelection,
                        child: const Text('선택 해제'),
                      ),
                    ),
                  if (_currentSelectedId != null) const SizedBox(width: 12),

                  // 확인 버튼
                  Expanded(
                    child: ElevatedButton(
                      onPressed: () {
                        Navigator.of(context).pop();
                      },
                      child: const Text('확인'),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
