import 'package:flutter/material.dart';

/// 파트너 완료 메시지를 표시하는 카드
class CompletionMessageCard extends StatelessWidget {
  /// 파트너 완료 메시지
  final String? message;

  const CompletionMessageCard({super.key, this.message});

  @override
  Widget build(BuildContext context) {
    // 메시지가 없으면 표시하지 않음
    if (message == null || message!.isEmpty) {
      return const SizedBox.shrink();
    }

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.grey[100],
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.grey[300]!),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.message, size: 18, color: Colors.grey[700]),
              const SizedBox(width: 8),
              Text(
                '파트너 메시지',
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.bold,
                  color: Colors.grey[800],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            message!,
            style: TextStyle(
              fontSize: 14,
              color: Colors.grey[700],
              height: 1.5,
            ),
          ),
        ],
      ),
    );
  }
}
