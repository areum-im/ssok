import 'package:flutter/material.dart';
import '../../../data/models/estimate_request.dart';
import '../../../data/models/layout.dart';
import '../../../data/repositories/estimate_service.dart';
import '../../../data/repositories/layout_service.dart';
import '../../../core/network/dio_client.dart';

/// 견적 요청 폼 상태 관리
class RequestProvider extends ChangeNotifier {
  final EstimateService _estimateService = EstimateService(DioClient());
  final LayoutService _layoutService = LayoutService(DioClient());

  int _currentStep = 1;
  EstimateRequest _formData = EstimateRequest.empty();
  bool _isLoading = false;
  List<LayoutResponse> _userLayouts = [];
  bool _isLoadingLayouts = false;
  String? _selectedLayoutId;

  int get currentStep => _currentStep;
  EstimateRequest get formData => _formData;
  bool get isLoading => _isLoading;
  List<LayoutResponse> get userLayouts => _userLayouts;
  bool get isLoadingLayouts => _isLoadingLayouts;
  String? get selectedLayoutId => _selectedLayoutId;

  /// 초기화 시 사용자 도면 목록 로드
  RequestProvider() {
    _loadUserLayouts();
  }

  /// 사용자 도면 목록 로드
  Future<void> _loadUserLayouts() async {
    try {
      _isLoadingLayouts = true;
      notifyListeners();

      _userLayouts = await _layoutService.getLayouts();

      _isLoadingLayouts = false;
      notifyListeners();
    } catch (e) {
      debugPrint('도면 목록 로드 실패: $e');
      _isLoadingLayouts = false;
      notifyListeners();
    }
  }

  /// 도면 선택
  void selectLayout(String? layoutId) {
    _selectedLayoutId = layoutId;
    _formData = _formData.copyWith(layoutId: layoutId);
    notifyListeners();
  }

  /// 다음 단계로 이동
  Future<void> nextStep(BuildContext context) async {
    if (!_validateCurrentStep(context)) {
      return;
    }

    if (_currentStep < 5) {
      _currentStep++;
      notifyListeners();
    } else {
      // 마지막 단계에서는 제출
      await submitRequest(context);
    }
  }

  /// 이전 단계로 이동
  void previousStep() {
    if (_currentStep > 1) {
      _currentStep--;
      notifyListeners();
    }
  }

  /// 폼 데이터 업데이트
  void updateFormData(EstimateRequest newData) {
    _formData = newData;
    notifyListeners();
  }

  /// 주소 업데이트
  void updateAddress(String field, String value) {
    if (field == 'fromAddress') {
      _formData = _formData.copyWith(fromAddress: value);
    } else if (field == 'toAddress') {
      _formData = _formData.copyWith(toAddress: value);
    }
    notifyListeners();
  }

  /// 이사 날짜 업데이트
  void updateMoveDate(String date) {
    _formData = _formData.copyWith(moveDate: date);
    notifyListeners();
  }

  /// 건물 정보 업데이트
  void updateBuildingInfo(String field, String key, dynamic value) {
    if (field == 'fromBuildingInfo') {
      final updated = _updateBuildingInfoField(
        _formData.fromBuildingInfo,
        key,
        value,
      );
      _formData = _formData.copyWith(fromBuildingInfo: updated);
    } else if (field == 'toBuildingInfo') {
      final updated = _updateBuildingInfoField(
        _formData.toBuildingInfo,
        key,
        value,
      );
      _formData = _formData.copyWith(toBuildingInfo: updated);
    }
    notifyListeners();
  }

  /// 견적 방식 업데이트 (AUCTION 또는 DIRECT)
  void updateRequestMethod(String method) {
    _formData = _formData.copyWith(requestMethod: method);
    notifyListeners();
  }

  /// 이사 유형 업데이트
  void updateMoveType(String moveType) {
    _formData = _formData.copyWith(moveType: moveType);
    notifyListeners();
  }

  BuildingInfo _updateBuildingInfoField(
    BuildingInfo info,
    String key,
    dynamic value,
  ) {
    switch (key) {
      case 'floor':
        return info.copyWith(floor: int.tryParse(value.toString()) ?? 0);
      case 'isElevatorAvailable':
        return info.copyWith(isElevatorAvailable: value as bool);
      case 'isParkingAvailable':
        return info.copyWith(isParkingAvailable: value as bool);
      case 'requiredStairsWork':
        return info.copyWith(requiredStairsWork: value as bool);
      default:
        return info;
    }
  }

  /// 현재 단계 유효성 검사
  bool _validateCurrentStep(BuildContext context) {
    switch (_currentStep) {
      case 1:
        // 3D 배치는 선택사항
        return true;
      case 2:
        if (_formData.fromAddress.isEmpty ||
            _formData.toAddress.isEmpty ||
            _formData.moveDate.isEmpty) {
          _showError(context, '출발지, 도착지, 이사 날짜를 모두 입력해주세요.');
          return false;
        }
        return true;
      case 3:
        // 짐 목록은 자동 계산
        return true;
      case 4:
        if (_formData.requestMethod == 'DIRECT' &&
            (_formData.designatedVendorIds == null ||
                _formData.designatedVendorIds!.isEmpty)) {
          _showError(context, '직접 선택 방식은 최소 1개 이상의 업체를 선택해야 합니다.');
          return false;
        }
        return true;
      case 5:
        // 최종 확인 단계
        return true;
      default:
        return true;
    }
  }

  /// 견적 요청 제출
  Future<void> submitRequest(BuildContext context) async {
    try {
      _isLoading = true;
      notifyListeners();

      await _estimateService.submitEstimateRequest(_formData);

      _isLoading = false;
      notifyListeners();

      if (context.mounted) {
        _showSuccess(context, '견적 요청이 성공적으로 접수되었습니다.');
        Navigator.of(context).pop(); // 요청 페이지 닫기
      }
    } catch (e) {
      _isLoading = false;
      notifyListeners();

      if (context.mounted) {
        _showError(context, '견적 요청 제출에 실패했습니다: $e');
      }
    }
  }

  void _showError(BuildContext context, String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message), backgroundColor: Colors.red),
    );
  }

  void _showSuccess(BuildContext context, String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message), backgroundColor: Colors.green),
    );
  }
}
