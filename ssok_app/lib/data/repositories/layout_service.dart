import 'package:dio/dio.dart';
import '../../core/network/dio_client.dart';
import '../../core/network/api_constants.dart';
import '../models/layout.dart';

/// 레이아웃 관련 API 서비스
///
/// 웹 프로젝트의 layoutService.ts와 동일한 기능을 제공합니다.
/// - 레이아웃 저장 (saveLayout)
/// - 레이아웃 수정 (updateLayout)
/// - 레이아웃 목록 조회 (getLayouts)
/// - 레이아웃 삭제 (deleteLayout)
/// - 레이아웃 상세 조회 (getLayoutById)
class LayoutService {
  final DioClient _dioClient;

  LayoutService(this._dioClient);

  /// [POST /api/v1/layouts] 새로운 레이아웃을 저장합니다.
  ///
  /// 웹: layoutService.ts의 saveLayout() 함수와 동일
  ///
  /// @param request LayoutSaveRequest (이름, 데이터, 설명 포함)
  /// @returns 저장된 LayoutResponse 객체
  Future<LayoutResponse> saveLayout(LayoutSaveRequest request) async {
    try {
      final response = await _dioClient.dio.post(
        ApiConstants.layouts,
        data: request.toJson(),
      );

      return LayoutResponse.fromJson(response.data);
    } on DioException catch (e) {
      final message = e.response?.data?['message'] ?? '레이아웃 저장 중 오류가 발생했습니다.';
      throw Exception(message);
    }
  }

  /// [PUT /api/v1/layouts/:id] 기존 레이아웃을 수정합니다.
  ///
  /// 웹: layoutService.ts의 updateLayout() 함수와 동일
  ///
  /// @param id 수정할 레이아웃 ID
  /// @param request LayoutSaveRequest (이름, 데이터, 설명 포함)
  /// @returns 수정된 LayoutResponse 객체
  Future<LayoutResponse> updateLayout(
    String id,
    LayoutSaveRequest request,
  ) async {
    try {
      final response = await _dioClient.dio.put(
        ApiConstants.layoutById(id),
        data: request.toJson(),
      );

      return LayoutResponse.fromJson(response.data);
    } on DioException catch (e) {
      final message = e.response?.data?['message'] ?? '레이아웃 수정 중 오류가 발생했습니다.';
      throw Exception(message);
    }
  }

  /// [GET /api/v1/layouts] 저장된 모든 레이아웃 목록을 조회합니다.
  ///
  /// 웹: layoutService.ts의 getLayouts() 함수와 동일
  ///
  /// @returns LayoutResponse 배열
  Future<List<LayoutResponse>> getLayouts() async {
    try {
      final response = await _dioClient.dio.get(ApiConstants.layouts);

      // 응답이 List인지 확인
      if (response.data is List) {
        return (response.data as List)
            .map((json) => LayoutResponse.fromJson(json))
            .toList();
      } else {
        throw Exception('응답 형식이 올바르지 않습니다.');
      }
    } on DioException catch (e) {
      final message =
          e.response?.data?['message'] ?? '레이아웃 목록 조회 중 오류가 발생했습니다.';
      throw Exception(message);
    }
  }

  /// [DELETE /api/v1/layouts/:id] 특정 레이아웃을 삭제합니다.
  ///
  /// 웹: layoutService.ts의 deleteLayout() 함수와 동일
  ///
  /// @param id 삭제할 레이아웃 ID
  Future<void> deleteLayout(String id) async {
    try {
      await _dioClient.dio.delete(ApiConstants.layoutById(id));
    } on DioException catch (e) {
      final message = e.response?.data?['message'] ?? '레이아웃 삭제 중 오류가 발생했습니다.';
      throw Exception(message);
    }
  }

  /// [GET /api/v1/layouts/:id] 특정 레이아웃을 조회합니다.
  ///
  /// 웹: layoutService.ts의 getLayoutById() 함수와 동일
  ///
  /// @param id 조회할 레이아웃 ID
  /// @returns 조회된 LayoutResponse 객체
  Future<LayoutResponse> getLayoutById(String id) async {
    try {
      final response = await _dioClient.dio.get(ApiConstants.layoutById(id));

      return LayoutResponse.fromJson(response.data);
    } on DioException catch (e) {
      final message = e.response?.data?['message'] ?? '레이아웃 조회 중 오류가 발생했습니다.';
      throw Exception(message);
    }
  }

  // [참고] analyzeLayout() 메서드는 견적 관련 기능이므로
  // 나중에 EstimateService에서 구현할 예정입니다.
  // 웹: layoutService.ts의 analyzeLayout() 함수
  // POST /api/v1/estimates/analyze-logistics
}
