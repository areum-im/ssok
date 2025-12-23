import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';

/// 결제 금액 정보를 표시하는 재사용 가능한 카드
///
/// 사용 예시:
/// - 선입금 모달: PaymentInfoCard(highlightLabel: "선입금 (10%)", ...)
/// - 잔금 모달: PaymentInfoCard(highlightLabel: "잔금 (90%)", ...)
class PaymentInfoCard extends StatelessWidget {
  /// 총 견적 금액
  final int totalAmount;

  /// 강조할 금액의 라벨 (예: "선입금 (10%)", "잔금 (90%)")
  final String highlightLabel;

  /// 강조할 금액
  final int highlightAmount;

  /// 이미 지불한 금액 (선택, 잔금 모달에서 사용)
  final int? paidAmount;

  const PaymentInfoCard({
    super.key,
    required this.totalAmount,
    required this.highlightLabel,
    required this.highlightAmount,
    this.paidAmount,
  });

  String _formatPrice(int price) {
    return price.toString().replaceAllMapped(
      RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'),
      (Match m) => '${m[1]},',
    );
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            AppColors.primary.withValues(alpha: 0.1),
            AppColors.primary.withValues(alpha: 0.05),
          ],
        ),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: AppColors.primary.withValues(alpha: 0.3),
          width: 2,
        ),
      ),
      child: Column(
        children: [
          // 총 금액
          Text(
            '총 견적 금액',
            style: TextStyle(fontSize: 12, color: Colors.grey[600]),
          ),
          const SizedBox(height: 4),
          Text(
            '₩${_formatPrice(totalAmount)}',
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w500),
          ),

          // 이미 지불한 금액 (있을 경우)
          if (paidAmount != null) ...[
            const SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  '선입금',
                  style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                ),
                const SizedBox(width: 8),
                Text(
                  '-₩${_formatPrice(paidAmount!)}',
                  style: const TextStyle(
                    fontSize: 14,
                    color: Colors.red,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ],

          const Divider(height: 24),

          // 강조 금액 (선입금 또는 잔금)
          Text(
            highlightLabel,
            style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              Text(
                _formatPrice(highlightAmount),
                style: const TextStyle(
                  fontSize: 36,
                  fontWeight: FontWeight.bold,
                  color: AppColors.primary,
                ),
              ),
              const SizedBox(width: 8),
              const Text(
                '원',
                style: TextStyle(
                  fontSize: 20,
                  color: AppColors.primary,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
