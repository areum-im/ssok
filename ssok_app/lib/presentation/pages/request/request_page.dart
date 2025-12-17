import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'request_provider.dart';
import 'widgets/progress_bar.dart';
import 'widgets/navigation_buttons.dart';
import 'steps/step1_layout.dart';
import 'steps/step2_move_info.dart';
import 'steps/step3_details.dart';
import 'steps/step4_method.dart';
import 'steps/step5_contact.dart';

/// 이사 견적 요청 페이지
///
/// 5단계로 구성된 견적 요청 폼:
/// 1. 3D 배치 선택 (선택사항)
/// 2. 이사 정보 (주소 및 날짜)
/// 3. 짐 목록 확인 (3D 배치 기반)
/// 4. 견적 방식 (경매 vs 직접 선택)
/// 5. 최종 확인 및 제출
class RequestPage extends StatelessWidget {
  const RequestPage({super.key});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => RequestProvider(),
      child: const _RequestPageContent(),
    );
  }
}

class _RequestPageContent extends StatelessWidget {
  const _RequestPageContent();

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<RequestProvider>();

    return Scaffold(
      appBar: AppBar(title: const Text('이사 견적 요청'), centerTitle: true),
      body: Column(
        children: [
          // 진행 상태 표시
          RequestProgressBar(currentStep: provider.currentStep, totalSteps: 5),

          // 현재 단계 컨텐츠
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: _buildStepContent(provider.currentStep),
            ),
          ),

          // 이전/다음 버튼
          NavigationButtons(
            currentStep: provider.currentStep,
            totalSteps: 5,
            onPrevious: () => provider.previousStep(),
            onNext: () => provider.nextStep(context),
          ),
        ],
      ),
    );
  }

  Widget _buildStepContent(int step) {
    switch (step) {
      case 1:
        return const Step1Layout();
      case 2:
        return const Step2MoveInfo();
      case 3:
        return const Step3Details();
      case 4:
        return const Step4Method();
      case 5:
        return const Step5Contact();
      default:
        return const SizedBox();
    }
  }
}
