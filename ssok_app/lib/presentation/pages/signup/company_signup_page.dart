import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../../data/models/user.dart';
import '../../../providers/auth_provider.dart';
import '../../../core/theme/app_colors.dart';
import '../../widgets/ssok_app_bar.dart';
import '../../widgets/ssok_drawer.dart';

/// 업체회원 회원가입 화면
///
/// 웹: src/app/join/components/CompanySignUp.tsx와 동일한 기능
class CompanySignUpPage extends StatefulWidget {
  const CompanySignUpPage({super.key});

  @override
  State<CompanySignUpPage> createState() => _CompanySignUpPageState();
}

class _CompanySignUpPageState extends State<CompanySignUpPage> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _passwordConfirmController = TextEditingController();
  final _phoneController = TextEditingController();

  // 업체 전용 필드
  final _companyNameController = TextEditingController();
  final _businessNumberController = TextEditingController();
  final _serviceAreasController = TextEditingController();

  bool _isSubmitting = false;
  bool _agreedToTerms = false;

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _passwordConfirmController.dispose();
    _phoneController.dispose();
    _companyNameController.dispose();
    _businessNumberController.dispose();
    _serviceAreasController.dispose();
    super.dispose();
  }

  /// 이메일 유효성 검사
  bool _validateEmail(String email) {
    final emailRegex = RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$');
    return emailRegex.hasMatch(email);
  }

  /// 전화번호 유효성 검사 (010-0000-0000)
  bool _validatePhone(String phone) {
    final phoneRegex = RegExp(r'^01[0-9]-\d{4}-\d{4}$');
    return phoneRegex.hasMatch(phone);
  }

  /// 전화번호 자동 포맷팅 (010-1234-5678)
  String _formatPhone(String phone) {
    final numbers = phone.replaceAll(RegExp(r'[^0-9]'), '');

    if (numbers.length <= 3) {
      return numbers;
    } else if (numbers.length <= 7) {
      return '${numbers.substring(0, 3)}-${numbers.substring(3)}';
    } else if (numbers.length <= 11) {
      return '${numbers.substring(0, 3)}-${numbers.substring(3, 7)}-${numbers.substring(7)}';
    }
    return numbers;
  }

  /// 사업자등록번호 자동 포맷팅 (123-45-67890)
  String _formatBusinessNumber(String number) {
    final numbers = number.replaceAll(RegExp(r'[^0-9]'), '');

    if (numbers.length <= 3) {
      return numbers;
    } else if (numbers.length <= 5) {
      return '${numbers.substring(0, 3)}-${numbers.substring(3)}';
    } else if (numbers.length <= 10) {
      return '${numbers.substring(0, 3)}-${numbers.substring(3, 5)}-${numbers.substring(5)}';
    }
    return numbers;
  }

  /// 회원가입 처리
  Future<void> _handleSubmit() async {
    // 폼 유효성 검사
    if (!_formKey.currentState!.validate()) {
      return;
    }

    // 약관 동의 확인
    if (!_agreedToTerms) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('이용약관에 동의해주세요'),
          backgroundColor: Colors.red,
        ),
      );
      return;
    }

    try {
      setState(() => _isSubmitting = true);

      final authProvider = Provider.of<AuthProvider>(context, listen: false);

      // 회원가입 요청 (업체회원용)
      final signUpRequest = UserSignUpRequest(
        email: _emailController.text.trim(),
        password: _passwordController.text,
        name: _nameController.text.trim(),
        nickname: _nameController.text.trim(), // 업체는 닉네임에 이름 사용
        contact: _phoneController.text.trim(),
        role: 'VENDOR', // 업체회원
        companyName: _companyNameController.text.trim(),
        businessRegistrationNumber: _businessNumberController.text.trim(),
        serviceAreas: _serviceAreasController.text.trim(),
      );

      // AuthService.signUp() 호출
      await authProvider.authService.signUp(signUpRequest);

      if (!mounted) return;

      // 성공 메시지
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('회원가입 성공! 로그인해주세요.')),
      );

      // 업체 로그인 페이지로 이동
      Navigator.pushReplacementNamed(context, '/login/company');
    } catch (error) {
      if (!mounted) return;

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('회원가입 실패: ${error.toString()}'),
          backgroundColor: Colors.red,
        ),
      );
    } finally {
      if (mounted) {
        setState(() => _isSubmitting = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.backgroundLight,
      appBar: const SSoKAppBar(),
      endDrawer: const SSoKDrawer(),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const SizedBox(height: 20),

              // 타이틀
              const Text(
                '업체회원 가입',
                style: TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                  color: AppColors.textPrimaryLight,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 8),
              const Text(
                '파트너로 함께하실 것을 환영합니다',
                style: TextStyle(fontSize: 14, color: AppColors.textMuted),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 32),

              // 카드
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(12),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.05),
                      blurRadius: 10,
                      offset: const Offset(0, 2),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // 섹션 1: 업체 정보
                    const Text(
                      '업체 정보',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: AppColors.primary,
                      ),
                    ),
                    const SizedBox(height: 16),

                    // 회사명
                    _buildTextField(
                      controller: _companyNameController,
                      label: '회사명',
                      hint: '(주)쏙이사',
                      icon: Icons.business_outlined,
                      validator: (value) {
                        if (value == null || value.trim().isEmpty) {
                          return '회사명을 입력해주세요';
                        }
                        if (value.length < 2) {
                          return '회사명은 2자 이상이어야 합니다';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 16),

                    // 사업자등록번호
                    _buildTextField(
                      controller: _businessNumberController,
                      label: '사업자등록번호',
                      hint: '123-45-67890',
                      icon: Icons.badge_outlined,
                      keyboardType: TextInputType.number,
                      onChanged: (value) {
                        final formatted = _formatBusinessNumber(value);
                        if (formatted != value) {
                          _businessNumberController.value = TextEditingValue(
                            text: formatted,
                            selection: TextSelection.collapsed(
                              offset: formatted.length,
                            ),
                          );
                        }
                      },
                      validator: (value) {
                        if (value == null || value.trim().isEmpty) {
                          return '사업자등록번호를 입력해주세요';
                        }
                        final numbers = value.replaceAll(RegExp(r'[^0-9]'), '');
                        if (numbers.length != 10) {
                          return '올바른 사업자등록번호 형식이 아닙니다 (10자리)';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 16),

                    // 서비스 지역
                    _buildTextField(
                      controller: _serviceAreasController,
                      label: '서비스 지역',
                      hint: '서울, 경기, 인천',
                      icon: Icons.location_on_outlined,
                      validator: (value) {
                        if (value == null || value.trim().isEmpty) {
                          return '서비스 지역을 입력해주세요';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 24),

                    // 섹션 2: 담당자 정보
                    const Text(
                      '담당자 정보',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: AppColors.primary,
                      ),
                    ),
                    const SizedBox(height: 16),

                    // 담당자 이름
                    _buildTextField(
                      controller: _nameController,
                      label: '담당자 이름',
                      hint: '홍길동',
                      icon: Icons.person_outline,
                      validator: (value) {
                        if (value == null || value.trim().isEmpty) {
                          return '담당자 이름을 입력해주세요';
                        }
                        if (value.length < 2) {
                          return '이름은 2자 이상이어야 합니다';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 16),

                    // 이메일
                    _buildTextField(
                      controller: _emailController,
                      label: '이메일',
                      hint: 'company@example.com',
                      icon: Icons.mail_outline,
                      keyboardType: TextInputType.emailAddress,
                      validator: (value) {
                        if (value == null || value.trim().isEmpty) {
                          return '이메일을 입력해주세요';
                        }
                        if (!_validateEmail(value)) {
                          return '올바른 이메일 형식이 아닙니다';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 16),

                    // 비밀번호
                    _buildTextField(
                      controller: _passwordController,
                      label: '비밀번호',
                      hint: '4자 이상 입력하세요',
                      icon: Icons.lock_outline,
                      obscureText: true,
                      validator: (value) {
                        if (value == null || value.isEmpty) {
                          return '비밀번호를 입력해주세요';
                        }
                        if (value.length < 4) {
                          return '비밀번호는 4자 이상이어야 합니다';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 16),

                    // 비밀번호 확인
                    _buildTextField(
                      controller: _passwordConfirmController,
                      label: '비밀번호 확인',
                      hint: '비밀번호를 다시 입력하세요',
                      icon: Icons.lock_outline,
                      obscureText: true,
                      validator: (value) {
                        if (value == null || value.isEmpty) {
                          return '비밀번호 확인을 입력해주세요';
                        }
                        if (value != _passwordController.text) {
                          return '비밀번호가 일치하지 않습니다';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 16),

                    // 전화번호
                    _buildTextField(
                      controller: _phoneController,
                      label: '전화번호',
                      hint: '010-1234-5678',
                      icon: Icons.phone_outlined,
                      keyboardType: TextInputType.phone,
                      onChanged: (value) {
                        final formatted = _formatPhone(value);
                        if (formatted != value) {
                          _phoneController.value = TextEditingValue(
                            text: formatted,
                            selection: TextSelection.collapsed(
                              offset: formatted.length,
                            ),
                          );
                        }
                      },
                      validator: (value) {
                        if (value == null || value.trim().isEmpty) {
                          return '전화번호를 입력해주세요';
                        }
                        if (!_validatePhone(value)) {
                          return '올바른 전화번호 형식이 아닙니다 (예: 010-0000-0000)';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 24),

                    // 약관 동의
                    Row(
                      children: [
                        Checkbox(
                          value: _agreedToTerms,
                          onChanged: (value) {
                            setState(() => _agreedToTerms = value ?? false);
                          },
                        ),
                        const Expanded(
                          child: Text(
                            '이용약관 및 개인정보처리방침에 동의합니다',
                            style: TextStyle(fontSize: 14),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),

                    // 가입하기 버튼
                    ElevatedButton(
                      onPressed: _isSubmitting ? null : _handleSubmit,
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primary,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: Text(
                        _isSubmitting ? '가입 중...' : '가입하기',
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),

                    // 로그인 링크
                    Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const Text(
                          '이미 계정이 있으신가요? ',
                          style: TextStyle(
                            fontSize: 14,
                            color: AppColors.textMuted,
                          ),
                        ),
                        TextButton(
                          onPressed: () {
                            Navigator.pushReplacementNamed(
                              context,
                              '/login/company',
                            );
                          },
                          child: const Text(
                            '로그인',
                            style: TextStyle(fontSize: 14),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  /// 공통 텍스트 필드 위젯
  Widget _buildTextField({
    required TextEditingController controller,
    required String label,
    required String hint,
    required IconData icon,
    TextInputType? keyboardType,
    bool obscureText = false,
    String? Function(String?)? validator,
    void Function(String)? onChanged,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w500,
          ),
        ),
        const SizedBox(height: 8),
        TextFormField(
          controller: controller,
          keyboardType: keyboardType,
          obscureText: obscureText,
          onChanged: onChanged,
          decoration: InputDecoration(
            hintText: hint,
            prefixIcon: Icon(icon),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: AppColors.border),
            ),
          ),
          validator: validator,
        ),
      ],
    );
  }
}
