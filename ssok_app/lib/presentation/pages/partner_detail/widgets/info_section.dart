import 'package:flutter/material.dart';
import '../../../../data/models/partner.dart';

/// 업체 상세 정보 섹션
class InfoSection extends StatelessWidget {
  final Partner partner;

  const InfoSection({
    super.key,
    required this.partner,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 제목
            const Text(
              '업체 정보',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),

            const SizedBox(height: 16),

            // 서비스 지역
            _buildInfoRow(
              icon: Icons.location_on,
              label: '서비스 지역',
              value: partner.serviceArea ?? partner.region,
            ),

            const SizedBox(height: 12),

            // 제공 서비스
            _buildInfoRow(
              icon: Icons.home_work,
              label: '제공 서비스',
              value: partner.services.join(', '),
            ),

            const SizedBox(height: 12),

            // 카테고리
            _buildInfoRow(
              icon: Icons.category,
              label: '카테고리',
              value: _getCategoryLabel(partner.category),
            ),

            if (partner.createdAt != null) ...[
              const SizedBox(height: 12),
              _buildInfoRow(
                icon: Icons.access_time,
                label: '등록일',
                value: _formatDate(partner.createdAt!),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildInfoRow({
    required IconData icon,
    required String label,
    required String value,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(
          icon,
          size: 20,
          color: Colors.grey[600],
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: TextStyle(
                  fontSize: 12,
                  color: Colors.grey[600],
                ),
              ),
              const SizedBox(height: 4),
              Text(
                value,
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  String _getCategoryLabel(String category) {
    switch (category) {
      case 'MOVING':
        return '이사';
      case 'CLEANING':
        return '청소';
      case 'REPAIR':
        return '수리';
      default:
        return category;
    }
  }

  String _formatDate(String isoDate) {
    try {
      final date = DateTime.parse(isoDate);
      return '${date.year}년 ${date.month}월 ${date.day}일';
    } catch (e) {
      return isoDate;
    }
  }
}
