import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../../providers/auth_provider.dart';

/// 파트너 설정/업체정보 탭
/// 웹: src/app/partnerMyPage/components/PartnerSettings.tsx
class PartnerSettingsTab extends StatefulWidget {
  const PartnerSettingsTab({super.key});

  @override
  State<PartnerSettingsTab> createState() => _PartnerSettingsTabState();
}

class _PartnerSettingsTabState extends State<PartnerSettingsTab> {
  @override
  Widget build(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context);
    final user = authProvider.user;

    if (user == null) {
      return const Center(child: Text('사용자 정보를 불러올 수 없습니다'));
    }

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            '업체 정보',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 24),

          // 업체명
          ListTile(
            leading: const Icon(Icons.business),
            title: const Text('업체명'),
            subtitle: Text(user.companyName ?? '정보 없음'),
          ),

          // 사업자 등록번호
          if (user.businessRegistrationNumber != null)
            ListTile(
              leading: const Icon(Icons.badge),
              title: const Text('사업자 등록번호'),
              subtitle: Text(user.businessRegistrationNumber!),
            ),

          // 이메일
          ListTile(
            leading: const Icon(Icons.email),
            title: const Text('이메일'),
            subtitle: Text(user.email),
          ),

          // 연락처
          if (user.contact != null)
            ListTile(
              leading: const Icon(Icons.phone),
              title: const Text('연락처'),
              subtitle: Text(user.contact!),
            ),

          const SizedBox(height: 24),

          // 정보 수정 버튼 (TODO)
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('정보 수정 기능 (구현 예정)')),
                );
              },
              icon: const Icon(Icons.edit),
              label: const Text('정보 수정'),
            ),
          ),
        ],
      ),
    );
  }
}
