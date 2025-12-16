import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../request_provider.dart';
import '../widgets/layout_select_modal.dart';

/// Step 1: 3D 배치 선택 (선택사항)
class Step1Layout extends StatelessWidget {
  const Step1Layout({super.key});

  void _showLayoutSelectModal(BuildContext context, RequestProvider provider) {
    debugPrint(
      'Step1 - Opening modal with ${provider.userLayouts.length} layouts',
    );
    debugPrint(
      'Step1 - Current selectedLayoutId: ${provider.selectedLayoutId}',
    );

    showDialog(
      context: context,
      builder: (context) => LayoutSelectModal(
        layouts: provider.userLayouts,
        selectedLayoutId: provider.selectedLayoutId,
        onSelectLayout: (layoutId) {
          debugPrint('Step1 - Layout selected: $layoutId');
          provider.selectLayout(layoutId);
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<RequestProvider>();
    final selectedLayout = provider.selectedLayoutId != null
        ? provider.userLayouts.firstWhere(
            (l) => l.id == provider.selectedLayoutId,
            orElse: () => provider.userLayouts.first,
          )
        : null;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              '3D 배치 선택 (선택사항)',
              style: Theme.of(context).textTheme.headlineSmall,
            ),
            const SizedBox(height: 8),
            Text(
              '저장된 3D 배치도를 선택하면 더 정확한 견적을 받을 수 있습니다.',
              style: Theme.of(context).textTheme.bodyMedium,
            ),
            const SizedBox(height: 24),

            // 로딩 중
            if (provider.isLoadingLayouts)
              const Center(
                child: Padding(
                  padding: EdgeInsets.all(32),
                  child: CircularProgressIndicator(),
                ),
              )
            else ...[
              // 3D 배치 선택 버튼
              SizedBox(
                width: double.infinity,
                child: OutlinedButton.icon(
                  onPressed: () => _showLayoutSelectModal(context, provider),
                  icon: const Icon(Icons.view_in_ar),
                  label: Text(
                    selectedLayout != null ? '다른 배치 선택하기' : '3D 배치 선택하기',
                  ),
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 16),
                  ),
                ),
              ),

              const SizedBox(height: 16),

              // 선택된 도면 정보 또는 안내 메시지
              if (selectedLayout != null)
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: Theme.of(context).primaryColor.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(
                      color: Theme.of(context).primaryColor.withOpacity(0.3),
                    ),
                  ),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: Theme.of(context).primaryColor,
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: const Icon(
                          Icons.view_in_ar,
                          color: Colors.white,
                          size: 24,
                        ),
                      ),
                      const SizedBox(width: 16),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              '선택된 배치',
                              style: Theme.of(context).textTheme.bodySmall
                                  ?.copyWith(color: Colors.grey[600]),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              selectedLayout.name,
                              style: Theme.of(context).textTheme.titleMedium
                                  ?.copyWith(
                                    fontWeight: FontWeight.bold,
                                    color: Theme.of(context).primaryColor,
                                  ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              selectedLayout.createdAt.split('T')[0],
                              style: Theme.of(context).textTheme.bodySmall
                                  ?.copyWith(color: Colors.grey[600]),
                            ),
                          ],
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close),
                        onPressed: () => provider.selectLayout(null),
                        color: Colors.grey[600],
                      ),
                    ],
                  ),
                )
              else
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: Colors.grey[100],
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Row(
                    children: [
                      Icon(
                        Icons.info_outline,
                        color: Colors.grey[600],
                        size: 20,
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          '3D 배치를 선택하지 않고 다음 단계로 진행할 수 있습니다.',
                          style: Theme.of(context).textTheme.bodySmall
                              ?.copyWith(color: Colors.grey[700]),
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
}
