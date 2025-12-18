import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../../providers/auth_provider.dart';
import '../../../../data/models/user.dart';
import '../../../../data/repositories/auth_service.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../core/theme/app_colors.dart';

/// 파트너 설정/업체정보 탭
/// 웹: src/app/partnerMyPage/components/PartnerSettings.tsx
class PartnerSettingsTab extends StatefulWidget {
  const PartnerSettingsTab({super.key});

  @override
  State<PartnerSettingsTab> createState() => _PartnerSettingsTabState();
}

class _PartnerSettingsTabState extends State<PartnerSettingsTab> {
  bool _isEditing = false;
  bool _isSaving = false;
  final _formKey = GlobalKey<FormState>();
  late AuthService _authService;

  // 폼 컨트롤러
  late TextEditingController _nameController;
  late TextEditingController _contactController;
  late TextEditingController _companyNameController;
  late TextEditingController _businessRegistrationNumberController;
  late TextEditingController _longDescriptionController;
  late TextEditingController _workingHoursController;
  late TextEditingController _serviceAreaController;
  late TextEditingController _experienceController;
  late TextEditingController _teamSizeController;
  late TextEditingController _insuranceController;

  @override
  void initState() {
    super.initState();
    _authService = AuthService(DioClient());

    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    final user = authProvider.user;

    // 컨트롤러 초기화
    _nameController = TextEditingController(text: user?.name ?? '');
    _contactController = TextEditingController(text: user?.contact ?? '');
    _companyNameController = TextEditingController(
      text: user?.companyName ?? '',
    );
    _businessRegistrationNumberController = TextEditingController(
      text: user?.businessRegistrationNumber ?? '',
    );
    _longDescriptionController = TextEditingController(
      text: user?.longDescription ?? '',
    );
    _workingHoursController = TextEditingController(
      text: user?.workingHours ?? '',
    );
    _serviceAreaController = TextEditingController(
      text: user?.serviceArea ?? '',
    );
    _experienceController = TextEditingController(text: user?.experience ?? '');
    _teamSizeController = TextEditingController(text: user?.teamSize ?? '');
    _insuranceController = TextEditingController(text: user?.insurance ?? '');
  }

  @override
  void dispose() {
    _nameController.dispose();
    _contactController.dispose();
    _companyNameController.dispose();
    _businessRegistrationNumberController.dispose();
    _longDescriptionController.dispose();
    _workingHoursController.dispose();
    _serviceAreaController.dispose();
    _experienceController.dispose();
    _teamSizeController.dispose();
    _insuranceController.dispose();
    super.dispose();
  }

  Future<void> _saveChanges() async {
    if (!_formKey.currentState!.validate()) {
      return;
    }

    setState(() {
      _isSaving = true;
    });

    try {
      final updateRequest = UserUpdateRequest(
        name: _nameController.text,
        contact: _contactController.text.isNotEmpty
            ? _contactController.text
            : null,
        companyName: _companyNameController.text.isNotEmpty
            ? _companyNameController.text
            : null,
        businessRegistrationNumber:
            _businessRegistrationNumberController.text.isNotEmpty
            ? _businessRegistrationNumberController.text
            : null,
        longDescription: _longDescriptionController.text.isNotEmpty
            ? _longDescriptionController.text
            : null,
        workingHours: _workingHoursController.text.isNotEmpty
            ? _workingHoursController.text
            : null,
        serviceArea: _serviceAreaController.text.isNotEmpty
            ? _serviceAreaController.text
            : null,
        experience: _experienceController.text.isNotEmpty
            ? _experienceController.text
            : null,
        teamSize: _teamSizeController.text.isNotEmpty
            ? _teamSizeController.text
            : null,
        insurance: _insuranceController.text.isNotEmpty
            ? _insuranceController.text
            : null,
      );

      debugPrint('🔄 [SettingsTab] 업체 정보 수정 요청: ${updateRequest.toJson()}');

      final updatedUser = await _authService.updateProfile(updateRequest);

      debugPrint('✅ [SettingsTab] 업체 정보 수정 성공');

      if (mounted) {
        // AuthProvider 업데이트
        final authProvider = Provider.of<AuthProvider>(context, listen: false);
        authProvider.updateUser(updatedUser);

        setState(() {
          _isEditing = false;
          _isSaving = false;
        });

        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('업체 정보가 수정되었습니다'),
            backgroundColor: Colors.green,
          ),
        );
      }
    } catch (e) {
      debugPrint('❌ [SettingsTab] 업체 정보 수정 실패: $e');
      if (mounted) {
        setState(() {
          _isSaving = false;
        });
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('정보 수정 실패: $e'), backgroundColor: Colors.red),
        );
      }
    }
  }

  void _cancelEdit() {
    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    final user = authProvider.user;

    setState(() {
      _isEditing = false;
      // 원래 값으로 복원
      _nameController.text = user?.name ?? '';
      _contactController.text = user?.contact ?? '';
      _companyNameController.text = user?.companyName ?? '';
      _businessRegistrationNumberController.text =
          user?.businessRegistrationNumber ?? '';
      _longDescriptionController.text = user?.longDescription ?? '';
      _workingHoursController.text = user?.workingHours ?? '';
      _serviceAreaController.text = user?.serviceArea ?? '';
      _experienceController.text = user?.experience ?? '';
      _teamSizeController.text = user?.teamSize ?? '';
      _insuranceController.text = user?.insurance ?? '';
    });
  }

  @override
  Widget build(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context);
    final user = authProvider.user;

    if (user == null) {
      return const Center(child: Text('사용자 정보를 불러올 수 없습니다'));
    }

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  '업체 정보',
                  style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
                ),
                if (!_isEditing)
                  IconButton(
                    icon: const Icon(Icons.edit),
                    onPressed: () {
                      setState(() {
                        _isEditing = true;
                      });
                    },
                    tooltip: '정보 수정',
                  ),
              ],
            ),
            const SizedBox(height: 24),

            // 이름
            _buildTextField(
              controller: _nameController,
              label: '담당자명',
              icon: Icons.person,
              enabled: _isEditing,
              required: true,
            ),
            const SizedBox(height: 16),

            // 연락처
            _buildTextField(
              controller: _contactController,
              label: '연락처',
              icon: Icons.phone,
              enabled: _isEditing,
            ),
            const SizedBox(height: 16),

            // 이메일 (읽기 전용)
            _buildTextField(
              controller: TextEditingController(text: user.email),
              label: '이메일',
              icon: Icons.email,
              enabled: false,
            ),
            const SizedBox(height: 16),

            const Divider(height: 32),

            const Text(
              '업체 상세 정보',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),

            // 업체명
            _buildTextField(
              controller: _companyNameController,
              label: '업체명',
              icon: Icons.business,
              enabled: _isEditing,
              required: true,
            ),
            const SizedBox(height: 16),

            // 사업자 등록번호
            _buildTextField(
              controller: _businessRegistrationNumberController,
              label: '사업자 등록번호',
              icon: Icons.badge,
              enabled: _isEditing,
            ),
            const SizedBox(height: 16),

            // 업체 소개
            _buildTextField(
              controller: _longDescriptionController,
              label: '업체 소개',
              icon: Icons.description,
              enabled: _isEditing,
              maxLines: 4,
            ),
            const SizedBox(height: 16),

            // 영업 시간
            _buildTextField(
              controller: _workingHoursController,
              label: '영업 시간',
              icon: Icons.access_time,
              enabled: _isEditing,
              hint: '예: 평일 09:00 - 18:00',
            ),
            const SizedBox(height: 16),

            // 서비스 지역
            _buildTextField(
              controller: _serviceAreaController,
              label: '서비스 지역',
              icon: Icons.location_on,
              enabled: _isEditing,
              hint: '예: 서울, 경기',
            ),
            const SizedBox(height: 16),

            // 경력
            _buildTextField(
              controller: _experienceController,
              label: '경력',
              icon: Icons.work,
              enabled: _isEditing,
              hint: '예: 10년',
            ),
            const SizedBox(height: 16),

            // 팀 규모
            _buildTextField(
              controller: _teamSizeController,
              label: '팀 규모',
              icon: Icons.groups,
              enabled: _isEditing,
              hint: '예: 5명',
            ),
            const SizedBox(height: 16),

            // 보험
            _buildTextField(
              controller: _insuranceController,
              label: '보험',
              icon: Icons.security,
              enabled: _isEditing,
              hint: '예: 손해배상보험 가입',
            ),
            const SizedBox(height: 24),

            // 수정/저장/취소 버튼
            if (_isEditing)
              Row(
                children: [
                  Expanded(
                    child: ElevatedButton.icon(
                      onPressed: _isSaving ? null : _saveChanges,
                      icon: _isSaving
                          ? const SizedBox(
                              width: 16,
                              height: 16,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : const Icon(Icons.save),
                      label: Text(_isSaving ? '저장 중...' : '저장'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primary,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: _isSaving ? null : _cancelEdit,
                      icon: const Icon(Icons.cancel),
                      label: const Text('취소'),
                      style: OutlinedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 16),
                      ),
                    ),
                  ),
                ],
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildTextField({
    required TextEditingController controller,
    required String label,
    required IconData icon,
    required bool enabled,
    int maxLines = 1,
    bool required = false,
    String? hint,
  }) {
    return TextFormField(
      controller: controller,
      enabled: enabled,
      maxLines: maxLines,
      keyboardType: maxLines > 1 ? TextInputType.multiline : TextInputType.text,
      textInputAction: maxLines > 1
          ? TextInputAction.newline
          : TextInputAction.next,
      decoration: InputDecoration(
        labelText: label + (required ? ' *' : ''),
        hintText: hint,
        prefixIcon: Icon(icon),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
        filled: !enabled,
        fillColor: enabled ? null : Colors.grey[100],
      ),
      validator: (value) {
        if (required && (value == null || value.isEmpty)) {
          return '$label을(를) 입력해주세요';
        }
        return null;
      },
    );
  }
}
