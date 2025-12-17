import 'package:flutter/material.dart';

/// 포트폴리오 섹션
/// TODO: Portfolio 모델 정의 후 사용
/// 웹: PortfolioPanel.tsx
class PortfolioSection extends StatelessWidget {
  // TODO: portfolios 타입 정의 필요
  // final List<Portfolio> portfolios;

  const PortfolioSection({
    super.key,
    // required this.portfolios,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          '포트폴리오',
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 16),
        // TODO: 포트폴리오 갤러리 구현
        Card(
          child: Container(
            height: 200,
            alignment: Alignment.center,
            child: Text(
              '포트폴리오 준비 중',
              style: TextStyle(color: Colors.grey[600]),
            ),
          ),
        ),
      ],
    );
  }
}
