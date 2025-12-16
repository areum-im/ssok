import 'package:flutter/material.dart';

/// 이전/다음 네비게이션 버튼
class NavigationButtons extends StatelessWidget {
  final int currentStep;
  final int totalSteps;
  final VoidCallback onPrevious;
  final VoidCallback onNext;

  const NavigationButtons({
    super.key,
    required this.currentStep,
    required this.totalSteps,
    required this.onPrevious,
    required this.onNext,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 4,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: Row(
        children: [
          // 이전 버튼
          if (currentStep > 1)
            Expanded(
              child: OutlinedButton(
                onPressed: onPrevious,
                child: const Text('이전'),
              ),
            ),
          if (currentStep > 1) const SizedBox(width: 12),

          // 다음 버튼
          Expanded(
            flex: currentStep == 1 ? 1 : 1,
            child: ElevatedButton(
              onPressed: onNext,
              child: Text(currentStep == totalSteps ? '제출하기' : '다음'),
            ),
          ),
        ],
      ),
    );
  }
}
