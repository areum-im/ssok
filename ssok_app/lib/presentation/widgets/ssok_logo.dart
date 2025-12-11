import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';

/// SSoK 로고 위젯
///
/// 웹: src/components/Logo.tsx와 동일한 디자인
class SSoKLogo extends StatelessWidget {
  final double size;
  final bool showText;
  final Color? color;

  const SSoKLogo({super.key, this.size = 32, this.showText = true, this.color});

  @override
  Widget build(BuildContext context) {
    final logoColor = color ?? AppColors.primary;

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        // 3D 박스 아이콘
        CustomPaint(
          size: Size(size, size),
          painter: _LogoPainter(color: logoColor),
        ),
        if (showText) ...[
          SizedBox(width: size * 0.15), // 간격 줄임
          Text(
            'SSoK',
            style: TextStyle(
              fontSize: size * 0.625, // 32 -> 20
              fontWeight: FontWeight.bold,
              color: logoColor,
            ),
          ),
        ],
      ],
    );
  }
}

/// 로고 그리기
class _LogoPainter extends CustomPainter {
  final Color color;

  _LogoPainter({required this.color});

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..style = PaintingStyle.fill
      ..color = color;

    final paintStroke = Paint()
      ..style = PaintingStyle.stroke
      ..color = Colors.white
      ..strokeWidth = 2
      ..strokeCap = StrokeCap.round;

    // 중심점
    final centerX = size.width / 2;
    final topY = size.height * 0.2;
    final bottomY = size.height * 0.875;
    final leftX = size.width * 0.2;
    final rightX = size.width * 0.8;
    final midY = size.height * 0.55;

    // 왼쪽 면 (그라데이션 효과를 위해 약간 투명하게)
    final leftPath = Path()
      ..moveTo(centerX, topY)
      ..lineTo(leftX, size.height * 0.375)
      ..lineTo(leftX, size.height * 0.7)
      ..lineTo(centerX, bottomY)
      ..lineTo(centerX, midY)
      ..close();

    canvas.drawPath(leftPath, paint..color = color.withValues(alpha: 0.7));

    // 오른쪽 면 (메인 색상)
    final rightPath = Path()
      ..moveTo(centerX, topY)
      ..lineTo(rightX, size.height * 0.375)
      ..lineTo(rightX, size.height * 0.7)
      ..lineTo(centerX, bottomY)
      ..lineTo(centerX, midY)
      ..close();

    canvas.drawPath(rightPath, paint..color = color.withValues(alpha: 0.95));

    // 윗면
    final topPath = Path()
      ..moveTo(centerX, topY)
      ..lineTo(leftX, size.height * 0.375)
      ..lineTo(centerX, midY)
      ..lineTo(rightX, size.height * 0.375)
      ..close();

    canvas.drawPath(topPath, paint..color = color);

    // 화살표 (아래 방향)
    final arrowY1 = size.height * 0.4;
    final arrowY2 = size.height * 0.65;
    final arrowSize = size.width * 0.075;

    // 화살표 선
    canvas.drawLine(
      Offset(centerX, arrowY1),
      Offset(centerX, arrowY2),
      paintStroke,
    );

    // 화살표 머리 (왼쪽)
    canvas.drawLine(
      Offset(centerX, arrowY2),
      Offset(centerX - arrowSize, arrowY2 - arrowSize),
      paintStroke,
    );

    // 화살표 머리 (오른쪽)
    canvas.drawLine(
      Offset(centerX, arrowY2),
      Offset(centerX + arrowSize, arrowY2 - arrowSize),
      paintStroke,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
