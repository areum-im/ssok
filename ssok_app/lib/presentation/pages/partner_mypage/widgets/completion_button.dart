import 'package:flutter/material.dart';
import '../../../../core/theme/app_colors.dart';
import 'complete_move_modal.dart';

/// DEPOSIT_PAID 상태일 때 표시되는 이사 완료 버튼
///
/// PartnerRequestsTab에 추가하여 사용
class CompletionButton extends StatelessWidget {
  /// 견적 요청 ID
  final String estimateId;

  /// 견적 요청 상태
  final String status;

  /// 완료 후 콜백
  final VoidCallback onCompleted;

  const CompletionButton({
    super.key,
    required this.estimateId,
    required this.status,
    required this.onCompleted,
  });

  void _showCompleteMoveModal(BuildContext context) {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) =>
          CompleteMoveModal(estimateId: estimateId, onSuccess: onCompleted),
    );
  }

  @override
  Widget build(BuildContext context) {
    // DEPOSIT_PAID 상태가 아니면 표시하지 않음
    if (status != 'DEPOSIT_PAID') {
      return const SizedBox.shrink();
    }

    return ElevatedButton.icon(
      onPressed: () => _showCompleteMoveModal(context),
      icon: const Icon(Icons.check_circle, size: 20),
      label: const Text('이사 완료'),
      style: ElevatedButton.styleFrom(
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
  }
}
