import 'package:flutter/material.dart';

/// 하단 고정 견적 요청 버튼 (CTA)
/// 웹: MobileFixedCTA.tsx / StickyCTA.tsx
class CTAButton extends StatelessWidget {
  final String partnerId;
  final String partnerName;

  const CTAButton({
    super.key,
    required this.partnerId,
    required this.partnerName,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Theme.of(context).cardColor,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.1),
            blurRadius: 10,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: SafeArea(
        child: ElevatedButton(
          onPressed: () => _handleRequestQuote(context),
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFF6366F1),
            padding: const EdgeInsets.symmetric(vertical: 16),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
          ),
          child: const Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.request_quote, color: Colors.white),
              SizedBox(width: 8),
              Text(
                '견적 요청하기',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  color: Colors.white,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _handleRequestQuote(BuildContext context) {
    // [TODO] 로그인 체크
    // [TODO] 견적 요청 페이지로 이동
    Navigator.pushNamed(
      context,
      '/request',
      arguments: {'partnerId': partnerId, 'partnerName': partnerName},
    );
  }
}
